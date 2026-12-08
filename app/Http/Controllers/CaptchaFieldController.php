<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Http\Requests\StoreCaptchaFieldRequest;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;

class CaptchaFieldController extends Controller
{
    /**
     * Accept the captcha field preview's message once the fields and the
     * Turnstile token pass validation. Nothing is sent or stored.
     */
    public function store(StoreCaptchaFieldRequest $request): RedirectResponse
    {
        return Inertia::flash('toast', ['type' => 'success', 'message' => __('Message sent.')])->back();
    }
}
