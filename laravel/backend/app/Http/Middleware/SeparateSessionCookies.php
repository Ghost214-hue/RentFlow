<?php

declare(strict_types=1);

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Give the admin console its OWN session cookie.
 *
 * Admin and landlord/staff/tenant logins used to share one cookie and one
 * session, so signing in as an admin and then as an owner in the same browser
 * left both identities (and the admin's "2FA verified" flag) in one session.
 * With separate cookies the two areas cannot see or overwrite each other, and
 * logging out of one no longer ends the other.
 *
 * Prepended to the web group so it runs BEFORE StartSession picks the cookie.
 */
class SeparateSessionCookies
{
    public function handle(Request $request, Closure $next): Response
    {
        if ($request->is('admin', 'admin/*')) {
            config([
                'session.cookie' => 'rentflow_admin_session',
                'session.path' => '/admin',
                'session.expire_on_close' => true,
                'session.lifetime' => 60,
            ]);
        }

        return $next($request);
    }
}
