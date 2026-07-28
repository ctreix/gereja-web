<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class UserController extends Controller
{
    /**
     * Return the currently authenticated user.
     */
    public function currentUser(Request $request): JsonResponse
    {
        return response()->json($request->user());
    }

    /**
     * Return a list of all users (admin only).
     */
    public function index(): JsonResponse
    {
        return response()->json(
            User::select('id', 'name', 'email', 'role')->get()
        );
    }
}
