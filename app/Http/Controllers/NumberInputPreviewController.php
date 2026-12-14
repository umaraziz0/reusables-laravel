<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Http\Requests\StoreNumberInputPreviewRequest;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;

class NumberInputPreviewController extends Controller
{
    /**
     * Accept the number input preview's booking once the ticket count passes
     * validation. Nothing is stored.
     */
    public function store(StoreNumberInputPreviewRequest $request): RedirectResponse
    {
        $tickets = $request->integer('tickets');

        return Inertia::flash('toast', [
            'type'    => 'success',
            'message' => trans_choice('Booked :count ticket.|Booked :count tickets.', $tickets),
        ])->back();
    }
}
