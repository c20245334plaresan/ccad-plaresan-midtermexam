<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\BerthSlotController;
use App\Http\Controllers\BerthRateController;
use App\Http\Controllers\PaymentController;
use App\Http\Controllers\VesselDockingController;

use App\Models\BerthSlot;
use App\Models\Payment;
use App\Models\Vessel;
use App\Models\VesselDocking;
use Inertia\Inertia;

Route::redirect('/', '/dashboard')->name('home');

Route::middleware('auth')->group(function () {
    Route::resource('berth-slots', BerthSlotController::class)
        ->only(['index', 'create', 'store', 'update']);

    Route::resource('vessel-dockings', VesselDockingController::class)
        ->only(['index', 'create', 'store', 'update']);

    Route::get('payments', [PaymentController::class, 'index'])
        ->name('payments.index');
    Route::post('payments/{payment}/receive', [PaymentController::class, 'receive'])
        ->name('payments.receive');

    Route::get('berth-rates/create', [BerthRateController::class, 'create'])
        ->name('berth-rates.create');
    Route::post('berth-rates', [BerthRateController::class, 'store'])
        ->name('berth-rates.store');
});
require __DIR__.'/auth.php';
require __DIR__.'/settings.php';

Route::get('/dashboard', function () {
    $recentDockings = VesselDocking::query()
        ->select(['id', 'vessel_id', 'berth_slot_id', 'arrival_time', 'departure_time', 'total_berth_fee'])
        ->with([
            'vessel:id,vessel_name',
            'berthSlot:id,berth_slot',
        ])
        ->latest('arrival_time')
        ->take(6)
        ->get()
        ->map(fn (VesselDocking $docking) => [
            'id' => $docking->id,
            'vessel' => $docking->vessel->vessel_name,
            'berth' => $docking->berthSlot->berth_slot,
            'arrival' => $docking->arrival_time->format('M j, Y H:i'),
            'departure' => $docking->departure_time?->format('M j, Y H:i'),
            'fee' => (float) $docking->total_berth_fee,
        ]);

    $berthSlots = BerthSlot::query()
        ->select(['id', 'berth_slot', 'status'])
        ->orderBy('berth_slot')
        ->take(10)
        ->get()
        ->map(fn (BerthSlot $slot) => [
            'name' => $slot->berth_slot,
            'status' => $slot->status,
        ]);

    $recentPayments = Payment::query()
        ->select(['id', 'vessel_docking_id', 'amount_paid', 'payment_status', 'paid_at', 'created_at'])
        ->with([
            'vesselDocking:id,vessel_id',
            'vesselDocking.vessel:id,vessel_name',
        ])
        ->latest('paid_at')
        ->latest('created_at')
        ->take(4)
        ->get()
        ->map(fn (Payment $payment) => [
            'id' => $payment->id,
            'vessel' => $payment->vesselDocking?->vessel?->vessel_name ?? 'Unknown vessel',
            'amount' => (float) $payment->amount_paid,
            'status' => $payment->payment_status,
            'date' => $payment->paid_at?->format('M j, Y') ?? $payment->created_at->format('M j, Y'),
        ]);

    $firstMonth = now()->startOfMonth()->subMonths(3);
    $dockingsInPeriod = VesselDocking::query()
        ->select(['arrival_time', 'total_berth_fee'])
        ->where('arrival_time', '>=', $firstMonth)
        ->get();
    $feesByMonth = $dockingsInPeriod
        ->groupBy(fn (VesselDocking $docking) => $docking->arrival_time->format('Y-m'))
        ->map(fn ($dockings) => (float) $dockings->sum('total_berth_fee'));

    $amountToReceive = Payment::query()
        ->join('vessel_dockings', 'vessel_dockings.id', '=', 'payments.vessel_docking_id')
        ->whereIn('payments.payment_status', ['Pending', 'Unpaid'])
        ->whereNotNull('vessel_dockings.departure_time')
        ->whereColumn('vessel_dockings.total_berth_fee', '>', 'payments.amount_paid')
        ->selectRaw(
            'COALESCE(SUM(vessel_dockings.total_berth_fee - payments.amount_paid), 0) as amount_to_receive'
        )
        ->value('amount_to_receive');

    $monthlyFees = collect(range(3, 0))->map(function (int $monthsAgo) use ($feesByMonth) {
        $month = now()->subMonths($monthsAgo);

        return [
            'label' => $month->format('M'),
            'amount' => $feesByMonth->get($month->format('Y-m'), 0.0),
        ];
    });

    return Inertia::render('dashboard', [
        'stats' => [
            'vessels' => Vessel::count(),
            'availableBerths' => BerthSlot::where('status', 'Available')->count(),
            'occupiedBerths' => BerthSlot::where('status', 'Occupied')->count(),
            'activeDockings' => VesselDocking::whereNull('departure_time')->count(),
            'paidTotal' => (float) Payment::sum('amount_paid'),
            'amountToReceive' => (float) $amountToReceive,
            'arrivalsToday' => VesselDocking::whereDate('arrival_time', today())->count(),
        ],
        'recentDockings' => $recentDockings,
        'berthSlots' => $berthSlots,
        'recentPayments' => $recentPayments,
        'monthlyFees' => $monthlyFees,
    ]);
})->middleware('auth')->name('dashboard');