<?php

namespace Tests\Feature;

use App\Models\BerthSlot;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class BerthSlotTest extends TestCase
{
    use RefreshDatabase;

    public function test_berth_slot_identifier_cannot_exceed_its_storage_limit(): void
    {
        $this->actingAs(User::factory()->create())
            ->post('/berth-slots', [
                'berth_slot' => str_repeat('A', 51),
            ])
            ->assertSessionHasErrors('berth_slot');

        $this->assertSame(0, BerthSlot::count());
    }
}
