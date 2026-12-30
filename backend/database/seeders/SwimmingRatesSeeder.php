<?php

namespace Database\Seeders;

use App\Models\Product;
use Illuminate\Database\Seeder;

/** The resort's entrance rates. Safe to run again: rates that exist are left as they are. */
class SwimmingRatesSeeder extends Seeder
{
    public function run(): void
    {
        $rates = [
            'Daytime' => ['0-12 months' => 0, 'Children (4ft below)' => 150, 'Senior' => 160, 'Adult' => 200], // 8:00 AM - 5:00 PM
            'Night' => ['0-12 months' => 0, 'Children (4ft below)' => 200, 'Senior' => 210, 'Adult' => 250], // 5:00 PM - 12:00 MN
        ];
        foreach ($rates as $time => $prices) {
            foreach ($prices as $guest => $pesos) {
                Product::firstOrCreate(['name' => "{$time} swimming, {$guest}"], ['price' => $pesos * 100, 'barcode' => Product::newBarcode()]);
            }
        }
    }
}
