<?php

namespace App\Http\Controllers;

use App\Models\Vessel;
use Inertia\Inertia;
use Inertia\Response;

class VesselController extends Controller
{
    public function index(): Response
    {
        $vessels = Vessel::query()
            ->select(['id', 'vessel_imo_number', 'vessel_name', 'flag_country', 'vessel_gt'])
            ->withCount('vesselDockings')
            ->orderBy('vessel_name')
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('vessels/index', [
            'vessels' => $vessels,
        ]);
    }
}
