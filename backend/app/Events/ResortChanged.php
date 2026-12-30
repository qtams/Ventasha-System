<?php

namespace App\Events;

use Illuminate\Broadcasting\PrivateChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcastNow;
use Illuminate\Contracts\Broadcasting\ShouldRescue;
use Illuminate\Foundation\Events\Dispatchable;

/**
 * Tells open screens to load their numbers again. It carries no data, so no guest or money details go to Pusher.
 * ShouldRescue: when Pusher can't be reached the error is only logged.
 */
class ResortChanged implements ShouldBroadcastNow, ShouldRescue
{
    use Dispatchable;

    public function broadcastOn(): PrivateChannel
    {
        return new PrivateChannel('resort');
    }

    public function broadcastAs(): string
    {
        return 'changed';
    }
}
