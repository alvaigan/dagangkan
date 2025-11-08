<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Inertia\Inertia;

class SettingsController extends Controller
{
    /**
     * Display the main settings page with submenus.
     */
    public function index()
    {
        return Inertia::render('Settings/Index');
    }
}
