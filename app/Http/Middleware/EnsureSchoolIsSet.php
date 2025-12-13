<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;
use Illuminate\Support\Facades\Auth;
use App\Models\School;

class EnsureSchoolIsSet
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        // Skip middleware for login, register, and guest routes
        if (!$request->user() || $request->routeIs('login*') || $request->routeIs('register*')) {
            return $next($request);
        }

        // Get the currently authenticated user
        $user = Auth::user();

        // Set the school_id in the request for use in controllers
        if ($user && $user->school_id) {
            // Check if school is active
            $school = School::where('id', $user->school_id)
                           ->where('is_active', true)
                           ->first();

            if (!$school) {
                // School not found or inactive, logout user
                Auth::logout();
                $request->session()->invalidate();
                $request->session()->regenerateToken();

                return redirect('/login')
                    ->with('error', 'Sekolah Anda tidak aktif. Hubungi administrator.');
            }

            // Add school_id to request for easy access in controllers
            $request->merge(['current_school_id' => $user->school_id]);

            // Store in session for frontend access
            session(['current_school_id' => $user->school_id]);
            session(['current_school' => $school]);
        }

        return $next($request);
    }
}
