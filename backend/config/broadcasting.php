<?php

// The other connections come from the framework's own config.
return [

    'default' => env('BROADCAST_CONNECTION', 'null'),

    'connections' => [

        'pusher' => [
            'driver' => 'pusher',
            'key' => env('PUSHER_APP_KEY'),
            'secret' => env('PUSHER_APP_SECRET'),
            'app_id' => env('PUSHER_APP_ID'),
            'options' => [
                'cluster' => env('PUSHER_APP_CLUSTER'),
                'useTLS' => true,
            ],
            // Short, so a bad connection can't hold up the entrance.
            'client_options' => ['connect_timeout' => 2, 'timeout' => 3],
        ],

    ],

];
