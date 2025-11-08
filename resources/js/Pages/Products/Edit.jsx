import { Head, Link, useForm } from '@inertiajs/react';
import Layout from '@/Components/Layout';
import Breadcrumbs from '@/Components/Breadcrumbs';
import { Package, Save, X, Plus, Trash2 } from 'lucide-react';
import { useState, useEffect, useMemo } from 'react';

export default function ProductsEdit({ product, feeRecipients = [], currentAllocations = [] }) {
    const { data, setData, put, processing, errors } = useForm({
        name: product.name || '',
        description: product.description || '',
        unit: product.unit || '',
        cost_price: product.cost_price || '',
        selling_price: product.selling_price || '',
        allocations: currentAllocations.map(a => ({
            fee_recipient_id: String(a.fee_recipient_id),
            percentage: String(a.percentage),
        })),
    });

    const [calculatedProfit, setCalculatedProfit] = useState(0);

    useEffect(() => {
        const cost = parseFloat(data.cost_price) || 0;
        const selling = parseFloat(data.selling_price) || 0;
        setCalculatedProfit(selling - cost);
    }, [data.cost_price, data.selling_price]);

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0,
        }).format(amount || 0);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        put(`/settings/products/${product.id}`);
    };

    // Fee allocation helpers
    const addAllocation = () => {
        setData('allocations', [
            ...data.allocations,
            { fee_recipient_id: '', percentage: '' },
        ]);
    };

    const removeAllocation = (index) => {
        const next = [...(data.allocations || [])];
        next.splice(index, 1);
        setData('allocations', next);
    };

    const updateAllocation = (index, key, value) => {
        const next = [...(data.allocations || [])];
        next[index] = {
            ...next[index],
            [key]: key === 'percentage' ? value.replace(',', '.') : value,
        };
        setData('allocations', next);
    };

    const totalPercentage = useMemo(() => {
        return (data.allocations || []).reduce((sum, row) => {
            const n = parseFloat(row.percentage);
            return sum + (isNaN(n) ? 0 : n);
        }, 0);
    }, [data.allocations]);

    const selectedRecipientIds = useMemo(() => new Set((data.allocations || [])
        .map(a => a.fee_recipient_id).filter(Boolean)), [data.allocations]);

    const breadcrumbItems = [
        { label: 'Pengaturan', href: '/settings' },
        { label: 'Produk', href: '/settings/products' },
        { label: 'Edit Produk' }
    ];

    return (
        <Layout>
            <Head title="Edit Produk" />

            <div className="space-y-6">
                <Breadcrumbs items={breadcrumbItems} />

                <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                        <div className="p-2 bg-green-100 rounded-lg">
                            <Package className="h-6 w-6 text-green-600" />
                        </div>
                        <div>
                            <h1 className="text-3xl font-bold mb-2">Edit Produk</h1>
                            <p className="text-gray-600">Perbarui informasi produk</p>
                        </div>
                    </div>
                    <div className="text-right">
                        <p className="text-sm text-gray-500">Kode Produk</p>
                        <p className="text-lg font-mono font-semibold text-gray-900">{product.product_code}</p>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="bg-white rounded-lg border shadow-sm">
                    <div className="p-6 space-y-6">
                        {/* Informasi Dasar */}
                        <div>
                            <h3 className="text-lg font-semibold mb-4">Informasi Dasar</h3>
                            <div className="grid gap-4 md:grid-cols-2">
                                <div>
                                    <label className="block text-sm font-medium mb-2">
                                        Nama Produk <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        value={data.name}
                                        onChange={(e) => setData('name', e.target.value)}
                                        placeholder="Contoh: Kopi Arabika Premium"
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                                    />
                                    {errors.name && <p className="text-red-600 text-sm mt-1">{errors.name}</p>}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium mb-2">
                                        Satuan Jual
                                    </label>
                                    <input
                                        type="text"
                                        value={data.unit}
                                        onChange={(e) => setData('unit', e.target.value)}
                                        placeholder="Contoh: Kg, Pcs, Box, dll"
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                                    />
                                    {errors.unit && <p className="text-red-600 text-sm mt-1">{errors.unit}</p>}
                                </div>

                                <div className="md:col-span-2">
                                    <label className="block text-sm font-medium mb-2">
                                        Deskripsi
                                    </label>
                                    <textarea
                                        value={data.description}
                                        onChange={(e) => setData('description', e.target.value)}
                                        placeholder="Deskripsi produk (opsional)"
                                        rows={3}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                                    />
                                    {errors.description && <p className="text-red-600 text-sm mt-1">{errors.description}</p>}
                                </div>
                            </div>
                        </div>

                        {/* Harga */}
                        <div>
                            <h3 className="text-lg font-semibold mb-4">Informasi Harga</h3>
                            <div className="grid gap-4 md:grid-cols-3">
                                <div>
                                    <label className="block text-sm font-medium mb-2">
                                        Harga Modal <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        value={data.cost_price}
                                        onChange={(e) => setData('cost_price', e.target.value)}
                                        placeholder="0"
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                                    />
                                    {errors.cost_price && <p className="text-red-600 text-sm mt-1">{errors.cost_price}</p>}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium mb-2">
                                        Harga Jual <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        value={data.selling_price}
                                        onChange={(e) => setData('selling_price', e.target.value)}
                                        placeholder="0"
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                                    />
                                    {errors.selling_price && <p className="text-red-600 text-sm mt-1">{errors.selling_price}</p>}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium mb-2">
                                        Keuntungan per Unit
                                    </label>
                                    <div className={`w-full px-3 py-2 border rounded-md bg-gray-50 ${
                                        calculatedProfit >= 0 ? 'text-green-600 border-green-300' : 'text-red-600 border-red-300'
                                    }`}>
                                        <span className="font-semibold">{formatCurrency(calculatedProfit)}</span>
                                    </div>
                                    <p className="text-xs text-gray-500 mt-1">Otomatis dihitung dari harga jual - harga modal</p>
                                </div>
                            </div>
                        </div>

                        {/* Alokasi Fee per Produk */}
                        <div>
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="text-lg font-semibold">Alokasi Fee per Produk</h3>
                                <button
                                    type="button"
                                    onClick={addAllocation}
                                    className="inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors border border-gray-300 bg-white hover:bg-gray-50 h-9 px-3"
                                >
                                    <Plus className="h-4 w-4 mr-1" /> Tambah Penerima
                                </button>
                            </div>

                            <div className="space-y-3">
                                {(data.allocations || []).length === 0 && (
                                    <div className="text-sm text-gray-500 border border-dashed rounded p-4">
                                        Belum ada alokasi fee. Tambahkan penerima untuk mengatur distribusi fee petugas untuk produk ini.
                                    </div>
                                )}

                                {(data.allocations || []).map((row, idx) => (
                                    <div key={idx} className="grid md:grid-cols-12 gap-3 items-end">
                                        <div className="md:col-span-7">
                                            <label className="block text-sm font-medium mb-2">Penerima Fee</label>
                                            <select
                                                value={row.fee_recipient_id}
                                                onChange={(e) => updateAllocation(idx, 'fee_recipient_id', e.target.value)}
                                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                            >
                                                <option value="">Pilih penerima...</option>
                                                {feeRecipients.map(fr => (
                                                    <option
                                                        key={fr.id}
                                                        value={fr.id}
                                                        disabled={row.fee_recipient_id !== String(fr.id) && selectedRecipientIds.has(String(fr.id))}
                                                    >
                                                        {fr.name}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                        <div className="md:col-span-4">
                                            <label className="block text-sm font-medium mb-2">Persentase (%)</label>
                                            <input
                                                type="number"
                                                step="0.01"
                                                min="0"
                                                max="100"
                                                value={row.percentage}
                                                onChange={(e) => updateAllocation(idx, 'percentage', e.target.value)}
                                                placeholder="0"
                                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                            />
                                        </div>
                                        <div className="md:col-span-1 flex justify-end">
                                            <button
                                                type="button"
                                                onClick={() => removeAllocation(idx)}
                                                className="inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors border border-red-300 bg-white hover:bg-red-50 text-red-600 h-9 w-9"
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="mt-3 flex items-center justify-between">
                                <p className="text-sm text-gray-600">
                                    Total Alokasi: <span className={`font-semibold ${totalPercentage > 100 ? 'text-red-600' : 'text-green-600'}`}>{totalPercentage.toFixed(2)}%</span>
                                </p>
                                {errors.allocations && (
                                    <p className="text-sm text-red-600">{errors.allocations}</p>
                                )}
                            </div>
                            <p className="text-xs text-gray-500 mt-1">Total tidak boleh melebihi 100%. Anda dapat membiarkan kurang dari 100% jika sebagian fee tidak dialokasikan.</p>
                        </div>
                    </div>

                    {/* Footer Buttons */}
                    <div className="px-6 py-4 bg-gray-50 border-t flex justify-end space-x-3">
                        <Link
                            href="/settings/products"
                            className="inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors border border-gray-300 bg-white hover:bg-gray-50 hover:text-gray-900 h-10 px-4 py-2"
                        >
                            <X className="h-4 w-4 mr-2" />
                            Batal
                        </Link>
                        <button
                            type="submit"
                            disabled={processing || totalPercentage > 100.0001}
                            className="inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors bg-green-600 text-white hover:bg-green-700 h-10 px-4 py-2 disabled:opacity-50"
                        >
                            <Save className="h-4 w-4 mr-2" />
                            {processing ? 'Menyimpan...' : 'Perbarui Produk'}
                        </button>
                    </div>
                </form>
            </div>
        </Layout>
    );
}
