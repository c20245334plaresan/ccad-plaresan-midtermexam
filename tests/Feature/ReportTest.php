<?php

namespace Tests\Feature;

use App\Models\BerthRate;
use App\Models\BerthSlot;
use App\Models\User;
use App\Services\VesselDockingService;
use Carbon\Carbon;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class ReportTest extends TestCase
{
    use RefreshDatabase;

    public function test_reports_page_shows_monthly_fees_separately_from_the_dashboard(): void
    {
        Carbon::setTestNow('2026-12-03 10:00:00');

        try {
            $this->actingAs(User::factory()->create());
            $rate = BerthRate::create(['hourly_berth_rate' => 100]);

            foreach ([
                [
                    'imo' => '5678901',
                    'slot' => 'R-01',
                    'arrival' => '2026-11-10 08:00:00',
                    'departure' => '2026-11-10 10:00:00',
                ],
                [
                    'imo' => '6789012',
                    'slot' => 'R-02',
                    'arrival' => '2026-12-01 08:00:00',
                    'departure' => '2026-12-01 09:00:00',
                ],
            ] as $details) {
                $slot = BerthSlot::create([
                    'berth_slot' => $details['slot'],
                    'status' => 'Available',
                ]);
                $docking = app(VesselDockingService::class)->create([
                    'vessel_imo_number' => $details['imo'],
                    'vessel_name' => 'Report Vessel',
                    'flag_country' => 'Philippines',
                    'vessel_gt' => 1000,
                    'berth_slot_id' => $slot->id,
                    'berth_rate_id' => $rate->id,
                    'arrival_time' => $details['arrival'],
                ]);
                app(VesselDockingService::class)->update($docking, [
                    'departure_time' => $details['departure'],
                ]);
            }

            $this->get('/reports')
                ->assertOk()
                ->assertInertia(fn (Assert $page) => $page
                    ->component('reports/index')
                    ->has('monthlyFees', 4)
                    ->where('monthlyFees.2.label', 'Nov 2026')
                    ->where('monthlyFees.2.amount', 200)
                    ->where('monthlyFees.3.label', 'Dec 2026')
                    ->where('monthlyFees.3.amount', 100));

            $this->get('/dashboard')
                ->assertOk()
                ->assertInertia(fn (Assert $page) => $page->missing('monthlyFees'));
        } finally {
            Carbon::setTestNow();
        }
    }
}
