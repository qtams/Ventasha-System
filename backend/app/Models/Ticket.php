<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable(['code', 'sale_id'])]
class Ticket extends Model
{
    public $timestamps = false;

    protected function casts(): array
    {
        return ['left_at' => 'datetime'];
    }

    public function batch(): BelongsTo
    {
        return $this->belongsTo(TicketBatch::class, 'ticket_batch_id');
    }

    public function sale(): BelongsTo
    {
        return $this->belongsTo(Sale::class);
    }
}
