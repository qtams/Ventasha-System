<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use App\Models\Sale;
use App\Models\Ticket;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Symfony\Component\HttpKernel\Exception\HttpException;

/** The entrance: one scan lets a guest in (and records the payment), another marks them as gone. */
class GuestController extends Controller
{
    private const LATEST = 6;

    public function enter(Request $request)
    {
        return $this->scan($request, 'scan.enter', fn (Ticket $ticket) => $this->letIn($ticket, $request));
    }

    private function letIn(Ticket $ticket, Request $request)
    {
        $product = $ticket->batch->product;

        $sale = DB::transaction(function () use ($ticket, $product, $request) {
            $sale = Sale::create(['user_id' => $request->user()->id, 'total' => $product->price]);
            $sale->items()->create(['product_id' => $product->id, 'name' => $product->name, 'quantity' => 1, 'unit_price' => $product->price]);

            // Guarded update, so two gates can't let in the same wristband at the same moment.
            $entered = Ticket::whereKey($ticket->id)->whereNull('sale_id')->update(['sale_id' => $sale->id, 'left_at' => null]);
            abort_if(! $entered, 409, 'Already used'.$this->on($ticket->fresh('sale')->sale?->created_at).'.');
            AuditLog::record('scan.enter', $product->name, $ticket->code);

            return $sale;
        });

        return response()->json(['name' => $product->name, 'price' => $product->price, 'at' => $sale->created_at], 201);
    }

    public function leave(Request $request)
    {
        return $this->scan($request, 'scan.leave', fn (Ticket $ticket) => $this->letOut($ticket));
    }

    private function letOut(Ticket $ticket)
    {
        abort_if(! $ticket->sale_id, 409, 'This wristband was never checked in.');

        $left = Ticket::whereKey($ticket->id)->whereNull('left_at')->update(['left_at' => $now = now()]);
        abort_if(! $left, 409, 'Already left'.$this->on($ticket->fresh()->left_at).'.');
        AuditLog::record('scan.leave', $ticket->batch->product->name, $ticket->code);

        return ['name' => $ticket->batch->product->name, 'at' => $now];
    }

    /** Guests who checked in today, per rate. Night swimming ends at midnight, so each day starts at zero. */
    public function today()
    {
        $rates = Ticket::query()->toBase()
            ->join('sales', 'sales.id', '=', 'tickets.sale_id')
            ->join('ticket_batches', 'ticket_batches.id', '=', 'tickets.ticket_batch_id')
            ->join('products', 'products.id', '=', 'ticket_batches.product_id')
            ->where('sales.created_at', '>=', today())
            ->selectRaw('products.name, count(*) as entered, sum(case when tickets.left_at is null then 1 else 0 end) as inside')
            ->groupBy('products.id', 'products.name')->orderBy('products.name')->get()
            ->map(fn ($r) => ['name' => $r->name, 'entered' => (int) $r->entered, 'inside' => (int) $r->inside]);

        return ['entered' => $rates->sum('entered'), 'inside' => $rates->sum('inside'), 'rates' => $rates, 'latest' => $this->latest()];
    }

    /** The last scans of today, newest first: who entered or left, and when. */
    private function latest()
    {
        $scans = fn (string $action, string $time) => Ticket::query()->toBase()
            ->join('sales', 'sales.id', '=', 'tickets.sale_id')
            ->join('ticket_batches', 'ticket_batches.id', '=', 'tickets.ticket_batch_id')
            ->join('products', 'products.id', '=', 'ticket_batches.product_id')
            ->where('sales.created_at', '>=', today())->whereNotNull($time)
            ->select('tickets.id', 'tickets.sale_id', 'products.name', "$time as at")->orderByDesc($time)->orderByDesc('sales.id')->limit(self::LATEST)->get()
            ->map(fn ($t) => ['id' => "$action-$t->id", 'action' => $action, 'sale_id' => $t->sale_id, 'name' => $t->name, 'at' => Carbon::parse($t->at)]);

        return $scans('leave', 'tickets.left_at')->concat($scans('enter', 'sales.created_at'))->sortByDesc('at')->take(self::LATEST)->values();
    }

    /** For the dashboard graphs: today by hour, and the last 7 days by day and by rate. */
    public function stats()
    {
        $from = today()->subDays(6);
        // substr works on every database: "2026-12-30 17:27:00" gives the day and the hour.
        $rows = Ticket::query()->toBase()
            ->join('sales', 'sales.id', '=', 'tickets.sale_id')
            ->join('ticket_batches', 'ticket_batches.id', '=', 'tickets.ticket_batch_id')
            ->join('products', 'products.id', '=', 'ticket_batches.product_id')
            ->where('sales.created_at', '>=', $from)
            ->selectRaw('substr(sales.created_at, 1, 10) as day, substr(sales.created_at, 12, 2) as hour, products.name, count(*) as entered')
            ->groupByRaw('substr(sales.created_at, 1, 10), substr(sales.created_at, 12, 2), products.id, products.name')->get();

        $sum = fn ($group) => (int) $group->sum('entered');
        $days = $rows->groupBy('day')->map($sum);
        $hours = $rows->where('day', today()->toDateString())->groupBy(fn ($r) => (int) $r->hour)->map($sum);

        return [
            'hours' => array_map(fn ($hour) => ['hour' => $hour, 'entered' => $hours[$hour] ?? 0], range(0, 23)),
            'days' => array_map(function ($i) use ($from, $days) {
                $day = $from->copy()->addDays($i)->toDateString();

                return ['date' => $day, 'entered' => $days[$day] ?? 0];
            }, range(0, 6)),
            'rates' => $rows->groupBy('name')->map($sum)->sortDesc()->map(fn ($entered, $name) => ['name' => $name, 'entered' => $entered])->values(),
        ];
    }

    /** Finds the scanned wristband and does the work with it. A refused scan is logged too. */
    private function scan(Request $request, string $action, Closure $work)
    {
        $code = $request->validate(['code' => ['required', 'string', 'max:48'], 'scan_id' => ['nullable', 'string', 'max:40']])['code'];
        if ($done = $this->alreadyDone($request, $action)) {
            return $done;
        }
        try {
            return $work(Ticket::with('batch.product')->where('code', $code)->first() ?? abort(404, 'This is not a Ventasha wristband.'));
        } catch (HttpException $e) {
            AuditLog::record("$action.refused", $e->getMessage(), $code);
            throw $e;
        }
    }

    /**
     * The answer of the first try got lost (bad Wi-Fi) and the device sends the same scan again: give that answer again.
     * Only for a few minutes, so a wristband can't be used by the next guest this way.
     */
    private function alreadyDone(Request $request, string $action): ?array
    {
        if (! $request->filled('scan_id')) {
            return null;
        }
        $log = AuditLog::where($request->only('code', 'scan_id'))->where('action', $action)
            ->where('user_id', $request->user()->id)->where('created_at', '>=', now()->subMinutes(5))->first();
        $sale = $log ? Ticket::with('sale')->where('code', $log->code)->first()?->sale : null;
        if (! $sale) {
            return null; // never done, or the sale was deleted since
        }

        return ['name' => $log->about, 'at' => $log->created_at] + ($action === 'scan.enter' ? ['price' => $sale->total] : []);
    }

    private function on($time): string
    {
        return $time ? ' on '.$time->format('M j, Y, g:i A') : '';
    }
}
