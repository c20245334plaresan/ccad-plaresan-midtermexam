<?php

namespace Tests\Feature;

use App\Models\BerthRate;
use App\Models\BerthSlot;
use App\Models\Payment;
use App\Models\User;
use App\Services\VesselDockingService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class DashboardTest extends TestCase
{
    use RefreshDatabase;

    public function test_root_redirects_to_the_dashboard()
    {
        $this->assertSame(url('/'), route('home'));
        $this->get('/')->assertRedirect('/dashboard');
    }

    public function test_guests_are_redirected_to_the_login_page()
    {
        $this->get('/dashboard')->assertRedirect('/login');
    }

    public function test_authenticated_users_can_visit_the_dashboard()
    {
        $this->actingAs($user = User::factory()->create());

        $this->get('/dashboard')->assertOk();
    }

    public function test_dashboard_shows_outstanding_balance_for_completed_dockings(): void
    {
        $this->actingAs(User::factory()->create());
        $rate = BerthRate::create(['hourly_berth_rate' => 100]);

        $dockings = [
            [
                'imo' => '1234567',
                'slot' => 'A-01',
                'arrival' => '2026-11-26 08:00:00',
                'departure' => '2026-11-26 10:00:00',
                'gross_tonnage' => 1000,
                'amount_paid' => 50,
                'status' => 'Pending',
            ],
            [
                'imo' => '2345678',
                'slot' => 'A-02',
                'arrival' => '2026-11-26 08:00:00',
                'departure' => '2026-11-26 09:00:00',
                'gross_tonnage' => 1000,
                'amount_paid' => 100,
                'status' => 'Paid',
            ],
            [
                'imo' => '3456789',
                'slot' => 'A-03',
                'arrival' => '2026-11-26 08:00:00',
                'departure' => null,
                'gross_tonnage' => 1000,
                'amount_paid' => 0,
                'status' => 'Pending',
            ],
        ];

        foreach ($dockings as $details) {
            $slot = BerthSlot::create([
                'berth_slot' => $details['slot'],
                'status' => 'Available',
            ]);

            $docking = app(VesselDockingService::class)->create([
                'vessel_imo_number' => $details['imo'],
                'vessel_name' => 'Harbor Vessel',
                'flag_country' => 'Philippines',
                'vessel_gt' => $details['gross_tonnage'],
                'berth_slot_id' => $slot->id,
                'berth_rate_id' => $rate->id,
                'arrival_time' => $details['arrival'],
            ]);

            if ($details['departure'] !== null) {
                $docking = app(VesselDockingService::class)->update($docking, [
                    'departure_time' => $details['departure'],
                ]);
            }

            Payment::where('vessel_docking_id', $docking->id)->update([
                'amount_paid' => $details['amount_paid'],
                'payment_status' => $details['status'],
            ]);
        }

        $this->get('/dashboard')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('stats.amountToReceive', 150));
    }

    public function test_dashboard_shows_up_to_ten_berth_slots(): void
    {
        $this->actingAs(User::factory()->create());

        for ($number = 1; $number <= 11; $number++) {
            BerthSlot::create([
                'berth_slot' => sprintf('A-%02d', $number),
                'status' => 'Available',
            ]);
        }

        $this->get('/dashboard')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->has('berthSlots', 10)
                ->where('berthSlots.0.name', 'A-01')
                ->where('berthSlots.9.name', 'A-10'));
    }

    public function test_dashboard_vessel_names_include_links_to_their_dockings(): void
    {
        $this->actingAs(User::factory()->create());
        $slot = BerthSlot::create([
            'berth_slot' => 'A-13',
            'status' => 'Available',
        ]);
        $rate = BerthRate::create(['hourly_berth_rate' => 100]);
        $docking = app(VesselDockingService::class)->create([
            'vessel_imo_number' => '4567890',
            'vessel_name' => 'Harbor Guide',
            'flag_country' => 'Philippines',
            'vessel_gt' => 1000,
            'berth_slot_id' => $slot->id,
            'berth_rate_id' => $rate->id,
            'arrival_time' => '2026-11-10 10:00:00',
        ]);

        $this->get('/dashboard')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('recentDockings.0.vesselId', $docking->vessel_id)
                ->where('recentPayments.0.vesselId', $docking->vessel_id));
    }

}
