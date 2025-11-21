<?php

namespace App\Http\Controllers;

use App\Models\ProfitSharingConfig;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Inertia\Inertia;

class ProfitSharingConfigController extends Controller
{
    public function index()
    {
        $configs = ProfitSharingConfig::orderBy('is_active', 'desc')
            ->orderBy('created_at', 'desc')
            ->get();

        return Inertia::render('Settings/ProfitSharing', [
            'configs' => $configs,
        ]);
    }

    public function store(Request $request)
    {
        Log::info('ProfitSharing Store Request:', $request->all());

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string', 'max:1000'],
            'fee_percentage' => ['required', 'numeric', 'min:0', 'max:100'],
            'company_percentage' => ['required', 'numeric', 'min:0', 'max:100'],
            'company_cash_percentage' => ['required', 'numeric', 'min:0', 'max:100'],
            'management_fee_percentage' => ['required', 'numeric', 'min:0', 'max:100'],
            'investor_percentage' => ['required', 'numeric', 'min:0', 'max:100'],
            'is_active' => ['boolean'],
        ]);

        // Validate total = 100%
        if (($validated['fee_percentage'] + $validated['company_percentage']) != 100) {
            return back()->withErrors(['fee_percentage' => 'Total persentase fee & perusahaan harus 100%']);
        }

        // Validate company split = 100% (3-way: cash + management + investor)
        $companySplitTotal = $validated['company_cash_percentage'] + $validated['management_fee_percentage'] + $validated['investor_percentage'];
        if ($companySplitTotal != 100) {
            Log::warning('Company split validation failed', [
                'company_cash_percentage' => $validated['company_cash_percentage'],
                'management_fee_percentage' => $validated['management_fee_percentage'],
                'investor_percentage' => $validated['investor_percentage'],
                'total' => $companySplitTotal
            ]);
            return back()->withErrors(['company_cash_percentage' => 'Total persentase distribusi kas perusahaan (Kas + Fee Manajemen + Investor) harus 100%']);
        }

        // If setting as active, deactivate others
        if ($request->is_active) {
            ProfitSharingConfig::where('is_active', true)->update(['is_active' => false]);
        }

        ProfitSharingConfig::create($validated);

        return redirect()->back()->with('success', 'Konfigurasi profit sharing berhasil ditambahkan.');
    }

    public function update(Request $request, ProfitSharingConfig $profitSharingConfig)
    {
        Log::info('ProfitSharing Update Request:', [
            'id' => $profitSharingConfig->id,
            'request_data' => $request->all()
        ]);

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string', 'max:1000'],
            'fee_percentage' => ['required', 'numeric', 'min:0', 'max:100'],
            'company_percentage' => ['required', 'numeric', 'min:0', 'max:100'],
            'company_cash_percentage' => ['required', 'numeric', 'min:0', 'max:100'],
            'management_fee_percentage' => ['required', 'numeric', 'min:0', 'max:100'],
            'investor_percentage' => ['required', 'numeric', 'min:0', 'max:100'],
            'is_active' => ['boolean'],
        ]);

        // Validate total = 100%
        if (($validated['fee_percentage'] + $validated['company_percentage']) != 100) {
            return back()->withErrors(['fee_percentage' => 'Total persentase fee & perusahaan harus 100%']);
        }

        // Validate company split = 100% (3-way: cash + management + investor)
        $companySplitTotal = $validated['company_cash_percentage'] + $validated['management_fee_percentage'] + $validated['investor_percentage'];
        if ($companySplitTotal != 100) {
            Log::warning('Company split validation failed on update', [
                'company_cash_percentage' => $validated['company_cash_percentage'],
                'management_fee_percentage' => $validated['management_fee_percentage'],
                'investor_percentage' => $validated['investor_percentage'],
                'total' => $companySplitTotal
            ]);
            return back()->withErrors(['company_cash_percentage' => 'Total persentase distribusi kas perusahaan (Kas + Fee Manajemen + Investor) harus 100%']);
        }

        // If setting as active, deactivate others
        if ($request->is_active) {
            ProfitSharingConfig::where('id', '!=', $profitSharingConfig->id)
                ->where('is_active', true)
                ->update(['is_active' => false]);
        }

        $profitSharingConfig->update($validated);

        Log::info('ProfitSharing Updated Successfully', [
            'id' => $profitSharingConfig->id,
            'updated_data' => $validated
        ]);

        return redirect()->back()->with('success', 'Konfigurasi profit sharing berhasil diperbarui.');
    }

    public function destroy(ProfitSharingConfig $profitSharingConfig)
    {
        if ($profitSharingConfig->is_active) {
            return back()->withErrors(['error' => 'Tidak dapat menghapus konfigurasi yang sedang aktif.']);
        }

        $profitSharingConfig->delete();

        return redirect()->back()->with('success', 'Konfigurasi profit sharing berhasil dihapus.');
    }
}
