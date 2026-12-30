<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use App\Models\Product;
use App\Models\Sale;
use App\Models\Ticket;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class SaleController extends Controller
{
    /** Newest first, 10 a page. */
    public function index(Request $request)
    {
        [$from, $to] = $this->period($request);

        return Sale::with(['items', 'user:id,name'])
            ->whereBetween('created_at', [$from, $to])
            ->latest()->latest('id')
            ->paginate(10);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'items' => ['required', 'array', 'min:1', 'max:200'],
            'items.*.product_id' => ['required', 'integer', 'distinct'],
            'items.*.quantity' => ['required', 'integer', 'min:1', 'max:9999'],
            'total' => ['required', 'integer'], // what the cashier saw
            'tickets' => ['array', 'max:1000'], // codes of scanned tickets, counted in the quantities above
            'tickets.*' => ['string', 'distinct'],
        ]);

        $sale = DB::transaction(function () use ($data, $request) {
            $products = Product::findMany(array_column($data['items'], 'product_id'))->keyBy('id');
            $lines = array_map(function ($item) use ($products) {
                $product = $products->get($item['product_id']);
                abort_unless($product, 409, 'A product in this sale was deleted. Check the sale and try again.');

                return ['product_id' => $product->id, 'name' => $product->name, 'quantity' => $item['quantity'], 'unit_price' => $product->price];
            }, $data['items']);

            // Prices always come from the database, never from the browser.
            $total = array_sum(array_map(fn ($line) => $line['quantity'] * $line['unit_price'], $lines));
            abort_if($total !== (int) $data['total'], 409, 'A price changed. Check the new total and try again.');

            $sale = Sale::create(['user_id' => $request->user()->id, 'total' => $total]);
            $sale->items()->createMany($lines);
            $this->useTickets($data['tickets'] ?? [], $lines, $sale);
            AuditLog::record('sale.created', $this->describe($sale));

            return $sale;
        });

        return response()->json($sale->load('items'), 201);
    }

    /** Marks the tickets as used, or stops the whole sale if any can't be. */
    private function useTickets(array $codes, array $lines, Sale $sale): void
    {
        if (! $codes) {
            return;
        }
        $quantities = array_column($lines, 'quantity', 'product_id');
        $scanned = Ticket::with('batch')->whereIn('code', $codes)->get()->countBy(fn ($ticket) => $ticket->batch->product_id);
        foreach ($scanned as $productId => $count) {
            abort_if($count > ($quantities[$productId] ?? 0), 422, 'The scanned wristbands do not match this sale.');
        }

        // One guarded update, so two counters can't use the same ticket at the same moment.
        $used = Ticket::whereIn('code', $codes)->whereNull('sale_id')->update(['sale_id' => $sale->id]);
        abort_if($used !== count($codes), 409, 'A wristband in this sale was already used. Clear the sale and scan again.');
    }

    /** Remove a sale entered by mistake (admins only). */
    public function destroy(Sale $sale)
    {
        DB::transaction(function () use ($sale) {
            AuditLog::record('sale.deleted', $this->describe($sale).', recorded '.$sale->created_at->format('M j, Y, g:i A'), Ticket::where('sale_id', $sale->id)->value('code'));
            $sale->delete();
        });

        return response()->noContent();
    }

    /** Totals for a period: per day, per product, and the same number of days before it. */
    public function revenue(Request $request)
    {
        [$from, $to] = $this->period($request);
        $days = (int) $from->diffInDays($to->copy()->startOfDay()) + 1;

        $rows = Sale::whereBetween('created_at', [$from, $to])->toBase()
            ->selectRaw('date(created_at) as day, sum(total) as total, count(*) as sales')
            ->groupByRaw('date(created_at)')->get()->keyBy('day');

        $byDay = [];
        for ($i = 0; $i < $days; $i++) {
            $day = $from->copy()->addDays($i)->toDateString();
            $byDay[] = ['date' => $day, 'total' => (int) ($rows[$day]->total ?? 0), 'sales' => (int) ($rows[$day]->sales ?? 0)];
        }

        $products = DB::table('sale_items')->join('sales', 'sales.id', '=', 'sale_items.sale_id')
            ->whereBetween('sales.created_at', [$from, $to])
            ->selectRaw('sale_items.name, sum(quantity) as quantity, sum(quantity * unit_price) as total')
            ->groupBy('sale_items.name')->orderByDesc('total')->limit(8)->get()
            ->map(fn ($p) => ['name' => $p->name, 'quantity' => (int) $p->quantity, 'total' => (int) $p->total]);

        return [
            'total' => array_sum(array_column($byDay, 'total')),
            'sales' => array_sum(array_column($byDay, 'sales')),
            'previous_total' => (int) Sale::where('created_at', '>=', $from->copy()->subDays($days))->where('created_at', '<', $from)->sum('total'),
            'days' => $byDay,
            'products' => $products,
        ];
    }

    private function describe(Sale $sale): string
    {
        return '₱'.number_format($sale->total / 100, 2).' sale: '.$sale->items()->get()->map(fn ($i) => "$i->quantity × $i->name")->join(', ');
    }

    private function period(Request $request): array
    {
        $request->validate([
            'from' => ['required', 'date_format:Y-m-d'],
            'to' => ['required', 'date_format:Y-m-d', 'after_or_equal:from'],
        ]);
        $from = $request->date('from')->startOfDay();
        $to = $request->date('to')->endOfDay();
        abort_if($from->diffInDays($to) > 370, 422, 'Choose a period of one year or less.');

        return [$from, $to];
    }
}
