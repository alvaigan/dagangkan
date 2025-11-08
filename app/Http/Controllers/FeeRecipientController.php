<?php

namespace App\Http\Controllers;

use App\Models\FeeRecipient;
use Illuminate\Http\Request;
use Inertia\Inertia;

class FeeRecipientController extends Controller
{
    public function index()
    {
        $recipients = FeeRecipient::orderBy('created_at', 'desc')->get();

        return Inertia::render('Settings/FeeRecipients', [
            'recipients' => $recipients,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string', 'max:1000'],
            'is_active' => ['boolean'],
        ]);

        FeeRecipient::create($validated);

        return redirect()->back()->with('success', 'Penerima fee berhasil ditambahkan.');
    }

    public function update(Request $request, FeeRecipient $feeRecipient)
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string', 'max:1000'],
            'is_active' => ['boolean'],
        ]);

        $feeRecipient->update($validated);

        return redirect()->back()->with('success', 'Penerima fee berhasil diperbarui.');
    }

    public function destroy(FeeRecipient $feeRecipient)
    {
        $feeRecipient->delete();

        return redirect()->back()->with('success', 'Penerima fee berhasil dihapus.');
    }
}
