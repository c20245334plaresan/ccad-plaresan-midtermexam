<?php

namespace App\Http\Controllers;

use App\Models\VesselDocking;
use Inertia\Inertia;
use Inertia\Response;

class ReportController extends Controller
{
    public function index(): Response
    {
        $reportAsOf = now();
        $firstMonth = $reportAsOf->copy()->startOfMonth()->subMonths(3);
        $afterLastMonth = $reportAsOf->copy()->startOfMonth()->addMonth();

        $feesByMonth = VesselDocking::query()
            ->select(['arrival_time', 'total_berth_fee'])
            ->where('arrival_time', '>=', $firstMonth)
            ->where('arrival_time', '<', $afterLastMonth)
            ->get()
            ->groupBy(fn (VesselDocking $docking) => $docking->arrival_time->format('Y-m'))
            ->map(fn ($dockings) => (float) $dockings->sum('total_berth_fee'));

        $monthlyFees = collect(range(3, 0))->map(function (int $monthsAgo) use ($feesByMonth, $reportAsOf) {
            $month = $reportAsOf->copy()->subMonths($monthsAgo);

            return [
                'label' => $month->format('M Y'),
                'amount' => $feesByMonth->get($month->format('Y-m'), 0.0),
            ];
        })->values();

        return Inertia::render('reports/index', [
            'monthlyFees' => $monthlyFees,
        ]);
    }
}
