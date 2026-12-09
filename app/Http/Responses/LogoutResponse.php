<?php

declare(strict_types=1);

namespace App\Http\Responses;

use Illuminate\Http\Request;
use Inertia\Inertia;
use Laravel\Fortify\Http\Responses\LogoutResponse as FortifyLogoutResponse;
use Override;
use Symfony\Component\HttpFoundation\Response;

/**
 * Fortify's logout redirect, plus a cleared Inertia history: the next page
 * rotates the history encryption key, so the back button can't bring back
 * the signed-out user's pages.
 */
class LogoutResponse extends FortifyLogoutResponse
{
    /**
     * @param  Request  $request
     */
    #[Override]
    public function toResponse($request): Response
    {
        Inertia::clearHistory();

        return parent::toResponse($request);
    }
}
