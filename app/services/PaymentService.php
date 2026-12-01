<?php

namespace App\Services;

use App\Models\Payment;
use App\Models\VesselDocking;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class PaymentService
{
    public function receive(Payment $payment, string $amount): Payment
    {
        return DB::transaction(function () use ($payment, $amount) {
            $reference = Payment::findOrFail($payment->id);
            $docking = VesselDocking::whereKey($reference->vessel_docking_id)
                ->lockForUpdate()
                ->firstOrFail();
            $payment = Payment::whereKey($reference->id)
                ->lockForUpdate()
                ->firstOrFail();

            if ($docking->departure_time === null) {
                throw ValidationException::withMessages([
                    'amount' => 'Payment can only be recorded after the vessel has departed.',
                ]);
            }

            $feeInCents = (int) round((float) $docking->total_berth_fee * 100);
            $paidInCents = (int) round((float) $payment->amount_paid * 100);
            $receivedInCents = (int) round((float) $amount * 100);
            $remainingInCents = $feeInCents - $paidInCents;

            if ($remainingInCents <= 0 || $receivedInCents > $remainingInCents) {
                throw ValidationException::withMessages([
                    'amount' => 'The amount cannot exceed the remaining docking fee.',
                ]);
            }

            $newPaidInCents = $paidInCents + $receivedInCents;
            $payment->amount_paid = number_format($newPaidInCents / 100, 2, '.', '');
            $payment->payment_status = $newPaidInCents >= $feeInCents ? 'Paid' : 'Unpaid';
            $payment->paid_at = now();
            $payment->save();

            return $payment;
        });
    }
}
