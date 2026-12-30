<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;

#[Fillable(['name', 'barcode', 'price'])]
class Product extends Model
{
    protected function casts(): array
    {
        return ['price' => 'integer'];
    }

    /** A new, unused EAN-13. Prefix 20 is reserved for a shop's own codes, so it can't match a brand's. */
    public static function newBarcode(): string
    {
        do {
            $code = self::ean13('20');
        } while (self::where('barcode', $code)->exists());

        return $code;
    }

    /** Two-digit prefix + ten random digits + check digit. */
    public static function ean13(string $prefix): string
    {
        $code = $prefix.str_pad((string) random_int(0, 9_999_999_999), 10, '0', STR_PAD_LEFT);
        $sum = 0;
        foreach (str_split($code) as $i => $digit) {
            $sum += (int) $digit * ($i % 2 ? 3 : 1);
        }

        return $code.(10 - $sum % 10) % 10;
    }
}
