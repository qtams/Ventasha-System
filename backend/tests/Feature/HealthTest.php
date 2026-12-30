<?php

namespace Tests\Feature;

use Tests\TestCase;

class HealthTest extends TestCase
{
    public function test_an_api_address_opened_in_a_browser_is_not_a_server_error(): void
    {
        $this->get('/api/me')->assertUnauthorized();
    }

    public function test_health_is_public(): void
    {
        $this->getJson('/api/health')->assertOk()->assertExactJson(['status' => 'ok']);
    }

    public function test_me_needs_a_signed_in_user(): void
    {
        $this->getJson('/api/me')->assertUnauthorized();
    }
}
