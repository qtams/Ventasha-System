<?php

// The only backend file inside public_html. The code, .env and database are in ~/ventasha, where no browser can reach them.
// Laravel's routes already start with /api: without this line it would cut the folder name off and find nothing.
$_SERVER['SCRIPT_NAME'] = $_SERVER['PHP_SELF'] = '/index.php';

require dirname(__DIR__, 4).'/ventasha/current/public/index.php';
