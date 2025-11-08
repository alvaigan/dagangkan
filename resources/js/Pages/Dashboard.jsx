import { Head, Link, router } from '@inertiajs/react';
import Layout from '../Components/Layout';
import { DollarSign, TrendingUp, ShoppingCart, Plus, Calendar, Package, Receipt } from 'lucide-react';

export default function Dashboard({
    cutoff_periods = [],
    selected_cutoff,
    is_current_data = true,
    period_info = {},
    products_data = [],
    transactions = [],
    summary = {},
    cash = {}
}) {
    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0,
        }).format(amount || 0);
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'short',
            year: 'numeric'
        });
    };

    const handleFilterChange = (e) => {
        const value = e.target.value;
        if (value === 'current' || !value) {
            router.get('/');
        } else {
            router.get('/', { cutoff_period_id: value });
        }
    };

    return (
        <Layout>
            <Head title="Dashboard" />

            <div className="space-y-6">
                {/* Header with Filter */}
                <div className="flex justify-between items-start">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
                        <p className="text-gray-600 mt-1">{period_info?.label}</p>
                    </div>

                    <div className="flex items-center gap-3">
                        {/* Cutoff Period Filter */}
                        <div className="relative">
                            <select
                                value={selected_cutoff || 'current'}
                                onChange={handleFilterChange}
                                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white appearance-none cursor-pointer"
                            >
                                <option value="current">Data Terkini (Belum Di-Cutoff)</option>
                                {cutoff_periods.map((period) => (
                                    <option key={period.id} value={period.id}>
                                        {period.label}
                                    </option>
                                ))}
                            </select>
                            <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400 pointer-events-none" />
                        </div>

                        {/* Create Cutoff Button - only show for current data */}
                        {is_current_data && (
                            <Link
                                href="/cutoff/create"
                                className="inline-flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                            >
                                <Plus className="h-5 w-5" />
                                Buat Cutoff Baru
                            </Link>
                        )}
                    </div>
                </div>

                {/* Summary Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="bg-white rounded-lg border border-gray-200 p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-600">Total Penjualan</p>
                                <p className="text-2xl font-bold text-gray-900 mt-1">
                                    {formatCurrency(summary.total_income)}
                                </p>
                            </div>
                            <div className="bg-green-100 p-3 rounded-lg">
                                <TrendingUp className="h-6 w-6 text-green-600" />
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-lg border border-gray-200 p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-600">Total Belanja</p>
                                <p className="text-2xl font-bold text-gray-900 mt-1">
                                    {formatCurrency(summary.total_expense)}
                                </p>
                            </div>
                            <div className="bg-red-100 p-3 rounded-lg">
                                <ShoppingCart className="h-6 w-6 text-red-600" />
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-lg border border-gray-200 p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-600">Total Keuntungan</p>
                                <p className="text-2xl font-bold text-gray-900 mt-1">
                                    {formatCurrency(summary.total_profit)}
                                </p>
                            </div>
                            <div className="bg-blue-100 p-3 rounded-lg">
                                <DollarSign className="h-6 w-6 text-blue-600" />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Cash Balance Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg border border-purple-200 p-6">
                        <div className="flex items-center justify-between mb-4">
                            <div className="flex-1">
                                <p className="text-sm text-purple-700 font-medium">Saldo Kas Saat Ini</p>
                                <p className="text-3xl font-bold text-purple-900 mt-2">
                                    {formatCurrency(cash.current_balance || 0)}
                                </p>
                                <p className="text-xs text-purple-600 mt-1">Tidak terpengaruh oleh filter periode</p>
                            </div>
                            <div className="bg-purple-200 p-3 rounded-lg">
                                <DollarSign className="h-7 w-7 text-purple-700" />
                            </div>
                        </div>

                        {/* Breakdown Section */}
                        {cash.breakdown && (
                            <div className="mt-4 pt-4 border-t border-purple-200 space-y-2">
                                <div className="flex items-center justify-between text-sm">
                                    <span className="text-purple-700 font-medium">💰 Kas Perusahaan:</span>
                                    <span className="font-semibold text-purple-900">
                                        {formatCurrency(cash.breakdown.company_cash || 0)}
                                    </span>
                                </div>
                                <div className="flex items-center justify-between text-sm">
                                    <span className="text-purple-700 font-medium">📦 Modal Tersedia:</span>
                                    <span className="font-semibold text-purple-900">
                                        {formatCurrency(cash.breakdown.available_modal || 0)}
                                    </span>
                                </div>
                                <div className="h-px bg-purple-200 my-2"></div>
                            </div>
                        )}
                    </div>

                    {is_current_data && (
                        <div className="bg-gradient-to-br from-emerald-50 to-emerald-100 rounded-lg border border-emerald-200 p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-emerald-700 font-medium">Estimasi Kas Setelah Cutoff</p>
                                    <p className="text-3xl font-bold text-emerald-900 mt-2">
                                        {formatCurrency(cash.estimated_after_cutoff || 0)}
                                    </p>
                                    <p className="text-xs text-emerald-600 mt-1">
                                        +{formatCurrency((cash.estimated_after_cutoff || 0) - (cash.current_balance || 0))} dari keuntungan
                                    </p>
                                </div>
                                <div className="bg-emerald-200 p-3 rounded-lg">
                                    <TrendingUp className="h-7 w-7 text-emerald-700" />
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Products Data Table */}
                <div className="bg-white rounded-lg border border-gray-200">
                    <div className="p-6 border-b border-gray-200">
                        <div className="flex items-center gap-2">
                            <Package className="h-5 w-5 text-gray-600" />
                            <h2 className="text-lg font-semibold text-gray-900">Data Per Produk</h2>
                        </div>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Kode
                                    </th>
                                    <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Nama Produk
                                    </th>
                                    <th className="text-right px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Harga Modal
                                    </th>
                                    <th className="text-right px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Harga Jual
                                    </th>
                                    <th className="text-right px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Qty Terjual
                                    </th>
                                    <th className="text-right px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Penjualan
                                    </th>
                                    <th className="text-right px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Belanja
                                    </th>
                                    <th className="text-right px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Keuntungan
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                                {products_data.length === 0 ? (
                                    <tr>
                                        <td colSpan="8" className="px-6 py-8 text-center text-gray-500">
                                            Tidak ada data untuk periode ini
                                        </td>
                                    </tr>
                                ) : (
                                    products_data.map((product) => (
                                        <tr key={product.id} className="hover:bg-gray-50">
                                            <td className="px-6 py-4 text-sm text-gray-900 font-medium">
                                                {product.code}
                                            </td>
                                            <td className="px-6 py-4 text-sm text-gray-900">
                                                {product.name}
                                            </td>
                                            <td className="px-6 py-4 text-sm text-gray-600 text-right">
                                                {formatCurrency(product.capital_price || 0)}
                                            </td>
                                            <td className="px-6 py-4 text-sm text-gray-600 text-right">
                                                {formatCurrency(product.selling_price || 0)}
                                            </td>
                                            <td className="px-6 py-4 text-sm text-gray-900 text-right font-medium">
                                                {product.quantity_sold.toFixed(0)}
                                            </td>
                                            <td className="px-6 py-4 text-sm text-gray-900 text-right">
                                                {formatCurrency(product.income)}
                                            </td>
                                            <td className="px-6 py-4 text-sm text-gray-900 text-right">
                                                {formatCurrency(product.expense)}
                                            </td>
                                            <td className="px-6 py-4 text-sm font-medium text-right">
                                                <span className="text-green-600">
                                                    {formatCurrency(product.profit)}
                                                </span>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Recent Transactions */}
                <div className="bg-white rounded-lg border border-gray-200">
                    <div className="p-6 border-b border-gray-200">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <Receipt className="h-5 w-5 text-gray-600" />
                                <h2 className="text-lg font-semibold text-gray-900">Transaksi Terbaru</h2>
                            </div>
                            <Link
                                href="/transactions"
                                className="text-sm text-blue-600 hover:text-blue-700 font-medium"
                            >
                                Lihat Semua →
                            </Link>
                        </div>
                    </div>
                    <div className="divide-y divide-gray-200">
                        {transactions.length === 0 ? (
                            <div className="px-6 py-8 text-center text-gray-500">
                                Tidak ada transaksi untuk periode ini
                            </div>
                        ) : (
                            transactions.map((transaction) => (
                                <div key={transaction.id} className="px-6 py-4 hover:bg-gray-50">
                                    <div className="flex items-center justify-between">
                                        <div className="flex-1">
                                            <div className="flex items-center gap-3">
                                                <div className={`p-2 rounded-lg ${
                                                    transaction.type === 'income'
                                                        ? 'bg-green-100'
                                                        : 'bg-red-100'
                                                }`}>
                                                    {transaction.type === 'income' ? (
                                                        <TrendingUp className="h-4 w-4 text-green-600" />
                                                    ) : (
                                                        <ShoppingCart className="h-4 w-4 text-red-600" />
                                                    )}
                                                </div>
                                                <div>
                                                    <p className="text-sm font-medium text-gray-900">
                                                        {transaction.product?.name || transaction.category?.name || 'N/A'}
                                                    </p>
                                                    <p className="text-xs text-gray-500">
                                                        {formatDate(transaction.transaction_date)}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <p className={`text-sm font-medium ${
                                                transaction.type === 'income'
                                                    ? 'text-green-600'
                                                    : 'text-red-600'
                                            }`}>
                                                {transaction.type === 'income' ? '+' : '-'}
                                                {formatCurrency(transaction.amount)}
                                            </p>
                                            {transaction.description && (
                                                <p className="text-xs text-gray-500 mt-1">
                                                    {transaction.description}
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </Layout>
    );
}
