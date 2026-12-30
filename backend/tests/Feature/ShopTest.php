<?php

namespace Tests\Feature;

use App\Models\Product;
use App\Models\Sale;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ShopTest extends TestCase
{
    use RefreshDatabase;

    private function admin(): User
    {
        return User::factory()->create(['role' => 'admin']);
    }

    private function product(int $price = 1000): Product
    {
        return Product::create(['name' => 'Pen', 'price' => $price, 'barcode' => Product::newBarcode()]);
    }

    public function test_login_works_and_rejects_wrong_password_and_inactive_users(): void
    {
        $this->withHeader('Origin', 'http://localhost:5180');
        $user = User::factory()->create(['username' => 'gate1']);
        $this->postJson('/api/login', ['username' => 'gate1', 'password' => 'nope'])->assertUnprocessable();
        $this->postJson('/api/login', ['username' => 'Gate1', 'password' => 'password'])->assertOk()->assertJsonMissingPath('password');
        $user->update(['status' => 'inactive']);
        $this->postJson('/api/login', ['username' => 'gate1', 'password' => 'password'])->assertUnprocessable();
    }

    public function test_inactive_user_loses_an_open_session(): void
    {
        $this->actingAs(User::factory()->create(['status' => 'inactive']))->getJson('/api/products')->assertUnauthorized();
    }

    public function test_staff_only_reach_the_guest_count_and_the_entrance(): void
    {
        $sale = Sale::create(['total' => 100]);
        $this->actingAs(User::factory()->create());
        $this->getJson('/api/users')->assertForbidden();
        $this->postJson('/api/users', [])->assertForbidden();
        $this->deleteJson("/api/sales/{$sale->id}")->assertForbidden();
        foreach (['/api/products', '/api/sales', '/api/revenue'] as $url) {
            $this->getJson($url)->assertForbidden();
        }
        $this->postJson('/api/products/'.$this->product()->id.'/batches', ['quantity' => 1])->assertForbidden();
        $this->getJson('/api/guests/today')->assertOk();
        $this->postJson('/api/guests/enter', ['code' => '2100000000000'])->assertNotFound();
    }

    public function test_admin_manages_users_but_cannot_lock_themselves_out(): void
    {
        $admin = $this->admin();
        $this->actingAs($admin);
        $new = ['name' => 'Staff', 'username' => 'Gate.Staff', 'email' => '', 'password' => 'secret123', 'password_confirmation' => 'secret123', 'role' => 'staff', 'status' => 'active'];
        $id = $this->postJson('/api/users', $new)->assertCreated()->assertJson(['username' => 'gate.staff', 'email' => null])->json('id');
        $this->postJson('/api/users', $new)->assertJsonValidationErrors('username');
        $this->postJson('/api/users', ['username' => 'third', 'password_confirmation' => 'other'] + $new)->assertJsonValidationErrors('password');
        $this->postJson('/api/users', ['username' => 'has space'] + $new)->assertJsonValidationErrors('username');
        $this->postJson('/api/users', ['username' => 'second'] + $new)->assertCreated(); // two people without an email
        $hash = User::find($id)->password;
        $this->putJson("/api/users/{$id}", ['password' => ''] + $new)->assertOk();
        $this->assertSame($hash, User::find($id)->password);
        $this->putJson("/api/users/{$admin->id}", ['name' => 'Me', 'username' => $admin->username, 'role' => 'staff', 'status' => 'active'])->assertUnprocessable();
        $this->deleteJson("/api/users/{$admin->id}")->assertUnprocessable();
        $this->deleteJson("/api/users/{$id}")->assertNoContent();
    }

    public function test_blank_barcode_gets_a_valid_ean13(): void
    {
        $this->actingAs($this->admin());
        $code = $this->postJson('/api/products', ['name' => 'Pen', 'price' => 1000, 'barcode' => ''])->assertCreated()->json('barcode');
        $this->assertMatchesRegularExpression('/^20\d{11}$/', $code);
        $sum = 0;
        foreach (str_split($code) as $i => $d) {
            $sum += (int) $d * ($i % 2 ? 3 : 1);
        }
        $this->assertSame(0, $sum % 10);
        $this->postJson('/api/products', ['name' => 'Copy', 'price' => 1000, 'barcode' => $code])->assertUnprocessable();
    }

    public function test_product_form_without_a_barcode_field_keeps_the_barcode(): void
    {
        $this->actingAs($this->admin());
        $product = $this->postJson('/api/products', ['name' => 'Pool', 'price' => 20000])->assertCreated()->json();
        $this->putJson("/api/products/{$product['id']}", ['name' => 'Pool', 'price' => 22000])
            ->assertOk()->assertJson(['price' => 22000, 'barcode' => $product['barcode']]);
    }

    public function test_sale_uses_database_prices_and_survives_product_deletion(): void
    {
        $this->actingAs($this->admin());
        $pen = $this->product(1250);
        $items = [['product_id' => $pen->id, 'quantity' => 3]];
        $this->postJson('/api/sales', ['items' => $items, 'total' => 1])->assertConflict();
        $this->assertDatabaseCount('sales', 0);
        $this->postJson('/api/sales', ['items' => $items, 'total' => 3750])->assertCreated();
        $this->deleteJson("/api/products/{$pen->id}")->assertNoContent();
        $today = now()->toDateString();
        $this->getJson("/api/sales?from=$today&to=$today")->assertOk()->assertJsonPath('data.0.items.0.name', 'Pen')->assertJsonPath('data.0.total', 3750);
    }

    public function test_revenue_groups_by_day_and_compares_periods(): void
    {
        $this->travelTo('2026-06-10 23:30:00');
        $this->actingAs($this->admin());
        foreach (['2026-06-10 23:00', '2026-06-10 00:00', '2026-06-08 12:00', '2026-06-07 23:59'] as $at) {
            $sale = new Sale(['total' => 100]);
            $sale->created_at = $at;
            $sale->save();
        }
        $this->getJson('/api/revenue?from=2026-06-08&to=2026-06-10')->assertOk()
            ->assertJsonPath('total', 300)->assertJsonPath('previous_total', 100)->assertJsonPath('sales', 3)
            ->assertJsonPath('days', [
                ['date' => '2026-06-08', 'total' => 100, 'sales' => 1],
                ['date' => '2026-06-09', 'total' => 0, 'sales' => 0],
                ['date' => '2026-06-10', 'total' => 200, 'sales' => 2],
            ]);
        $this->getJson('/api/revenue?from=2020-01-01&to=2026-06-10')->assertUnprocessable();
    }
}
