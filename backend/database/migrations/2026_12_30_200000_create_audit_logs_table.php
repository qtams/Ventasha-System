<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('audit_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $table->string('user_name', 120); // kept when the account is deleted or renamed
            $table->string('action', 40);
            $table->string('about');
            $table->string('code', 48)->nullable()->index(); // the wristband
            $table->string('scan_id', 40)->nullable(); // made by the scanning device, the same when it repeats a scan
            $table->timestamp('created_at')->index();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('audit_logs');
    }
};
