<?php

namespace App\Http\Controllers;

use App\Http\Requests\ReceivePaymentRequest;
use App\Models\Payment;
use App\Models\VesselDocking;
use App\Services\PaymentService;
use App\Services\VesselDockingService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PaymentController extends Controller
{
    public function __construct(
        protected PaymentService $paymentService,
        protected VesselDockingService $vesselDockingService,
    ) {
    }

    public function create(VesselDocking $vesselDocking): Response
    {
        $vesselDocking->load([
            'vessel:id,vessel_name,vessel_imo_number',
            'berthRate:id,hourly_berth_rate',
        ]);
        $payment = $vesselDocking->payment()->firstOrFail();

        $totalFeeInCents = (int) round((float) $vesselDocking->total_berth_fee * 100);
        $totalPaidInCents = (int) round((float) $payment->amount_paid * 100);

        return Inertia::render('payments/create', [
            'vesselDocking' => [
                'id' => $vesselDocking->id,
                'arrival_time' => $vesselDocking->arrival_time,
                'departure_time' => $vesselDocking->departure_time,
                'vessel' => [
                    'vessel_name' => $vesselDocking->vessel->vessel_name,
                    'vessel_imo_number' => $vesselDocking->vessel->vessel_imo_number,
                ],
                'berth_rate' => [
                    'hourly_berth_rate' => $vesselDocking->berthRate->hourly_berth_rate,
                ],
            ],
            'paymentId' => $payment->id,
            'totalFee' => $totalFeeInCents / 100,
            'totalPaid' => $totalPaidInCents / 100,
            'balance' => max(0, $totalFeeInCents - $totalPaidInCents) / 100,
            'success' => session('success'),
        ]);
    }

    public function index(Request $request): Response
    {
        $filters = $request->validate([
            'docking_id' => ['nullable', 'integer', 'exists:vessel_dockings,id'],
        ]);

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
            ->when(
                isset($filters['docking_id']),
                fn ($query) => $query->where('vessel_docking_id', $filters['docking_id']),
            )
            ->latest('paid_at')
            ->latest('created_at')
            ->paginate(10)
            ->withQueryString();

        $asOf = now();
        $payments->through(function (Payment $payment) use ($asOf) {
            $docking = $payment->vesselDocking;

            if ($docking !== null && $docking->departure_time === null) {
                $estimate = $this->vesselDockingService->estimate($docking, $asOf);
                $docking->setAttribute('estimated_total_berth_fee', $estimate['total_berth_fee']);
            }

            return $payment;
        });

        return Inertia::render('payments/index', [
            'payments' => $payments,
            'success' => session('success'),
        ]);
    }

    public function receive(
        ReceivePaymentRequest $request,
        Payment $payment,
    ): RedirectResponse {
        $this->paymentService->receive(
            $payment,
            (string) $request->validated()['amount'],
        );

        return redirect()
            ->back()
            ->with('success', 'Payment received successfully.');
    }
}