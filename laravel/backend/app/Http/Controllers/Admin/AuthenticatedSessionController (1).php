<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Http\Requests\LoginRequest;
use App\Models\Caretaker;
use App\Models\Owner;
use App\Models\Renter;
use App\Services\Authenticator;
use App\Support\TenantContext;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\RateLimiter;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Session authentication for all three actor types.
 *
 * Establishes a Laravel session and resolves the owner context that every
 * tenant-scoped query depends on.
 */
class AuthenticatedSessionController extends Controller
{
    public function create(): Response
    {
        return Inertia::render('Auth/Login');
    }

    public function store(LoginRequest $request): RedirectResponse
    {
        $request->ensureIsNotRateLimited();

        $auth = new Authenticator(
            mb_strtolower(trim((string) $request->string('email'))),
            (string) $request->string('password'),
        );

        $actor = $auth->attempt();

        if ($actor === null) {
            $request->recordLoginAttempt();

            // One message for both "no such account" and "wrong password", so
            // the form never reveals which emails are registered.
            return back()
                ->withErrors(['email' => 'Those credentials do not match our records.'])
                ->onlyInput('email');
        }

        $request->clearLoginAttempts();

        // Start from a clean session so nothing from a previous identity on this
        // browser (another owner, a caretaker, a tenant) can leak into this one.
        // This also prevents session fixation.
        $intended = $request->session()->pull('url.intended');
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        if ($intended !== null) {
            $request->session()->put('url.intended', $intended);
        }

        /*
         * The web guard's provider can only load OWNERS. Logging a caretaker or
         * tenant in through it stores a bare numeric id, which the next request
         * resolved as the OWNER with that same id: a different landlord, with
         * the full owner navigation and that owner's data.
         *
         * Only owners go through the guard. Caretakers and tenants are resolved
         * from rf_actor_type / rf_actor_id by ResolveTenantContext.
         */
        if ($actor instanceof Owner) {
            Auth::login($actor);
        } else {
            Auth::setUser($actor);
        }
        $request->setUserResolver(static fn () => $actor);

        /*
         * Record which table the actor lives in. The session guard's provider
         * is Owner, so a Caretaker or Renter session would otherwise resolve
         * to null on the next request. AuthenticateLegacyJwt reads these to
         * rehydrate the correct model.
         */
        $request->session()->put([
            'rf_actor_type' => match (true) {
                $actor instanceof Owner => 'owner',
                $actor instanceof Caretaker => 'caretaker',
                default => 'renter',
            },
            'rf_actor_id' => (int) $actor->getAuthIdentifier(),
        ]);

        // The single tenancy axis for every role.
        TenantContext::set(TenantContext::resolveForActor($actor));

        // Remember me: a longer-lived cookie so the user is not logged out
        // when the session lapses.
        if ($request->boolean('remember')) {
            Auth::setRememberDuration(60 * 24 * 30);
            $request->session()->put('remember_token', $actor->getAuthIdentifier());
        }

        return redirect()->intended(route('dashboard'));
    }

    public function destroy(Request $request): RedirectResponse
    {
        Auth::logout();

        $request->session()->invalidate();
        $request->session()->regenerateToken();
        TenantContext::clear();

        return redirect()->route('login');
    }
}