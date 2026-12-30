<?php

namespace Tests\Feature;

use App\Models\AuditLog;
use App\Models\Product;
use App\Models\Sale;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AuditLogTest extends TestCase
{
    use RefreshDatabase;

    private User $admin;

    private function wristbands(int $quantity): array
    {
        $this->admin = User::factory()->create(['name' => 'Boss', 'role' => 'admin']);
        $product = Product::create(['name' => 'Adult', 'price' => 25000, 'barcode' => Product::newBarcode()]);

        return $this->actingAs($this->admin)->postJson("/api/products/{$product->id}/batches", ['quantity' => $quantity])->json('codes');
    }

    private function logs(string $query = ''): array
    {
        return $this->actingAs($this->admin)->getJson("/api/audit-logs?$query")->assertOk()->json('logs');
    }

    public function test_every_scan_says_who_scanned_even_refused_ones(): void
    {
        [$a, $b] = $this->wristbands(2);
        $gate = User::factory()->create(['name' => 'Gate One']);
        $this->actingAs($gate);
        $this->postJson('/api/guests/enter', ['code' => $a])->assertCreated();
        $this->postJson('/api/guests/enter', ['code' => $a])->assertConflict();
        $this->postJson('/api/guests/enter', ['code' => '999'])->assertNotFound();
        $this->postJson('/api/guests/leave', ['code' => $b])->assertConflict();
        $this->postJson('/api/guests/leave', ['code' => $a])->assertOk();

        $logs = $this->logs('group=scans');
        $this->assertSame(['scan.leave', 'scan.leave.refused', 'scan.enter.refused', 'scan.enter.refused', 'scan.enter'], array_column($logs, 'action'));
        $this->assertSame([$a, $b, '999', $a, $a], array_column($logs, 'code'));
        $this->assertSame(['Gate One'], array_unique(array_column($logs, 'user_name')));
        $this->assertCount(3, $this->logs('group=refused'));
        $this->assertCount(3, $this->logs("search=$a"));
        $this->assertCount(5, $this->logs("user_id=$gate->id&date=".today()->toDateString()));
        $this->assertCount(0, $this->logs('date='.today()->subDay()->toDateString()));

        $gate->delete();
        $this->assertSame('Gate One', $this->logs('group=scans')[0]['user_name']);
    }

    public function test_changes_are_logged_without_passwords(): void
    {
        [$a] = $this->wristbands(1);
        $this->postJson('/api/guests/enter', ['code' => $a]);
        $this->deleteJson('/api/sales/'.Sale::sole()->id)->assertNoContent();
        $this->assertSame($a, $this->logs('group=changes')[0]['code']);

        $user = ['name' => 'New', 'username' => 'newone', 'role' => 'staff', 'status' => 'active', 'password' => 'secret12345', 'password_confirmation' => 'secret12345'];
        $id = $this->postJson('/api/users', $user)->assertCreated()->json('id');
        $this->putJson("/api/users/$id", ['password' => 'other12345', 'password_confirmation' => 'other12345'] + $user)->assertOk();
        $this->assertSame('New (newone): password', $this->logs('group=changes')[0]['about']);
        $this->assertDoesNotMatchRegularExpression('/secret12345|other12345|\$2y/', AuditLog::all()->toJson());
    }

    public function test_only_admins_read_or_delete_the_log(): void
    {
        $this->getJson('/api/audit-logs')->assertUnauthorized();
        $this->wristbands(1);
        $id = AuditLog::first()->id;
        $this->putJson("/api/audit-logs/$id", ['about' => 'x'])->assertMethodNotAllowed();
        $this->actingAs(User::factory()->create())->getJson('/api/audit-logs')->assertForbidden();
        $this->deleteJson("/api/audit-logs/$id")->assertForbidden();
        $this->deleteJson('/api/audit-logs?last_id=99')->assertForbidden();
        $this->assertDatabaseCount('audit_logs', 1);
    }

    public function test_deleting_and_clearing_leave_a_line_that_says_who_did_it(): void
    {
        [$a, $b] = $this->wristbands(2);
        $this->postJson('/api/guests/enter', ['code' => $a]);
        $this->postJson('/api/guests/enter', ['code' => $a]);
        $this->deleteJson('/api/audit-logs/'.AuditLog::where('action', 'scan.enter')->sole()->id)->assertNoContent();
        $this->assertSame(['log.deleted', 'scan.enter.refused', 'wristbands.printed'], array_column($this->logs(), 'action'));
        $this->assertSame($a, $this->logs()[0]['code']);

        // Only what the filter shows, and not a scan that came in after looking.
        $lastId = $this->getJson('/api/audit-logs?group=scans')->json('last_id');
        $this->postJson('/api/guests/enter', ['code' => $b]);
        $this->deleteJson('/api/audit-logs?group=scans')->assertJsonValidationErrors('last_id');
        $this->deleteJson("/api/audit-logs?group=scans&last_id=$lastId")->assertExactJson(['deleted' => 1]);
        $this->assertSame(['log.cleared', 'scan.enter', 'log.deleted', 'wristbands.printed'], array_column($this->logs(), 'action'));
        $this->assertSame('Boss', $this->logs()[0]['user_name']);
        $this->assertDatabaseCount('sales', 2); // the check-ins themselves stay
    }

    public function test_sign_ins_are_logged(): void
    {
        $this->wristbands(1);
        $user = User::factory()->create(['username' => 'gate1']);
        $this->app['auth']->forgetGuards();
        $this->withHeader('Origin', 'http://localhost:5180');
        $this->postJson('/api/login', ['username' => 'gate1', 'password' => 'wrong'])->assertUnprocessable();
        $this->postJson('/api/login', ['username' => 'mypassword1', 'password' => 'x'])->assertUnprocessable();
        $this->postJson('/api/login', ['username' => 'gate1', 'password' => 'password'])->assertOk();
        $this->postJson('/api/logout')->assertNoContent();
        $this->assertSame(['logout', 'login', 'login.failed'], array_column($this->logs('group=access'), 'action'));
        $this->assertSame(3, AuditLog::where('user_id', $user->id)->count());
    }
}
