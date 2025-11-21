import { Head, Link } from '@inertiajs/react';
import Layout from '@/Components/Layout';
import Breadcrumbs from '@/Components/Breadcrumbs';
import { Button } from '@/Components/ui/Button';
import { CheckCircle, ArrowLeft, Package, DollarSign, TrendingUp, Wallet, PiggyBank } from 'lucide-react';

export default function CutoffShow({ cutoffPeriod, profitSharingConfig }) {
    // format cutoffPeriod.start_date and cutoffPeriod.end_date to Indonesian date format
    const formattedStartDate = new Date(cutoffPeriod.start_date).toLocaleDateString('id-ID');
    const formattedEndDate = new Date(cutoffPeriod.end_date).toLocaleDateString('id-ID');

    const breadcrumbItems = [
        { label: 'Cutoff', href: '/cutoff' },
        { label: `Periode ${formattedStartDate} - ${formattedEndDate}` }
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

    // Calculate summary
    const summary = {
        total_income_amount: cutoffPeriod.calculations.reduce((sum, c) => sum + parseFloat(c.total_income_amount || 0), 0),
        total_profit: cutoffPeriod.calculations.reduce((sum, c) => sum + parseFloat(c.total_profit || 0), 0),
        total_fee_amount: cutoffPeriod.calculations.reduce((sum, c) => sum + parseFloat(c.fee_amount || 0), 0),
        total_company_amount: cutoffPeriod.calculations.reduce((sum, c) => sum + parseFloat(c.company_amount || 0), 0),
        total_capital_amount: cutoffPeriod.calculations.reduce((sum, c) => sum + parseFloat(c.capital_amount || 0), 0),
    };

    // Calculate split amounts from cutoff period
    const companyCashPercentage = cutoffPeriod.company_cash_percentage || 60;
    const managementFeePercentage = cutoffPeriod.management_fee_percentage || 20;
    const investorPercentage = cutoffPeriod.investor_percentage || 20;
    const companyCashAmount = (summary.total_company_amount * companyCashPercentage) / 100;
    const managementFeeAmount = (summary.total_company_amount * managementFeePercentage) / 100;
    const investorTotalAmount = (summary.total_company_amount * investorPercentage) / 100;

    // Get investor returns data
    const investorReturns = cutoffPeriod.investor_returns || [];
    const hasInvestors = investorReturns.length > 0;

    return (
        <Layout>
            <Head title={`Detail Cutoff ${formattedStartDate} - ${formattedEndDate}`} />
            <div className="space-y-6">
                <Breadcrumbs items={breadcrumbItems} />

                {/* Header */}
                <div className="flex items-start justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">Detail Cutoff</h1>
                        <p className="text-sm text-gray-600 mt-1">
                            Periode: {formattedStartDate} - {formattedEndDate}
                        </p>
                        {cutoffPeriod.description && (
                            <p className="text-sm text-gray-500 mt-1">{cutoffPeriod.description}</p>
                        )}
                    </div>
                </div>

                {/* Profit Sharing Config */}
                {profitSharingConfig && (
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
                )}

                {/* Summary Cards */}
                <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                    <div className="bg-white border border-gray-200 rounded-lg p-5">
                        <div className="flex items-center justify-between mb-2">
                            <p className="text-sm font-medium text-gray-600">Total Penjualan</p>
                            <DollarSign className="w-5 h-5 text-blue-500" />
                        </div>
                        <p className="text-2xl font-bold text-gray-900">{formatCurrency(summary.total_income_amount)}</p>
                        <p className="text-xs text-gray-500 mt-1">{cutoffPeriod.calculations.length} produk</p>
                    </div>

                    <div className="bg-orange-50 border border-orange-200 rounded-lg p-5">
                        <div className="flex items-center justify-between mb-2">
                            <p className="text-sm font-medium text-orange-700">Total Keuntungan</p>
                            <TrendingUp className="w-5 h-5 text-orange-600" />
                        </div>
                        <p className="text-2xl font-bold text-orange-900">{formatCurrency(summary.total_profit)}</p>
                        <p className="text-xs text-orange-600 mt-1">Fee + Kas Perusahaan</p>
                    </div>

                    <div className="bg-purple-50 border border-purple-200 rounded-lg p-5">
                        <div className="flex items-center justify-between mb-2">
                            <p className="text-sm font-medium text-purple-700">Total Fee</p>
                            <TrendingUp className="w-5 h-5 text-purple-600" />
                        </div>
                        <p className="text-2xl font-bold text-purple-900">{formatCurrency(summary.total_fee_amount)}</p>
                        <p className="text-xs text-purple-600 mt-1">{profitSharingConfig ? formatNumber(profitSharingConfig.fee_percentage, 0) : 0}% dari profit</p>
                    </div>

                    <div className="bg-green-50 border border-green-200 rounded-lg p-5">
                        <div className="flex items-center justify-between mb-2">
                            <p className="text-sm font-medium text-green-700">Kas Perusahaan</p>
                            <CheckCircle className="w-5 h-5 text-green-600" />
                        </div>
                        <p className="text-2xl font-bold text-green-900">{formatCurrency(summary.total_company_amount)}</p>
                        <p className="text-xs text-green-600 mt-1">{profitSharingConfig ? formatNumber(profitSharingConfig.company_percentage, 0) : 0}% dari profit</p>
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
                        {cutoffPeriod.calculations.map((item, index) => (
                            <div key={index} className="p-6 hover:bg-gray-50 transition-colors">
                                {/* Product Header */}
                                <div className="flex items-start justify-between mb-4">
                                    <div>
                                        <h3 className="font-semibold text-lg text-gray-900">
                                            {item.product?.product_code} - {item.product?.name}
                                        </h3>
                                        <p className="text-sm text-gray-500 mt-1">
                                            Modal: {formatCurrency(item.product?.cost_price || 0)} •
                                            Harga: {formatCurrency(item.product?.selling_price || 0)} •
                                            Profit/unit: {formatCurrency((item.product?.selling_price || 0) - (item.product?.cost_price || 0))}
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
                                        <p className="text-xs text-purple-600 mb-1">Fee ({profitSharingConfig ? profitSharingConfig.fee_percentage : 0}%)</p>
                                        <p className="text-lg font-semibold text-purple-900">{formatCurrency(item.fee_amount)}</p>
                                    </div>
                                    <div className="bg-green-50 rounded-lg p-3">
                                        <p className="text-xs text-green-600 mb-1">Kas ({profitSharingConfig ? profitSharingConfig.company_percentage : 0}%)</p>
                                        <p className="text-lg font-semibold text-green-900">{formatCurrency(item.company_amount)}</p>
                                    </div>
                                    <div className="bg-gray-50 rounded-lg p-3">
                                        <p className="text-xs text-gray-600 mb-1">Modal</p>
                                        <p className="text-lg font-semibold text-gray-900">{formatCurrency(item.capital_amount)}</p>
                                    </div>
                                </div>

                                {/* Fee Distribution */}
                                {item.fee_distributions && item.fee_distributions.length > 0 && (
                                    <div className="bg-purple-50 border border-purple-100 rounded-lg p-4">
                                        <p className="text-sm font-medium text-purple-900 mb-2">Distribusi Fee:</p>
                                        <div className="space-y-2">
                                            {item.fee_distributions.map((dist, idx) => (
                                                <div key={idx} className="flex items-center justify-between text-sm">
                                                    <span className="text-purple-700">
                                                        {dist.fee_recipient?.name || '-'} ({formatNumber(dist.percentage, 2)}%)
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
                            Total kas perusahaan sebesar <strong>{formatCurrency(summary.total_company_amount)}</strong> telah didistribusikan ke:
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {/* Kas Perusahaan */}
                        <div className="bg-white rounded-lg p-5 border-2 border-green-200">
                            <div className="flex items-center gap-2 mb-3">
                                <Wallet className="w-5 h-5 text-green-600" />
                                <h3 className="font-semibold text-green-900">Kas Perusahaan</h3>
                            </div>

                            <div className="space-y-3">
                                <div className="bg-gray-50 rounded-lg p-3">
                                    <p className="text-sm text-gray-600 mb-1">Persentase</p>
                                    <p className="text-xl font-bold text-gray-900">{companyCashPercentage}%</p>
                                </div>

                                <div className="bg-green-50 rounded-lg p-4">
                                    <p className="text-sm text-green-700 mb-1">Jumlah</p>
                                    <p className="text-2xl font-bold text-green-900">
                                        {formatCurrency(companyCashAmount)}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Fee Manajemen */}
                        <div className="bg-white rounded-lg p-5 border-2 border-blue-200">
                            <div className="flex items-center gap-2 mb-3">
                                <PiggyBank className="w-5 h-5 text-blue-600" />
                                <h3 className="font-semibold text-blue-900">Fee Manajemen</h3>
                            </div>

                            <div className="space-y-3">
                                <div className="bg-gray-50 rounded-lg p-3">
                                    <p className="text-sm text-gray-600 mb-1">Persentase</p>
                                    <p className="text-xl font-bold text-gray-900">{managementFeePercentage}%</p>
                                </div>

                                <div className="bg-blue-50 rounded-lg p-4">
                                    <p className="text-sm text-blue-700 mb-1">Jumlah</p>
                                    <p className="text-2xl font-bold text-blue-900">
                                        {formatCurrency(managementFeeAmount)}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Investor */}
                        <div className="bg-white rounded-lg p-5 border-2 border-purple-200">
                            <div className="flex items-center gap-2 mb-3">
                                <TrendingUp className="w-5 h-5 text-purple-600" />
                                <h3 className="font-semibold text-purple-900">Investor</h3>
                            </div>

                            <div className="space-y-3">
                                <div className="bg-gray-50 rounded-lg p-3">
                                    <p className="text-sm text-gray-600 mb-1">Persentase</p>
                                    <p className="text-xl font-bold text-gray-900">{investorPercentage}%</p>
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

                    <div className="mt-4 bg-teal-50 border border-teal-200 rounded-lg p-4 flex items-start gap-3">
                        <CheckCircle className="w-5 h-5 text-teal-600 mt-0.5 flex-shrink-0" />
                        <p className="text-sm text-teal-800">
                            ✓ Distribusi: Kas Perusahaan {companyCashPercentage}% + Fee Manajemen {managementFeePercentage}% + Investor {investorPercentage}% = 100%
                        </p>
                    </div>

                    {/* Investor Distribution Detail */}
                    {hasInvestors && (
                        <div className="mt-6 bg-purple-50 rounded-lg p-5 border border-purple-200">
                            <h4 className="font-semibold text-purple-900 mb-4">Detail Pembagian per Investor</h4>
                            <div className="space-y-3">
                                {investorReturns.map((investorReturn) => (
                                    <div key={investorReturn.id} className="bg-white rounded-lg p-4 flex items-center justify-between">
                                        <div className="flex-1">
                                            <p className="font-medium text-gray-900">{investorReturn.investor?.name || 'Unknown'}</p>
                                            <div className="flex items-center gap-4 mt-1">
                                                <p className="text-sm text-gray-600">
                                                    Bagi hasil: {investorReturn.return_percentage}%
                                                </p>
                                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                                    investorReturn.payment_status === 'paid'
                                                        ? 'bg-green-100 text-green-800'
                                                        : 'bg-yellow-100 text-yellow-800'
                                                }`}>
                                                    {investorReturn.payment_status === 'paid' ? 'Sudah Dibayar' : 'Belum Dibayar'}
                                                </span>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-lg font-bold text-purple-900">
                                                {formatCurrency(investorReturn.return_amount)}
                                            </p>
                                            <p className="text-xs text-purple-600">
                                                ({investorReturn.return_percentage}% dari {formatCurrency(investorTotalAmount)})
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                {/* Action Buttons */}
                <div className="bg-white border border-gray-200 rounded-lg p-6">
                    <div className="flex items-center justify-start">
                        <Link href="/cutoff">
                            <Button type="button" variant="secondary">
                                <ArrowLeft className="w-4 h-4 mr-2" />
                                Kembali ke daftar cutoff
                            </Button>
                        </Link>
                    </div>
                </div>
            </div>
        </Layout>
    );
}
