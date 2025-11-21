<?php

namespace App\Http\Controllers;

use App\Models\InvestorReturn;
use Illuminate\Http\Request;

class InvestorReturnController extends Controller
{
    /**
     * Mark investor return as paid
     */
    public function markPaid(InvestorReturn $return)
    {
        if ($return->payment_status === 'paid') {
            return back()->withErrors([
                'payment' => 'Return ini sudah ditandai sebagai dibayar.'
            ]);
        }

        $return->markAsPaid();

        return back()->with('success', 'Return berhasil ditandai sebagai dibayar.');
    }

    /**
     * Update notes for investor return
     */
    public function updateNotes(Request $request, InvestorReturn $return)
    {
        $validated = $request->validate([
            'notes' => ['nullable', 'string', 'max:1000'],
        ]);

        $return->update($validated);

        return back()->with('success', 'Catatan berhasil diperbarui.');
    }
}
