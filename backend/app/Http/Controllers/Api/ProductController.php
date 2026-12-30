<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class ProductController extends Controller
{
    public function index()
    {
        return Product::orderBy('name')->get();
    }

    public function store(Request $request)
    {
        $data = $this->validated($request);
        $data['barcode'] ??= Product::newBarcode();

        $product = Product::create($data);
        AuditLog::record('rate.created', $this->describe($product));

        return response()->json($product, 201);
    }

    public function update(Request $request, Product $product)
    {
        $data = $this->validated($request, $product);
        $data['barcode'] ??= $product->barcode;
        $before = $this->describe($product);
        $product->update($data);
        AuditLog::record('rate.updated', $before === $this->describe($product) ? $before : "$before to {$this->describe($product)}");

        return $product;
    }

    public function destroy(Product $product)
    {
        AuditLog::record('rate.deleted', $this->describe($product));
        $product->delete();

        return response()->noContent();
    }

    private function describe(Product $product): string
    {
        return "$product->name (₱".number_format($product->price / 100, 2).')';
    }

    private function validated(Request $request, ?Product $product = null): array
    {
        return $request->validate([
            'name' => ['required', 'string', 'max:120'],
            // Blank = make one. Limited to characters every Code 128 scanner reads.
            'barcode' => ['nullable', 'string', 'max:48', 'regex:/^[A-Za-z0-9._-]+$/', Rule::unique('products')->ignore($product)],
            'price' => ['required', 'integer', 'min:0', 'max:100000000'], // centavos, 0 = free
        ], [
            'barcode.regex' => 'Use only letters, numbers, dots, dashes and underscores.',
            'barcode.unique' => 'Another product already uses this barcode.',
            'price.min' => 'The price cannot be below zero.',
        ]);
    }
}
