<?php

use Illuminate\Support\Facades\Broadcast;

// Any signed-in, active user (checked by the middleware in bootstrap/app.php).
Broadcast::channel('resort', fn () => true);
