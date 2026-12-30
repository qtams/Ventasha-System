<?php

// Fills the throwaway database of live-check.mjs. Prints JSON: { password, codes }.
use App\Models\Product;
use App\Models\Ticket;
use App\Models\TicketBatch;
use App\Models\User;
use Database\Seeders\SwimmingRatesSeeder;
use Illuminate\Contracts\Console\Kernel;
use Illuminate\Support\Str;

$backend = dirname(__DIR__, 3).'/backend';
require "$backend/vendor/autoload.php";
$app = require "$backend/bootstrap/app.php";
$app->make(Kernel::class)->bootstrap();
if (! str_ends_with(config('database.connections.sqlite.database'), 'ventasha-qa.sqlite')) {
    exit('Not the test database, stopped.');
}

(new SwimmingRatesSeeder)->run();
$password = Str::password(14, symbols: false).'a1';
foreach (['admin' => 'Boss Admin', 'gate1' => 'Gate One', 'gate2' => 'Gate Two'] as $username => $name) {
    User::create(['name' => $name, 'username' => $username, 'password' => $password, 'role' => $username === 'admin' ? 'admin' : 'staff', 'status' => 'active']);
}
$batch = TicketBatch::create(['product_id' => Product::where('price', 25000)->value('id'), 'quantity' => 30]);
$codes = [];
for ($i = 0; $i < 30; $i++) {
    $codes[] = $code = Product::ean13('21');
    Ticket::insert(['ticket_batch_id' => $batch->id, 'code' => $code]);
}
echo json_encode(['password' => $password, 'codes' => $codes]);
