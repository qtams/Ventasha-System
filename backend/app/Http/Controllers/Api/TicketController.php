<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use App\Models\Product;
use App\Models\Ticket;
use App\Models\TicketBatch;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class TicketController extends Controller
{
    /** Batches printed for a product, newest first, with how many tickets were used. */
    public function index(Product $product)
    {
        return TicketBatch::where('product_id', $product->id)
            ->withCount(['tickets as used' => fn ($q) => $q->whereNotNull('sale_id')])
            ->latest('id')->limit(20)->get();
    }

    public function store(Request $request, Product $product)
    {
        $data = $request->validate(['quantity' => ['required', 'integer', 'min:1', 'max:500']]);

        $codes = [];
        while (count($codes) < $data['quantity']) {
            $codes[Product::ean13('21')] = true; // 21 = tickets, 20 = products
        }
        $codes = array_map('strval', array_keys($codes));

        // A code that already exists (about one in ten billion per ticket) fails on the unique index; nothing is saved.
        $batch = DB::transaction(function () use ($product, $codes) {
            $batch = TicketBatch::create(['product_id' => $product->id, 'quantity' => count($codes)]);
            foreach (array_chunk($codes, 200) as $chunk) {
                Ticket::insert(array_map(fn ($code) => ['ticket_batch_id' => $batch->id, 'code' => $code], $chunk));
            }

            AuditLog::record('wristbands.printed', count($codes)." × $product->name");

            return $batch;
        });

        return response()->json(['id' => $batch->id, 'codes' => $codes], 201);
    }

    /** The unused codes of a batch, to print again after a paper jam. */
    public function codes(TicketBatch $batch)
    {
        return ['id' => $batch->id, 'codes' => $batch->tickets()->whereNull('sale_id')->orderBy('id')->pluck('code')];
    }

    /** Printing was cancelled: forget the batch. Refused once a guest has used one of its codes. */
    public function destroy(TicketBatch $batch)
    {
        DB::transaction(function () use ($batch) {
            $batch->tickets()->whereNull('sale_id')->delete();
            abort_if($batch->tickets()->exists(), 409, 'Some of these wristbands were already used, so they were kept.');
            $batch->delete();
            AuditLog::record('wristbands.deleted', "$batch->quantity × {$batch->product->name}, printing was cancelled");
        });

        return response()->noContent();
    }

    /**
     * Every printed wristband, newest first, 20 a page unless asked for more, with the number in each state.
     * unused: never scanned. inside: entered today and not left. finished: left, or its day is over.
     */
    public function search(Request $request)
    {
        $data = $request->validate([
            'search' => ['nullable', 'string', 'max:48'],
            'product_id' => ['nullable', 'integer'],
            'status' => ['nullable', Rule::in(['unused', 'inside', 'finished'])],
            'per_page' => ['nullable', 'integer', 'between:1,500'],
        ]);

        $state = "case when tickets.sale_id is null then 'unused' when tickets.left_at is null and sales.created_at >= ? then 'inside' else 'finished' end";
        $found = Ticket::query()->toBase()
            ->join('ticket_batches', 'ticket_batches.id', '=', 'tickets.ticket_batch_id')
            ->join('products', 'products.id', '=', 'ticket_batches.product_id')
            ->leftJoin('sales', 'sales.id', '=', 'tickets.sale_id')
            ->when($data['product_id'] ?? null, fn ($q, $id) => $q->where('products.id', $id))
            ->when($data['search'] ?? null, fn ($q, $text) => $q->where('tickets.code', 'like', '%'.preg_replace('/[^a-z0-9]/i', '', $text).'%'));

        $counts = (clone $found)->selectRaw("$state as state, count(*) as total", [today()])->groupByRaw('1')->pluck('total', 'state');
        $page = $found->when($data['status'] ?? null, fn ($q, $status) => $q->whereRaw("$state = ?", [today(), $status]))
            ->select('tickets.id', 'tickets.code', 'products.id as product_id', 'products.name', 'ticket_batches.created_at as printed_at', 'sales.created_at as entered_at', 'tickets.left_at')
            ->selectRaw("$state as state", [today()])
            ->latest('tickets.id')->paginate((int) ($data['per_page'] ?? 20))
            ->through(function ($t) {
                foreach (['printed_at', 'entered_at', 'left_at'] as $time) {
                    $t->$time = $t->$time ? Carbon::parse($t->$time) : null;
                }

                return $t;
            });

        return [
            'counts' => collect(['unused', 'inside', 'finished'])->mapWithKeys(fn ($s) => [$s => (int) ($counts[$s] ?? 0)]),
            'tickets' => $page->items(),
            'page' => $page->currentPage(),
            'last_page' => $page->lastPage(),
        ];
    }

    /** Delete chosen wristbands. Used ones are guest records: they are skipped and kept. */
    public function destroyMany(Request $request)
    {
        $data = $request->validate(['ids' => ['required', 'array', 'max:500'], 'ids.*' => ['integer']]);

        $deleted = DB::transaction(function () use ($data) {
            $batches = Ticket::whereIn('id', $data['ids'])->distinct()->pluck('ticket_batch_id');
            $deleted = Ticket::whereIn('id', $data['ids'])->whereNull('sale_id')->delete();
            foreach (TicketBatch::withCount('tickets')->findMany($batches) as $batch) {
                $batch->tickets_count ? $batch->update(['quantity' => $batch->tickets_count]) : $batch->delete();
            }

            if ($deleted) {
                AuditLog::record('wristbands.deleted', "$deleted not used");
            }

            return $deleted;
        });

        return ['deleted' => $deleted];
    }

    /** Look up a scanned ticket. */
    public function show(string $code)
    {
        $ticket = Ticket::with('batch', 'sale')->where('code', $code)->firstOrFail();

        return ['code' => $ticket->code, 'product_id' => $ticket->batch->product_id, 'used_at' => $ticket->sale?->created_at];
    }
}
