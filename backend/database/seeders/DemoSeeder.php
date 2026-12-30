<?php

namespace Database\Seeders;

use App\Models\Product;
use App\Models\Sale;
use Illuminate\Database\Seeder;

/** Made-up products and 60 days of made-up sales. Never run this on a live system. */
class DemoSeeder extends Seeder
{
    public function run(): void
    {
        abort_if(app()->isProduction(), 403, 'Sample data is not allowed in production.');

        $products = collect([
            ['Ballpen, black', 1200], ['Notebook, 80 leaves', 4500], ['Bottled water 500 ml', 2000], ['Instant coffee sachet', 900],
            ['Bath soap 90 g', 3800], ['Shampoo sachet', 800], ['Canned tuna 155 g', 4200], ['Rice, 1 kg', 5600],
        ])->map(fn ($p) => Product::create(['name' => $p[0], 'price' => $p[1], 'barcode' => Product::newBarcode()]));

        for ($day = 59; $day >= 0; $day--) {
            for ($n = random_int(3, 12); $n > 0; $n--) {
                $lines = $products->random(random_int(1, 4))->map(fn ($p) => [
                    'product_id' => $p->id, 'name' => $p->name, 'quantity' => random_int(1, 5), 'unit_price' => $p->price,
                ]);
                $at = $day ? now()->subDays($day)->setTime(random_int(8, 18), random_int(0, 59)) : now()->startOfDay()->addMinutes(random_int(0, (int) now()->startOfDay()->diffInMinutes(now())));
                $sale = new Sale(['total' => $lines->sum(fn ($l) => $l['quantity'] * $l['unit_price'])]);
                $sale->created_at = $at;
                $sale->save();
                $sale->items()->createMany($lines->all());
            }
        }
    }
}
