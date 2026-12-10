<?php

namespace Tests\Feature;

use App\Models\BerthRate;
use App\Models\BerthSlot;
use App\Models\Payment;
use App\Models\User;
use App\Models\VesselDocking;
use App\Services\VesselDockingService;
use Carbon\Carbon;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class PaymentTest extends TestCase
{
    use RefreshDatabase;

    public function test_user_can_receive_partial_payment_and_settle_the_balance(): void
    {
        $this->actingAs(User::factory()->create());
        $docking = $this->createDepartedDocking();
        $payment = $docking->payment;

        $this->from("/payments/{$docking->id}/create")
            ->post("/payments/{$payment->id}/receive", ['amount' => '25.25'])
            ->assertRedirect("/payments/{$docking->id}/create");

        $payment->refresh();
        $this->assertSame(25.25, (float) $payment->amount_paid);
        $this->assertSame('Unpaid', $payment->payment_status);
        $this->assertNotNull($payment->paid_at);

        $this->get('/payments')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('payments.data.0.amount_paid', '25.25')
                ->where('success', 'Payment received successfully.'));

        $this->post("/payments/{$payment->id}/receive", ['amount' => '74.75'])
            ->assertRedirect();

        $payment->refresh();
        $this->assertSame(100.0, (float) $payment->amount_paid);
        $this->assertSame('Paid', $payment->payment_status);
    }

    public function test_user_cannot_receive_more_than_the_remaining_balance(): void
    {
        $this->actingAs(User::factory()->create());
        $payment = $this->createDepartedDocking()->payment;

        $this->post("/payments/{$payment->id}/receive", ['amount' => '100.01'])
            ->assertSessionHasErrors('amount');

        $this->assertSame(0.0, (float) $payment->refresh()->amount_paid);
        $this->assertSame('Pending', $payment->payment_status);
    }

    public function test_user_cannot_receive_payment_before_departure(): void
    {
        $this->actingAs(User::factory()->create());
        $docking = $this->createDepartedDocking(false);

        $this->post("/payments/{$docking->payment->id}/receive", ['amount' => '10'])
            ->assertSessionHasErrors('amount');

        $this->assertSame(0.0, (float) $docking->payment->refresh()->amount_paid);
    }

    public function test_payments_page_can_be_opened_for_a_specific_docking(): void
    {
        $this->actingAs(User::factory()->create());
        $payment = $this->createDepartedDocking()->payment;

        $this->get("/payments?docking_id={$payment->vessel_docking_id}")
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('payments/index')
                ->has('payments.data', 1)
                ->where('payments.data.0.id', $payment->id));
    }

    public function test_claim_payment_page_shows_fee_paid_and_balance(): void
    {
        $this->actingAs(User::factory()->create());
        $docking = $this->createDepartedDocking();
        $docking->payment()->update([
            'amount_paid' => 25,
            'payment_status' => 'Unpaid',
        ]);

        $this->get("/payments/{$docking->id}/create")
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('payments/create')
                ->where('vesselDocking.id', $docking->id)
                ->where('vesselDocking.berth_rate.hourly_berth_rate', '100.00')
                ->where('totalFee', 100)
                ->where('totalPaid', 25)
                ->where('balance', 75));
    }

    public function test_payments_page_shows_estimated_fee_for_active_dockings(): void
    {
        Carbon::setTestNow('2026-11-26 10:00:00');

        try {
            $this->actingAs(User::factory()->create());
            $payment = $this->createDepartedDocking(false)->payment;

            $this->get('/payments')
                ->assertOk()
                ->assertInertia(fn (Assert $page) => $page
                    ->where('payments.data.0.vessel_docking.total_berth_fee', '0.00')
                    ->where('payments.data.0.vessel_docking.estimated_total_berth_fee', 200)
                    ->where('payments.data.0.vessel_docking.departure_time', null));
        } finally {
            Carbon::setTestNow();
        }
    }

    private function createDepartedDocking(bool $departed = true): VesselDocking
    {
        $slot = BerthSlot::create([
            'berth_slot' => 'A-01',
            'status' => 'Available',
        ]);
        $rate = BerthRate::create(['hourly_berth_rate' => 100]);

        $docking = app(VesselDockingService::class)->create([
            'vessel_imo_number' => '1234567',
            'vessel_name' => 'Harbor Star',
            'flag_country' => 'Philippines',
            'vessel_gt' => 1000,
            'berth_slot_id' => $slot->id,
            'berth_rate_id' => $rate->id,
            'arrival_time' => '2026-11-26 08:00:00',
        ]);

        if ($departed) {
            $docking = app(VesselDockingService::class)->update($docking, [
                'departure_time' => '2026-11-26 09:00:00',
            ]);
        }

        return $docking;
    }
}
