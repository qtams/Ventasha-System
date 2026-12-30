<?php

namespace Tests\Feature;

use App\Events\ResortChanged;
use App\Models\Product;
use App\Models\Sale;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Event;
use Tests\TestCase;

class GuestTest extends TestCase
{
    use RefreshDatabase;

    private function wristbands(int $quantity): array
    {
        $this->actingAs(User::factory()->create(['role' => 'admin']));
        $product = Product::create(['name' => 'Night swimming, Adult', 'price' => 25000, 'barcode' => Product::newBarcode()]);

        return $this->postJson("/api/products/{$product->id}/batches", ['quantity' => $quantity])->json('codes');
    }

    public function test_scanning_counts_guests_and_revenue_and_refuses_reuse(): void
    {
        $this->travelTo('2026-12-30 17:27:00');
        [$a, $b] = $this->wristbands(2);
        $this->postJson('/api/guests/leave', ['code' => $a])->assertConflict();
        $this->postJson('/api/guests/enter', ['code' => $a])->assertCreated()->assertJson(['name' => 'Night swimming, Adult', 'price' => 25000, 'at' => now()->toJSON()]);
        $this->travel(1)->hours();
        $this->postJson('/api/guests/enter', ['code' => $a])->assertConflict()->assertJson(['message' => 'Already used on Dec 30, 2026, 5:27 PM.']);
        $this->postJson('/api/guests/enter', ['code' => $b])->assertCreated();
        $this->postJson('/api/guests/enter', ['code' => '2100000000000'])->assertNotFound();
        $this->postJson('/api/guests/leave', ['code' => $a])->assertOk()->assertJson(['at' => now()->toJSON()]);
        $this->postJson('/api/guests/leave', ['code' => $a])->assertConflict();
        $this->postJson('/api/guests/enter', ['code' => $a])->assertConflict();

        $this->getJson('/api/guests/today')->assertJson(['entered' => 2, 'inside' => 1, 'rates' => [['name' => 'Night swimming, Adult', 'entered' => 2, 'inside' => 1]]]);
        $this->assertSame(50000, (int) Sale::sum('total'));

        $this->travel(1)->days();
        $this->getJson('/api/guests/today')->assertJson(['entered' => 0, 'inside' => 0]);
    }

    public function test_deleting_a_mistaken_check_in_frees_the_wristband(): void
    {
        [$a] = $this->wristbands(1);
        $this->postJson('/api/guests/enter', ['code' => $a]);
        $this->postJson('/api/guests/leave', ['code' => $a]);
        $this->deleteJson('/api/sales/'.Sale::sole()->id)->assertNoContent();
        $this->getJson('/api/guests/today')->assertJson(['entered' => 0]);
        $this->postJson('/api/guests/enter', ['code' => $a])->assertCreated();
        $this->getJson('/api/guests/today')->assertJson(['inside' => 1]);
    }

    public function test_graphs_count_guests_by_hour_day_and_rate(): void
    {
        $this->travelTo('2026-12-23 10:00:00');
        $codes = $this->wristbands(5);
        foreach (['2026-12-23 23:59:00', '2026-12-24 00:00:00', '2026-12-30 08:15:00', '2026-12-30 17:05:00', '2026-12-30 17:59:00'] as $i => $at) {
            $this->travelTo($at);
            $this->postJson('/api/guests/enter', ['code' => $codes[$i]])->assertCreated();
        }

        $this->actingAs(User::factory()->create()); // staff
        $stats = $this->getJson('/api/guests/stats')->assertOk()->assertJsonPath('rates', [['name' => 'Night swimming, Adult', 'entered' => 4]])->json();
        $this->assertSame([8 => 1, 17 => 2], array_filter(array_column($stats['hours'], 'entered', 'hour')));
        $this->assertSame(['2026-12-24' => 1, '2026-12-30' => 3], array_filter(array_column($stats['days'], 'entered', 'date')));
        $this->assertCount(7, $stats['days']);
    }

    public function test_signed_out_people_cannot_check_in_guests(): void
    {
        $this->postJson('/api/guests/enter', ['code' => 'x'])->assertUnauthorized();
    }

    public function test_a_scan_tells_the_other_screens_and_a_refused_one_does_not(): void
    {
        [$a] = $this->wristbands(1);
        Event::fake([ResortChanged::class]);
        $this->getJson('/api/guests/today');
        $this->postJson('/api/guests/enter', ['code' => '2100000000000'])->assertNotFound();
        Event::assertNotDispatched(ResortChanged::class);

        $this->postJson('/api/guests/enter', ['code' => $a])->assertCreated();
        Event::assertDispatchedTimes(ResortChanged::class, 1);
        $this->postJson('/api/guests/enter', ['code' => $a])->assertConflict();
        Event::assertDispatchedTimes(ResortChanged::class, 1);
    }

    public function test_a_repeated_scan_after_a_lost_answer_is_not_refused(): void
    {
        [$a] = $this->wristbands(1);
        $scan = ['code' => $a, 'scan_id' => 'phone-1'];
        $first = $this->postJson('/api/guests/enter', $scan)->assertCreated()->json();
        $this->postJson('/api/guests/enter', $scan)->assertOk()->assertExactJson($first);
        $this->assertDatabaseCount('sales', 1);
        $this->assertDatabaseCount('audit_logs', 2); // printed, let in

        // Not a way in for a second guest: another scan, another person, or later.
        $this->postJson('/api/guests/enter', ['scan_id' => 'phone-2'] + $scan)->assertConflict();
        $boss = auth()->user();
        $this->actingAs(User::factory()->create())->postJson('/api/guests/enter', $scan)->assertConflict();
        $this->actingAs($boss)->travel(6)->minutes();
        $this->postJson('/api/guests/enter', $scan)->assertConflict();
    }

    public function test_live_updates_need_a_signed_in_user(): void
    {
        $this->postJson('/api/broadcasting/auth', ['channel_name' => 'private-resort', 'socket_id' => '1.1'])->assertUnauthorized();
    }

    public function test_the_last_scans_are_listed_newest_first(): void
    {
        $this->travelTo('2026-12-30 09:00:00');
        [$a, $b] = $this->wristbands(2);
        foreach ([['enter', $a], ['enter', $b], ['leave', $a]] as [$action, $code]) {
            $this->travel(1)->minutes();
            $this->postJson("/api/guests/$action", ['code' => $code])->assertSuccessful();
        }
        $latest = $this->getJson('/api/guests/today')->json('latest');
        $this->assertSame(['leave', 'enter', 'enter'], array_column($latest, 'action'));
        $this->assertSame(now()->toJSON(), $latest[0]['at']);

        // An admin deletes a check-in from this list; staff can't.
        $boss = auth()->user();
        $this->actingAs(User::factory()->create())->deleteJson("/api/sales/{$latest[2]['sale_id']}")->assertForbidden();
        $this->actingAs($boss)->deleteJson("/api/sales/{$latest[2]['sale_id']}")->assertNoContent();
        $this->getJson('/api/guests/today')->assertJson(['entered' => 1, 'inside' => 1])->assertJsonCount(1, 'latest');

        $this->travel(1)->days();
        $this->assertSame([], $this->getJson('/api/guests/today')->json('latest'));
    }
}
