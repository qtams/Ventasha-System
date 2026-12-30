<?php

namespace Tests\Feature;

use App\Models\Product;
use App\Models\Sale;
use App\Models\Ticket;
use App\Models\TicketBatch;
use App\Models\User;
use Database\Seeders\SwimmingRatesSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class TicketTest extends TestCase
{
    use RefreshDatabase;

    private Product $adult;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(SwimmingRatesSeeder::class);
        $this->adult = Product::where('name', 'Daytime swimming, Adult')->sole();
        $this->actingAs(User::factory()->create(['role' => 'admin']));
    }

    private function printTickets(int $quantity, ?Product $product = null): array
    {
        return $this->postJson('/api/products/'.($product ?? $this->adult)->id.'/batches', ['quantity' => $quantity])->assertCreated()->json('codes');
    }

    private function sell(array $tickets, int $quantity, int $total)
    {
        return $this->postJson('/api/sales', ['items' => [['product_id' => $this->adult->id, 'quantity' => $quantity]], 'tickets' => $tickets, 'total' => $total]);
    }

    public function test_rates_can_be_seeded_twice(): void
    {
        $this->seed(SwimmingRatesSeeder::class);
        $this->assertSame([0, 0, 15000, 16000, 20000, 20000, 21000, 25000], Product::orderBy('price')->pluck('price')->all());
    }

    public function test_every_ticket_has_its_own_code(): void
    {
        $codes = $this->printTickets(500);
        $this->assertCount(500, array_unique($codes));
        $this->assertMatchesRegularExpression('/^21\d{11}$/', $codes[0]);
        $this->postJson("/api/products/{$this->adult->id}/batches", ['quantity' => 501])->assertUnprocessable();
    }

    public function test_a_ticket_works_once_and_again_after_its_sale_is_deleted(): void
    {
        [$code, $other] = $this->printTickets(2);
        $this->getJson("/api/tickets/$code")->assertOk()->assertJson(['product_id' => $this->adult->id, 'used_at' => null]);
        $this->sell([$code], 1, 20000)->assertCreated();
        $this->assertNotNull($this->getJson("/api/tickets/$code")->json('used_at'));

        // One used ticket stops the whole sale, and the unused one stays unused.
        $this->sell([$code, $other], 2, 40000)->assertConflict();
        $this->assertDatabaseCount('sales', 1);
        $this->assertNull($this->getJson("/api/tickets/$other")->json('used_at'));

        $batch = $this->getJson("/api/products/{$this->adult->id}/batches")->assertJsonPath('0.used', 1)->json('0.id');
        $this->getJson("/api/batches/$batch/codes")->assertJsonPath('codes', [$other]);

        $this->deleteJson('/api/sales/'.Sale::sole()->id)->assertNoContent();
        $this->sell([$code], 1, 20000)->assertCreated();
    }

    public function test_a_cancelled_print_is_forgotten_unless_a_guest_used_it(): void
    {
        [$code] = $this->printTickets(3);
        $batch = TicketBatch::sole();
        $this->deleteJson("/api/batches/{$batch->id}")->assertNoContent();
        $this->assertDatabaseCount('tickets', 0);
        $this->postJson('/api/guests/enter', ['code' => $code])->assertNotFound();

        [$code] = $this->printTickets(3);
        $this->postJson('/api/guests/enter', ['code' => $code])->assertCreated();
        $batch = TicketBatch::sole();
        $this->deleteJson("/api/batches/{$batch->id}")->assertConflict();
        $this->assertDatabaseCount('tickets', 3);

        $this->actingAs(User::factory()->create())->deleteJson("/api/batches/{$batch->id}")->assertForbidden();
    }

    public function test_printed_wristbands_can_be_tracked(): void
    {
        $this->travelTo('2026-12-29 10:00:00');
        [$old, $left, $inside, $new] = $this->printTickets(4);
        $this->printTickets(1, Product::where('name', 'Night swimming, Adult')->sole());
        $this->postJson('/api/guests/enter', ['code' => $old])->assertCreated();
        $this->travelTo('2026-12-30 10:00:00');
        $this->postJson('/api/guests/enter', ['code' => $left])->assertCreated();
        $this->postJson('/api/guests/leave', ['code' => $left])->assertOk();
        $this->postJson('/api/guests/enter', ['code' => $inside])->assertCreated();

        $all = $this->getJson('/api/tickets')->assertOk()->assertJson(['counts' => ['unused' => 2, 'inside' => 1, 'finished' => 2], 'page' => 1, 'last_page' => 1]);
        $this->assertCount(5, $all->json('tickets'));
        $codes = fn (string $query) => collect($this->getJson("/api/tickets?$query")->assertOk()->json('tickets'))->pluck('code')->sort()->values()->all();
        $this->assertSame([$inside], $codes('status=inside'));
        $this->assertSame(collect([$old, $left])->sort()->values()->all(), $codes('status=finished'));
        $this->assertSame([$new], $codes("status=unused&product_id={$this->adult->id}"));
        $this->assertSame([], $codes('search=%25'.'000000000000'));
        $this->getJson("/api/tickets?search=$inside")->assertJsonPath('tickets.0.entered_at', now()->toJSON())->assertJsonPath('tickets.0.left_at', null)->assertJsonPath('counts.unused', 0);
        $this->getJson('/api/tickets?status=x')->assertUnprocessable();

        $this->actingAs(User::factory()->create())->getJson('/api/tickets')->assertForbidden();
    }

    public function test_chosen_wristbands_are_deleted_but_used_ones_are_kept(): void
    {
        [$used, $gone, $stays] = $this->printTickets(3);
        $this->printTickets(1); // its own batch, deleted completely
        $this->postJson('/api/guests/enter', ['code' => $used])->assertCreated();
        $rows = collect($this->getJson('/api/tickets?per_page=500')->json('tickets'));
        $ids = $rows->where('code', '!=', $stays)->pluck('id')->values()->all();

        $this->deleteJson('/api/tickets', ['ids' => $ids])->assertOk()->assertJson(['deleted' => 2]);
        $this->assertEqualsCanonicalizing([$used, $stays], Ticket::pluck('code')->all());
        $this->assertSame(2, TicketBatch::sole()->quantity);
        $this->postJson('/api/guests/enter', ['code' => $gone])->assertNotFound();
        $this->deleteJson('/api/tickets', [])->assertUnprocessable();
        $this->actingAs(User::factory()->create())->deleteJson('/api/tickets', ['ids' => $ids])->assertForbidden();
    }

    public function test_tickets_must_match_the_sale(): void
    {
        $night = $this->printTickets(1, Product::where('name', 'Night swimming, Adult')->sole());
        $this->sell($night, 1, 20000)->assertUnprocessable();
        $this->sell($this->printTickets(2), 1, 20000)->assertUnprocessable();
        $this->sell(['2100000000000'], 1, 20000)->assertConflict();
        $this->assertDatabaseCount('sales', 0);
        $this->getJson('/api/tickets/2100000000000')->assertNotFound();
    }
}
