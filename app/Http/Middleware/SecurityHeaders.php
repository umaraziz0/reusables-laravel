<?php

declare(strict_types=1);

namespace App\Http\Middleware;

use App\Enums\AdminTool;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Config;
use Illuminate\Support\Facades\View;
use Illuminate\Support\Facades\Vite;
use Illuminate\Support\Str;
use Symfony\Component\HttpFoundation\Response;

class SecurityHeaders
{
    /**
     * Base Content Security Policy directives.
     * These can be easily modified for easier configuration.
     *
     * @var array<string, array<string>>
     */
    private array $baseCsp = [
        'default-src' => ["'self'"],
        'script-src'  => [
            "'self'",
            'https://challenges.cloudflare.com/turnstile/v0/api.js',
        ],
        'style-src' => [
            "'self'",
            "'unsafe-inline'", // Vue :style bindings + nonce-less inline styles; nonce is not applied to style-src
            'https://fonts.gstatic.com',
            'https://fonts.googleapis.com',
            'https://fonts.bunny.net',
            'https://rsms.me', // Inter font CDN (default Laravel)
        ],
        'img-src' => [
            "'self'",
            'data:',
            'blob:',
        ],
        'font-src' => [
            "'self'",
            'data:',
            'https://fonts.gstatic.com',
            'https://fonts.googleapis.com',
            'https://fonts.bunny.net',
            'https://rsms.me', // Inter font files (default Laravel)
        ],
        'connect-src' => [
            "'self'",
            // Iconify API hosts (re-enable if @iconify/vue is added back)
            // 'https://api.unisvg.com',
            // 'https://api.iconify.design',
            // 'https://api.simplesvg.com',
        ],
        'media-src' => [
            "'self'",
        ],
        'frame-src' => [
            "'self'",
            'https://challenges.cloudflare.com',
        ],
        'object-src' => [
            "'none'",
        ],
        'base-uri' => [
            "'self'",
        ],
        'form-action' => [
            "'self'",
        ],
        'frame-ancestors' => [
            "'none'",
        ],
    ];

    /**
     * Build the Content Security Policy header.
     */
    protected function buildContentSecurityPolicy(Request $request, string $nonce): string
    {
        $isDevelopment = app()->environment(['local', 'development']);
        $viteOrigin    = $this->viteDevServerOrigin();

        // Start with base CSP configuration
        $csp = $this->baseCsp;

        // Add nonce to script-src only.
        // We intentionally do NOT add a nonce to style-src: Vue components emit inline
        // styles via :style bindings, and a nonce would cause the 'unsafe-inline' in the
        // base style-src to be ignored, breaking them. 'unsafe-inline' stays in both dev and prod.
        $csp['script-src'][] = "'nonce-{$nonce}'";

        // Allow the Vite dev server whenever assets come from it, whatever the environment,
        // so browser tests run against `vp dev` get its stylesheet too. The origin comes from
        // the hot file, so it is https://<site>.test:5173 when Vite uses a Herd certificate.
        if ($viteOrigin !== null) {
            $socketOrigin = Str::replaceStart('http', 'ws', $viteOrigin);

            $csp['script-src'][]  = $viteOrigin;
            $csp['script-src'][]  = "'unsafe-eval'"; // Needed for Vite HMR
            $csp['style-src'][]   = $viteOrigin;
            $csp['img-src'][]     = $viteOrigin;
            $csp['connect-src'][] = $viteOrigin;
            $csp['connect-src'][] = $socketOrigin; // HMR WebSocket
        }

        $spacesCdnOrigin = $this->spacesCdnOrigin();

        if ($spacesCdnOrigin !== null) {
            $csp['img-src'][] = $spacesCdnOrigin;
        }

        // The debug bar's Alpine components evaluate their x-data expressions, which needs eval.
        if ($this->isDebugBarActive() && ! in_array("'unsafe-eval'", $csp['script-src'], true)) {
            $csp['script-src'][] = "'unsafe-eval'";
        }

        // Build CSP directive strings
        $directives = [];

        foreach ($csp as $directive => $sources) {
            $directives[] = "{$directive} " . implode(' ', $sources);
        }

        // Add upgrade-insecure-requests outside development. Tests are skipped: browser tests
        // serve plain HTTP, and Chromium cannot follow a redirect it upgrades to HTTPS there.
        if (! $isDevelopment && ! app()->runningUnitTests()) {
            $directives[] = 'upgrade-insecure-requests';
        }

        return implode('; ', $directives);
    }

    /**
     * Get the origin of the Vite dev server serving assets, or null when assets come from the build.
     */
    protected function viteDevServerOrigin(): ?string
    {
        if (! Vite::isRunningHot()) {
            return null;
        }

        return $this->originOf(mb_trim((string) file_get_contents(Vite::hotFile()))) ?? 'http://localhost:5173';
    }

    /**
     * Get the origin of the DigitalOcean Spaces CDN that public images load from, or null when it isn't configured.
     */
    protected function spacesCdnOrigin(): ?string
    {
        $cdnUrl = Config::get('filesystems.disks.do.url');

        return is_string($cdnUrl) ? $this->originOf($cdnUrl) : null;
    }

    /**
     * Determine if New Debug Bar renders on this request, mirroring the package's own check.
     */
    protected function isDebugBarActive(): bool
    {
        return Config::boolean('newdebugbar.enabled', false)
            && app()->environment(Config::array('newdebugbar.environments', []));
    }

    /**
     * Build the Permissions-Policy header.
     */
    protected function buildPermissionsPolicy(): string
    {
        $policies = [
            'accelerometer'                   => [],
            'ambient-light-sensor'            => [],
            'autoplay'                        => [],
            'battery'                         => [],
            'camera'                          => [],
            'cross-origin-isolated'           => [],
            'display-capture'                 => [],
            'document-domain'                 => [],
            'encrypted-media'                 => [],
            'execution-while-not-rendered'    => [],
            'execution-while-out-of-viewport' => [],
            'fullscreen'                      => ['self'],
            'geolocation'                     => [],
            'gyroscope'                       => [],
            'keyboard-map'                    => [],
            'magnetometer'                    => [],
            'microphone'                      => [],
            'midi'                            => [],
            'navigation-override'             => [],
            'payment'                         => [],
            'picture-in-picture'              => [],
            'publickey-credentials-get'       => [],
            'screen-wake-lock'                => [],
            'sync-xhr'                        => [],
            'usb'                             => [],
            'web-share'                       => [],
            'xr-spatial-tracking'             => [],
        ];

        $policyParts = [];

        foreach ($policies as $feature => $allowlist) {
            if ($allowlist === []) {
                // Deny all: feature=()
                $policyParts[] = "{$feature}=()";
            } else {
                // Allow specific origins: feature=(origin1 origin2)
                $origins       = implode(' ', $allowlist);
                $policyParts[] = "{$feature}=({$origins})";
            }
        }

        return implode(', ', $policyParts);
    }

    /**
     * Determine if Content-Security-Policy should be skipped for the current request.
     * JSON API responses have no document to protect, and admin tools need inline scripts/eval
     * that strict CSP blocks. All other security headers are still applied for defense in depth.
     */
    protected function shouldSkipCsp(Request $request): bool
    {
        return $request->is('api', 'api/*') || AdminTool::forRequest($request) instanceof AdminTool;
    }

    /**
     * Handle an incoming request.
     *
     * @param  Closure(Request):Response  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        // Generate CSP nonce for Vite assets (needed even if headers are skipped)
        Vite::useCspNonce();
        $nonce = Vite::cspNonce();

        // Share nonce with Blade templates for inline scripts and styles
        View::share('cspNonce', $nonce);

        $response = $next($request);

        $headers = [];

        // Content Security Policy (skipped for dashboards that need inline scripts/eval)
        if (! $this->shouldSkipCsp($request)) {
            $headers['Content-Security-Policy'] = $this->buildContentSecurityPolicy($request, (string) $nonce);
        }

        // X-Content-Type-Options: Prevent MIME type sniffing
        $headers['X-Content-Type-Options'] = 'nosniff';

        // X-Frame-Options: Prevent clickjacking
        $headers['X-Frame-Options'] = 'DENY';

        // X-XSS-Protection: Disable XSS filter (deprecated but still used by older browsers)
        $headers['X-XSS-Protection'] = '0';

        // Referrer-Policy: Control referrer information
        $headers['Referrer-Policy'] = 'strict-origin-when-cross-origin';

        // Permissions-Policy: Restrict browser features
        $headers['Permissions-Policy'] = $this->buildPermissionsPolicy();

        // Strict-Transport-Security: Force HTTPS (only in production with HTTPS)
        if ($request->secure() && app()->isProduction()) {
            $headers['Strict-Transport-Security'] = 'max-age=31536000; includeSubDomains; preload';
        }

        // Apply security headers without overriding CORS headers set by HandleCors middleware
        // CORS headers (Access-Control-*) are set by Laravel's HandleCors middleware
        // which runs in the global middleware stack before this middleware
        foreach ($headers as $key => $value) {
            // Only set header if it's not a CORS header (to avoid conflicts)
            // CORS headers are handled by Laravel's HandleCors middleware
            if (! str_starts_with($key, 'Access-Control-')) {
                // Replace so our security policy is authoritative over any upstream value.
                $response->headers->set($key, $value, true);
            }
        }

        return $response;
    }

    /**
     * Reduce a URL to its scheme, host and port, or null when it has no scheme or host.
     */
    private function originOf(string $url): ?string
    {
        $parts = parse_url($url);

        if (! is_array($parts) || ! isset($parts['scheme'], $parts['host'])) {
            return null;
        }

        return isset($parts['port'])
            ? "{$parts['scheme']}://{$parts['host']}:{$parts['port']}"
            : "{$parts['scheme']}://{$parts['host']}";
    }
}
