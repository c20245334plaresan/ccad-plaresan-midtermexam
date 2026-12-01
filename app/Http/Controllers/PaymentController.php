<?php

namespace App\Http\Controllers;

use App\Http\Requests\ReceivePaymentRequest;
use App\Models\Payment;
use App\Services\PaymentService;
use App\Services\VesselDockingService;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class PaymentController extends Controller
{
    public function index(VesselDockingService $vesselDockingService): Response
    {
        $payments = Payment::query()
            ->select([
                'id',
                'vessel_docking_id',
                'payment_status',
                'amount_paid',
                'paid_at',
                'created_at',
            ])
            ->with([
                'vesselDocking:id,vessel_id,berth_rate_id,arrival_time,departure_time,total_berth_fee',
                'vesselDocking.vessel:id,vessel_name,vessel_imo_number,vessel_gt',
                'vesselDocking.berthRate:id,hourly_berth_rate',
            ])
            ->latest('created_at')
            ->latest('id')
            ->paginate(10)
            ->withQueryString();

        $asOf = now();
        $payments->through(function (Payment $payment) use ($asOf, $vesselDockingService) {
            if ($payment->vesselDocking->departure_time === null) {
                $estimate = $vesselDockingService->estimate($payment->vesselDocking, $asOf);
                $payment->vesselDocking->setAttribute(
                    'estimated_total_berth_fee',
                    $estimate['total_berth_fee']
                );
            }

            return $payment;
        });

        return Inertia::render('payments/index', [
            'payments' => $payments,
        ]);
    }

    public function receive(
        ReceivePaymentRequest $request,
        Payment $payment,
        PaymentService $paymentService
    ): RedirectResponse {
        $paymentService->receive($payment, (string) $request->validated('amount'));

        return back()->with('success', 'Payment received successfully.');
    }
}