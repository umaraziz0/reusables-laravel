<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Enums\DataMutationScenario;
use App\Http\Requests\DataMutationRequest;
use App\Http\Resources\UserResource;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Sleep;
use Inertia\Inertia;
use Symfony\Component\HttpFoundation\Response;

class DataMutationPreviewController extends Controller
{
    /**
     * Simulate creating a user for the data mutation preview. The input is
     * validated like a real sign-up and the user is built but never saved, so
     * the flashed `UserResource` has no `uuid` or `created_at`. The short wait keeps
     * the submitting state on screen, and the `scenario` field picks whether
     * the simulated save succeeds, fails with a flashed message, or fails with
     * a `500` the page has to handle on its own.
     */
    public function store(DataMutationRequest $request): RedirectResponse
    {
        Sleep::for(600)->milliseconds();

        return match ($request->scenario()) {
            DataMutationScenario::SUCCESS => Inertia::flash([
                'toast'       => ['type' => 'success', 'message' => __('User created.')],
                'createdUser' => UserResource::make(
                    new User($request->safe()->only(['name', 'email', 'country_code', 'phone_number'])),
                )->resolve($request),
            ])->back(),
            DataMutationScenario::ERROR      => Inertia::flash('createUserError', __('The user could not be created. Please try again.'))->back(),
            DataMutationScenario::UNEXPECTED => abort(Response::HTTP_INTERNAL_SERVER_ERROR),
        };
    }
}
