import { Head, useForm } from '@inertiajs/react';
import Layout from '@/Components/Layout';
import Breadcrumbs from '@/Components/Breadcrumbs';
import { Calendar, Eye, PieChart, Package } from 'lucide-react';
import { useState } from 'react';

export default function CutoffCreate({ profitSharingConfig, products = [] }) {
    const { data, setData, post, processing, errors } = useForm({
        start_date: '',
        end_date: '',
        description: '',
        product_ids: [], // Array of selected product IDs
    });

    const [selectAll, setSelectAll] = useState(true); // Default: all products

    const breadcrumbItems = [
        { label: 'Cutoff', href: '/cutoff' },
        { label: 'Buat Cutoff Baru' }
    ];

    const handleSubmit = (e) => {
        e.preventDefault();
        // If select all, send empty array (backend will process all products)
        const submitData = selectAll ? { ...data, product_ids: [] } : data;
        post('/cutoff/preview', submitData);
    };

    const toggleProduct = (productId) => {
        const currentIds = data.product_ids || [];
        if (currentIds.includes(productId)) {
            setData('product_ids', currentIds.filter(id => id !== productId));
        } else {
            setData('product_ids', [...currentIds, productId]);
        }
        setSelectAll(false);
    };

    const handleSelectAll = (checked) => {
        setSelectAll(checked);
        if (checked) {
            setData('product_ids', []);
        }
    };

    return (
        <Layout>
            <Head title="Buat Cutoff Baru" />
            <div className="space-y-6">
                <Breadcrumbs items={breadcrumbItems} />
                <div className="flex items-center space-x-3">
                    <div className="p-2 bg-orange-100 rounded-lg">
                        <PieChart className="h-6 w-6 text-orange-600" />
                    </div>
                    <div>
                        <h1 className="text-3xl font-bold mb-2">Buat Cutoff Baru</h1>
                        <p className="text-gray-600">Eksekusi cutoff untuk periode tertentu dan distribusi profit sharing</p>
                    </div>
                </div>

                {/* Active Profit Sharing Config */}
                <div className="bg-gradient-to-r from-orange-50 to-orange-100 border border-orange-200 rounded-lg p-6 mb-6">
                    <div className="flex items-center space-x-2 mb-2">
                        <PieChart className="h-5 w-5 text-orange-600" />
                        <h3 className="text-lg font-semibold text-gray-900">Konfigurasi Profit Sharing Aktif</h3>
                    </div>
                    <p className="text-2xl font-bold text-orange-600 mb-2">{profitSharingConfig.name}</p>
                    <p className="text-sm text-gray-600 mb-4">{profitSharingConfig.description}</p>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="bg-white rounded-lg p-4 border border-orange-200">
                            <p className="text-sm text-gray-600 mb-1">Fee Petugas</p>
                            <p className="text-3xl font-bold text-purple-600">{profitSharingConfig.fee_percentage}%</p>
                        </div>
                        <div className="bg-white rounded-lg p-4 border border-orange-200">
                            <p className="text-sm text-gray-600 mb-1">Perusahaan (Kas)</p>
                            <p className="text-3xl font-bold text-green-600">{profitSharingConfig.company_percentage}%</p>
                        </div>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="bg-white rounded-lg border shadow-sm p-6 space-y-6">
                    <div>
                        <label className="block text-sm font-medium mb-2">Tanggal Mulai <span className="text-red-500">*</span></label>
                        <input
                            type="date"
                            value={data.start_date}
                            onChange={e => setData('start_date', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
                            required
                        />
                        {errors.start_date && <p className="text-red-600 text-sm mt-1">{errors.start_date}</p>}
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-2">Tanggal Selesai <span className="text-red-500">*</span></label>
                        <input
                            type="date"
                            value={data.end_date}
                            onChange={e => setData('end_date', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
                            required
                        />
                        {errors.end_date && <p className="text-red-600 text-sm mt-1">{errors.end_date}</p>}
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-2">Deskripsi (opsional)</label>
                        <textarea
                            value={data.description}
                            onChange={e => setData('description', e.target.value)}
                            rows={2}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
                            placeholder="Deskripsi cutoff periode"
                        />
                        {errors.description && <p className="text-red-600 text-sm mt-1">{errors.description}</p>}
                    </div>

                    {/* Product Selection */}
                    <div>
                        <div className="flex items-center justify-between mb-3">
                            <label className="block text-sm font-medium">Produk yang Diproses</label>
                            <div className="flex items-center">
                                <input
                                    type="checkbox"
                                    id="selectAll"
                                    checked={selectAll}
                                    onChange={(e) => handleSelectAll(e.target.checked)}
                                    className="h-4 w-4 text-orange-600 focus:ring-orange-500 border-gray-300 rounded"
                                />
                                <label htmlFor="selectAll" className="ml-2 text-sm text-gray-700">
                                    Semua Produk
                                </label>
                            </div>
                        </div>

                        {!selectAll && (
                            <div className="border border-gray-300 rounded-md p-3 max-h-60 overflow-y-auto space-y-2">
                                {products.length > 0 ? (
                                    products.map((product) => (
                                        <div key={product.id} className="flex items-center">
                                            <input
                                                type="checkbox"
                                                id={`product-${product.id}`}
                                                checked={data.product_ids.includes(product.id)}
                                                onChange={() => toggleProduct(product.id)}
                                                className="h-4 w-4 text-orange-600 focus:ring-orange-500 border-gray-300 rounded"
                                            />
                                            <label htmlFor={`product-${product.id}`} className="ml-3 text-sm text-gray-700 flex items-center">
                                                <Package className="h-4 w-4 mr-2 text-gray-400" />
                                                <span className="font-mono text-xs text-gray-500 mr-2">{product.product_code}</span>
                                                <span>{product.name}</span>
                                            </label>
                                        </div>
                                    ))
                                ) : (
                                    <p className="text-sm text-gray-500">Tidak ada produk tersedia</p>
                                )}
                            </div>
                        )}

                        {selectAll && (
                            <div className="bg-orange-50 border border-orange-200 rounded-md p-3 text-sm text-gray-700">
                                <p>✓ Semua produk akan diproses dalam cutoff ini ({products.length} produk)</p>
                            </div>
                        )}

                        {!selectAll && data.product_ids.length > 0 && (
                            <div className="mt-2 text-sm text-gray-600">
                                {data.product_ids.length} produk dipilih
                            </div>
                        )}
                    </div>

                    {errors.error && (
                        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
                            {errors.error}
                        </div>
                    )}
                    <button
                        type="submit"
                        disabled={processing || !data.start_date || !data.end_date}
                        className="w-full flex items-center justify-center bg-blue-600 text-white py-3 px-4 rounded-md hover:bg-blue-700 disabled:opacity-50"
                    >
                        <Eye className="h-5 w-5 mr-2" />
                        {processing ? 'Memproses...' : 'Preview Perhitungan'}
                    </button>
                </form>
            </div>
        </Layout>
    );
}
