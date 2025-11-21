import { Head, useForm, router } from '@inertiajs/react';
import Layout from '@/Components/Layout';
import Breadcrumbs from '@/Components/Breadcrumbs';
import { Button } from '@/Components/ui/Button';
import { CheckCircle, AlertTriangle, ArrowLeft, Package, DollarSign, TrendingUp, Wallet, PiggyBank } from 'lucide-react';
import { useState } from 'react';

export default function CutoffPreview({ formData, profitSharingConfig, previewData, summary, activeInvestors, totalInvestorPercentage }) {
    // State untuk split percentages
    const [companyCashPercentage, setCompanyCashPercentage] = useState(
        parseInt(profitSharingConfig.company_cash_percentage) || 60
    );
    const [managementFeePercentage, setManagementFeePercentage] = useState(
        parseInt(profitSharingConfig.management_fee_percentage) || 20
    );
    const [investorPercentage, setInvestorPercentage] = useState(
        parseInt(profitSharingConfig.investor_percentage) || 20
    );

    // Initialize form data with split percentages
    const { data, setData, post, processing, errors } = useForm({
        ...formData,
        company_cash_percentage: companyCashPercentage,
        management_fee_percentage: managementFeePercentage,
        investor_percentage: investorPercentage,
    });

    // Hitung split amounts
    const companyCashAmount = (summary.total_company_amount * companyCashPercentage) / 100;
    const managementFeeAmount = (summary.total_company_amount * managementFeePercentage) / 100;
    const investorTotalAmount = (summary.total_company_amount * investorPercentage) / 100;

    // Validate percentages
    const isSplitValid = (companyCashPercentage + managementFeePercentage + investorPercentage) === 100;

    const breadcrumbItems = [
        { label: 'Cutoff', href: '/cutoff' },
        { label: 'Buat Cutoff Baru', href: '/cutoff/create' },
        { label: 'Preview Perhitungan' }
    ];

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
        }).format(amount);
    };

    const formatNumber = (number, decimals = 2) => {
        return Math.floor(number);
    };

    const handleConfirm = () => {
        // Validate before posting
        if (!isSplitValid) {
            alert('Total persentase harus 100%');
            return;
        }

        console.log('Submitting cutoff with data:', {
            ...formData,
            company_cash_percentage: companyCashPercentage,
            management_fee_percentage: managementFeePercentage,
        });

        // Post with explicit data including split percentages
        router.post('/cutoff', {
            ...formData,
            company_cash_percentage: companyCashPercentage,
            management_fee_percentage: managementFeePercentage,
            investor_percentage: investorPercentage,
        }, {
            preserveState: false,
            preserveScroll: false,
            onBefore: () => {
                console.log('Starting cutoff submission...');
            },
            onStart: () => {
                console.log('POST request started');
            },
            onProgress: (progress) => {
                console.log('Upload progress:', progress);
            },
            onSuccess: (page) => {
                console.log('Cutoff created successfully!', page);
            },
            onError: (errors) => {
                console.error('Cutoff submission errors:', errors);
                alert('Error: ' + JSON.stringify(errors));
            },
            onFinish: () => {
                console.log('Request finished');
            }
        });
    };

    const handleBack = () => {
        router.visit('/cutoff/create', {
            method: 'get',
            data: formData,
            preserveState: true,
        });
    };

    return (
        <Layout>
            <Head title="Preview Perhitungan Cutoff" />
            <div className="space-y-6">
                <Breadcrumbs items={breadcrumbItems} />

                {/* Header */}
                <div className="flex items-start justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">Preview Perhitungan Cutoff</h1>
                        <p className="text-sm text-gray-600 mt-1">
                            Periode: {new Date(formData.start_date).toLocaleDateString('id-ID')} - {new Date(formData.end_date).toLocaleDateString('id-ID')}
                        </p>
                        {formData.description && (
                            <p className="text-sm text-gray-500 mt-1">{formData.description}</p>
                        )}
                    </div>
                </div>

                {/* Alert Info */}
                <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 flex items-start gap-3">
                    <AlertTriangle className="w-5 h-5 text-amber-600 mt-0.5 flex-shrink-0" />
                    <div className="flex-1">
                        <p className="text-sm font-medium text-amber-900">Tinjau Perhitungan</p>
                        <p className="text-sm text-amber-700 mt-1">
                            Periksa detail perhitungan di bawah ini. Jika sudah sesuai, klik <strong>"Konfirmasi & Simpan"</strong> untuk menyimpan data cutoff.
                        </p>
                    </div>
                </div>

                {/* Profit Sharing Config */}
                <div className="bg-gradient-to-r from-orange-50 to-orange-100 border border-orange-200 rounded-lg p-5">
                    <div className="flex items-center gap-2 mb-3">
                        <TrendingUp className="w-5 h-5 text-orange-600" />
                        <h3 className="font-semibold text-orange-900">Konfigurasi Profit Sharing</h3>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="bg-white/60 rounded-lg p-3">
                            <p className="text-sm text-gray-600">Fee Petugas</p>
                            <p className="text-2xl font-bold text-purple-600">{formatNumber(profitSharingConfig.fee_percentage, 2)}%</p>
                        </div>
                        <div className="bg-white/60 rounded-lg p-3">
                            <p className="text-sm text-gray-600">Perusahaan (Kas)</p>
                            <p className="text-2xl font-bold text-green-600">{formatNumber(profitSharingConfig.company_percentage, 2)}%</p>
                        </div>
                    </div>
                </div>

                {/* Summary Cards */}
                <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                    <div className="bg-white border border-gray-200 rounded-lg p-5">
                        <div className="flex items-center justify-between mb-2">
                            <p className="text-sm font-medium text-gray-600">Total Penjualan</p>
                            <DollarSign className="w-5 h-5 text-blue-500" />
                        </div>
                        <p className="text-2xl font-bold text-gray-900">{formatCurrency(summary.total_income_amount)}</p>
                        <p className="text-xs text-gray-500 mt-1">{previewData.length} produk</p>
                    </div>

                    <div className="bg-orange-50 border border-orange-200 rounded-lg p-5">
                        <div className="flex items-center justify-between mb-2">
                            <p className="text-sm font-medium text-orange-700">Total Keuntungan</p>
                            <TrendingUp className="w-5 h-5 text-orange-600" />
                        </div>
                        <p className="text-2xl font-bold text-orange-900">{formatCurrency(summary.total_fee_amount + summary.total_company_amount)}</p>
                        <p className="text-xs text-orange-600 mt-1">Fee + Kas Perusahaan</p>
                    </div>

                    <div className="bg-purple-50 border border-purple-200 rounded-lg p-5">
                        <div className="flex items-center justify-between mb-2">
                            <p className="text-sm font-medium text-purple-700">Total Fee</p>
                            <TrendingUp className="w-5 h-5 text-purple-600" />
                        </div>
                        <p className="text-2xl font-bold text-purple-900">{formatCurrency(summary.total_fee_amount)}</p>
                        <p className="text-xs text-purple-600 mt-1">{formatNumber(profitSharingConfig.fee_percentage, 0)}% dari profit</p>
                    </div>

                    <div className="bg-green-50 border border-green-200 rounded-lg p-5">
                        <div className="flex items-center justify-between mb-2">
                            <p className="text-sm font-medium text-green-700">Kas Perusahaan</p>
                            <CheckCircle className="w-5 h-5 text-green-600" />
                        </div>
                        <p className="text-2xl font-bold text-green-900">{formatCurrency(summary.total_company_amount)}</p>
                        <p className="text-xs text-green-600 mt-1">{formatNumber(profitSharingConfig.company_percentage, 0)}% dari profit</p>
                    </div>

                    <div className="bg-gray-50 border border-gray-200 rounded-lg p-5">
                        <div className="flex items-center justify-between mb-2">
                            <p className="text-sm font-medium text-gray-700">Modal</p>
                            <Package className="w-5 h-5 text-gray-600" />
                        </div>
                        <p className="text-2xl font-bold text-gray-900">{formatCurrency(summary.total_capital_amount)}</p>
                        <p className="text-xs text-gray-500 mt-1">Income - Profit</p>
                    </div>
                </div>

                {/* Per Product Breakdown */}
                <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
                    <div className="bg-gray-50 border-b border-gray-200 px-6 py-4">
                        <h2 className="text-lg font-semibold text-gray-900">Perhitungan Per Produk</h2>
                    </div>
                    <div className="divide-y divide-gray-200">
                        {previewData.map((item, index) => (
                            <div key={index} className="p-6 hover:bg-gray-50 transition-colors">
                                {/* Product Header */}
                                <div className="flex items-start justify-between mb-4">
                                    <div>
                                        <h3 className="font-semibold text-lg text-gray-900">
                                            {item.product.product_code} - {item.product.name}
                                        </h3>
                                        <p className="text-sm text-gray-500 mt-1">
                                            {item.transaction_count} transaksi •
                                            Modal: {formatCurrency(item.product.cost_price)} •
                                            Harga: {formatCurrency(item.product.selling_price)} •
                                            Profit/unit: {formatCurrency(item.product.profit_per_unit)}
                                        </p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-sm text-gray-600">Total Penjualan</p>
                                        <p className="text-xl font-bold text-gray-900">{formatCurrency(item.total_income_amount)}</p>
                                    </div>
                                </div>

                                {/* Calculation Details */}
                                <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-4">
                                    <div className="bg-blue-50 rounded-lg p-3">
                                        <p className="text-xs text-blue-600 mb-1">Qty Terjual</p>
                                        <p className="text-lg font-semibold text-blue-900">{formatNumber(item.quantity_sold, 4)}</p>
                                    </div>
                                    <div className="bg-yellow-50 rounded-lg p-3">
                                        <p className="text-xs text-yellow-600 mb-1">Total Profit</p>
                                        <p className="text-lg font-semibold text-yellow-900">{formatCurrency(item.total_profit)}</p>
                                    </div>
                                    <div className="bg-purple-50 rounded-lg p-3">
                                        <p className="text-xs text-purple-600 mb-1">Fee ({profitSharingConfig.fee_percentage}%)</p>
                                        <p className="text-lg font-semibold text-purple-900">{formatCurrency(item.fee_amount)}</p>
                                    </div>
                                    <div className="bg-green-50 rounded-lg p-3">
                                        <p className="text-xs text-green-600 mb-1">Kas ({profitSharingConfig.company_percentage}%)</p>
                                        <p className="text-lg font-semibold text-green-900">{formatCurrency(item.company_amount)}</p>
                                    </div>
                                    <div className="bg-gray-50 rounded-lg p-3">
                                        <p className="text-xs text-gray-600 mb-1">Modal</p>
                                        <p className="text-lg font-semibold text-gray-900">{formatCurrency(item.capital_amount)}</p>
                                    </div>
                                </div>

                                {/* Fee Distribution */}
                                {item.fee_distributions.length > 0 && (
                                    <div className="bg-purple-50 border border-purple-100 rounded-lg p-4">
                                        <p className="text-sm font-medium text-purple-900 mb-2">Distribusi Fee:</p>
                                        <div className="space-y-2">
                                            {item.fee_distributions.map((dist, idx) => (
                                                <div key={idx} className="flex items-center justify-between text-sm">
                                                    <span className="text-purple-700">
                                                        {dist.recipient_name} ({formatNumber(dist.percentage, 2)}%)
                                                    </span>
                                                    <span className="font-semibold text-purple-900">
                                                        {formatCurrency(dist.amount)}
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </div>

                {/* Company Cash Distribution */}
                <div className="bg-gradient-to-r from-teal-50 to-teal-100 border border-teal-200 rounded-lg p-6">
                    <div className="flex items-center gap-2 mb-4">
                        <Wallet className="w-5 h-5 text-teal-600" />
                        <h2 className="text-lg font-semibold text-teal-900">Distribusi Kas Perusahaan</h2>
                    </div>

                    <div className="bg-white/70 rounded-lg p-4 mb-4">
                        <p className="text-sm text-teal-800 mb-2">
                            Total kas perusahaan sebesar <strong>{formatCurrency(summary.total_company_amount)}</strong> akan didistribusikan ke:
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {/* Kas Perusahaan Input */}
                        <div className="bg-white rounded-lg p-5 border-2 border-green-200">
                            <div className="flex items-center gap-2 mb-3">
                                <Wallet className="w-5 h-5 text-green-600" />
                                <h3 className="font-semibold text-green-900">Kas Perusahaan</h3>
                            </div>

                            <div className="space-y-3">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Persentase (%)
                                    </label>
                                    <input
                                        type="number"
                                        min="0"
                                        max="100"
                                        step="0.01"
                                        value={companyCashPercentage}
                                        onChange={(e) => {
                                            const value = parseFloat(e.target.value) || 0;
                                            setCompanyCashPercentage(value);
                                            setData('company_cash_percentage', value);
                                        }}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                                    />
                                </div>

                                <div className="bg-green-50 rounded-lg p-4">
                                    <p className="text-sm text-green-700 mb-1">Jumlah</p>
                                    <p className="text-2xl font-bold text-green-900">
                                        {formatCurrency(companyCashAmount)}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Fee Manajemen Input */}
                        <div className="bg-white rounded-lg p-5 border-2 border-blue-200">
                            <div className="flex items-center gap-2 mb-3">
                                <PiggyBank className="w-5 h-5 text-blue-600" />
                                <h3 className="font-semibold text-blue-900">Fee Manajemen</h3>
                            </div>

                            <div className="space-y-3">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Persentase (%)
                                    </label>
                                    <input
                                        type="number"
                                        min="0"
                                        max="100"
                                        step="0.01"
                                        value={managementFeePercentage}
                                        onChange={(e) => {
                                            const value = parseFloat(e.target.value) || 0;
                                            setManagementFeePercentage(value);
                                            setData('management_fee_percentage', value);
                                        }}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                    />
                                </div>

                                <div className="bg-blue-50 rounded-lg p-4">
                                    <p className="text-sm text-blue-700 mb-1">Jumlah</p>
                                    <p className="text-2xl font-bold text-blue-900">
                                        {formatCurrency(managementFeeAmount)}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Investor Input */}
                        <div className="bg-white rounded-lg p-5 border-2 border-purple-200">
                            <div className="flex items-center gap-2 mb-3">
                                <TrendingUp className="w-5 h-5 text-purple-600" />
                                <h3 className="font-semibold text-purple-900">Investor</h3>
                            </div>

                            <div className="space-y-3">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Persentase (%)
                                    </label>
                                    <input
                                        type="number"
                                        min="0"
                                        max="100"
                                        step="0.01"
                                        value={investorPercentage}
                                        onChange={(e) => {
                                            const value = parseFloat(e.target.value) || 0;
                                            setInvestorPercentage(value);
                                            setData('investor_percentage', value);
                                        }}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                                    />
                                </div>

                                <div className="bg-purple-50 rounded-lg p-4">
                                    <p className="text-sm text-purple-700 mb-1">Jumlah</p>
                                    <p className="text-2xl font-bold text-purple-900">
                                        {formatCurrency(investorTotalAmount)}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Validation Alert */}
                    {!isSplitValid && (
                        <div className="mt-4 bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
                            <AlertTriangle className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" />
                            <div>
                                <p className="text-sm font-medium text-red-900">Total persentase harus 100%</p>
                                <p className="text-sm text-red-700 mt-1">
                                    Saat ini: {companyCashPercentage + managementFeePercentage + investorPercentage}%
                                </p>
                            </div>
                        </div>
                    )}

                    {isSplitValid && (
                        <div className="mt-4 bg-teal-50 border border-teal-200 rounded-lg p-4 flex items-start gap-3">
                            <CheckCircle className="w-5 h-5 text-teal-600 mt-0.5 flex-shrink-0" />
                            <p className="text-sm text-teal-800">
                                ✓ Distribusi valid: Kas {companyCashPercentage}% + Fee Manajemen {managementFeePercentage}% + Investor {investorPercentage}% = 100%
                            </p>
                        </div>
                    )}

                    {/* Investor Distribution Detail */}
                    {investorPercentage > 0 && activeInvestors && activeInvestors.length > 0 && (
                        <div className="mt-6 bg-purple-50 rounded-lg p-5 border border-purple-200">
                            <h4 className="font-semibold text-purple-900 mb-4">Detail Pembagian per Investor</h4>

                            {totalInvestorPercentage !== 100 && (
                                <div className="mb-4 bg-yellow-50 border border-yellow-200 rounded-lg p-3 flex items-start gap-2">
                                    <AlertTriangle className="w-4 h-4 text-yellow-600 mt-0.5 flex-shrink-0" />
                                    <p className="text-sm text-yellow-800">
                                        <strong>Peringatan:</strong> Total persentase bagi hasil investor saat ini {totalInvestorPercentage.toFixed(2)}%.
                                        Harus 100% untuk distribusi yang valid. Silakan sesuaikan di menu Investor.
                                    </p>
                                </div>
                            )}

                            <div className="space-y-3">
                                {activeInvestors.map((investor) => {
                                    const investorAmount = (investorTotalAmount * investor.profit_share_percentage) / 100;
                                    return (
                                        <div key={investor.id} className="bg-white rounded-lg p-4 flex items-center justify-between">
                                            <div className="flex-1">
                                                <p className="font-medium text-gray-900">{investor.name}</p>
                                                <p className="text-sm text-gray-600">
                                                    Bagi hasil: {investor.profit_share_percentage}%
                                                </p>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-lg font-bold text-purple-900">
                                                    {formatCurrency(investorAmount)}
                                                </p>
                                                <p className="text-xs text-purple-600">
                                                    ({investor.profit_share_percentage}% dari {formatCurrency(investorTotalAmount)})
                                                </p>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>

                            {totalInvestorPercentage === 100 && (
                                <div className="mt-4 bg-green-50 border border-green-200 rounded-lg p-3 flex items-start gap-2">
                                    <CheckCircle className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                                    <p className="text-sm text-green-800">
                                        Total persentase bagi hasil investor sudah 100%. Distribusi siap dilakukan.
                                    </p>
                                </div>
                            )}
                        </div>
                    )}

                    {investorPercentage > 0 && (!activeInvestors || activeInvestors.length === 0) && (
                        <div className="mt-6 bg-yellow-50 border border-yellow-200 rounded-lg p-4 flex items-start gap-3">
                            <AlertTriangle className="w-5 h-5 text-yellow-600 mt-0.5 flex-shrink-0" />
                            <div>
                                <p className="text-sm font-medium text-yellow-900">Tidak ada investor aktif</p>
                                <p className="text-sm text-yellow-700 mt-1">
                                    Anda mengalokasikan {investorPercentage}% untuk investor, tetapi tidak ada investor aktif.
                                    Silakan tambahkan investor terlebih dahulu atau ubah persentase investor menjadi 0%.
                                </p>
                            </div>
                        </div>
                    )}
                </div>

                {/* Action Buttons */}
                <div className="bg-white border border-gray-200 rounded-lg p-6">
                    <div className="flex items-center justify-between">
                        <Button
                            type="button"
                            variant="secondary"
                            onClick={handleBack}
                            disabled={processing}
                        >
                            <ArrowLeft className="w-4 h-4 mr-2" />
                            Kembali & Edit
                        </Button>

                        <Button
                            type="button"
                            variant="primary"
                            onClick={handleConfirm}
                            disabled={processing || !isSplitValid}
                        >
                            <CheckCircle className="w-4 h-4 mr-2" />
                            {processing ? 'Menyimpan...' : 'Konfirmasi & Simpan'}
                        </Button>
                    </div>

                    {!isSplitValid && (
                        <div className="mt-4 p-4 bg-amber-50 border border-amber-200 rounded-lg">
                            <p className="text-sm text-amber-800">
                                ⚠️ Pastikan total persentase distribusi kas perusahaan = 100% sebelum menyimpan
                            </p>
                        </div>
                    )}

                    {errors && Object.keys(errors).length > 0 && (
                        <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
                            <p className="text-sm text-red-800 font-medium">Terjadi kesalahan:</p>
                            <ul className="mt-2 text-sm text-red-700 list-disc list-inside">
                                {Object.values(errors).map((error, idx) => (
                                    <li key={idx}>{error}</li>
                                ))}
                            </ul>
                        </div>
                    )}
                </div>
            </div>
        </Layout>
    );
}
