import { Head, useForm, router } from '@inertiajs/react';
import Layout from '@/Components/Layout';
import Breadcrumbs from '@/Components/Breadcrumbs';
import { PieChart, Plus, Edit2, Trash2, X, CheckCircle } from 'lucide-react';
import { useState } from 'react';

export default function ProfitSharing({ configs }) {
    const [showModal, setShowModal] = useState(false);
    const [editingConfig, setEditingConfig] = useState(null);

    const { data, setData, post, put, processing, errors, reset } = useForm({
        name: '',
        description: '',
        fee_percentage: '',
        company_percentage: '',
        company_cash_percentage: '',
        management_fee_percentage: '',
        investor_percentage: '',
        is_active: false,
    });

    const breadcrumbItems = [
        { label: 'Pengaturan', href: '/settings' },
        { label: 'Profit Sharing' }
    ];

    const openModal = (config = null) => {
        if (config) {
            setEditingConfig(config);
            setData({
                name: config.name,
                description: config.description || '',
                fee_percentage: config.fee_percentage,
                company_percentage: config.company_percentage,
                company_cash_percentage: config.company_cash_percentage || 60,
                management_fee_percentage: config.management_fee_percentage || 20,
                investor_percentage: config.investor_percentage || 20,
                is_active: config.is_active,
            });
        } else {
            setEditingConfig(null);
            reset();
            setData({
                ...data,
                company_cash_percentage: 60,
                management_fee_percentage: 20,
                investor_percentage: 20,
            });
        }
        setShowModal(true);
    };

    const closeModal = () => {
        setShowModal(false);
        setEditingConfig(null);
        reset();
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        console.log('Form submission started', {
            editingConfig: editingConfig?.id,
            formData: data
        });

        // Validate total = 100%
        const total = parseFloat(data.fee_percentage) + parseFloat(data.company_percentage);
        if (total !== 100) {
            alert('Total persentase fee & perusahaan harus 100%');
            return;
        }

        // Validate company split = 100%
        const splitTotal = parseFloat(data.company_cash_percentage) + parseFloat(data.management_fee_percentage) + parseFloat(data.investor_percentage);
        console.log('Company split validation:', {
            cash: parseFloat(data.company_cash_percentage),
            management: parseFloat(data.management_fee_percentage),
            investor: parseFloat(data.investor_percentage),
            total: splitTotal
        });
        
        if (splitTotal !== 100) {
            alert('Total persentase distribusi kas perusahaan (Kas + Fee Manajemen + Investor) harus 100%');
            return;
        }

        if (editingConfig) {
            console.log('Updating config:', editingConfig.id);
            put(`/settings/profit-sharing/${editingConfig.id}`, {
                preserveScroll: true,
                onSuccess: () => {
                    console.log('Update successful');
                    closeModal();
                },
                onError: (errors) => {
                    console.error('Update failed:', errors);
                    const errorMessages = Object.values(errors).flat().join('\n');
                    alert('Gagal mengupdate:\n' + errorMessages);
                }
            });
        } else {
            console.log('Creating new config');
            post('/settings/profit-sharing', {
                preserveScroll: true,
                onSuccess: () => {
                    console.log('Create successful');
                    closeModal();
                },
                onError: (errors) => {
                    console.error('Create failed:', errors);
                    const errorMessages = Object.values(errors).flat().join('\n');
                    alert('Gagal membuat konfigurasi:\n' + errorMessages);
                }
            });
        }
    };

    const handleDelete = (configId) => {
        if (confirm('Apakah Anda yakin ingin menghapus konfigurasi ini?')) {
            router.delete(`/settings/profit-sharing/${configId}`);
        }
    };

    const activeConfig = configs.find(c => c.is_active);

    return (
        <Layout>
            <Head title="Profit Sharing" />

            <div className="space-y-6">
                <Breadcrumbs items={breadcrumbItems} />

                <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                        <div className="p-2 bg-orange-100 rounded-lg">
                            <PieChart className="h-6 w-6 text-orange-600" />
                        </div>
                        <div>
                            <h1 className="text-3xl font-bold mb-2">Profit Sharing</h1>
                            <p className="text-gray-600">Kelola pembagian profit antara fee petugas dan perusahaan</p>
                        </div>
                    </div>

                    <button
                        onClick={() => openModal()}
                        className="inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors bg-orange-600 text-white hover:bg-orange-700 h-10 px-4 py-2"
                    >
                        <Plus className="h-4 w-4 mr-2" />
                        Tambah Konfigurasi
                    </button>
                </div>

                {/* Active Config Card */}
                {activeConfig && (
                    <div className="bg-gradient-to-r from-orange-50 to-orange-100 border border-orange-200 rounded-lg p-6">
                        <div className="flex items-start justify-between">
                            <div className="flex-1">
                                <div className="flex items-center space-x-2 mb-2">
                                    <CheckCircle className="h-5 w-5 text-orange-600" />
                                    <h3 className="text-lg font-semibold text-gray-900">Konfigurasi Aktif</h3>
                                </div>
                                <p className="text-2xl font-bold text-orange-600 mb-2">{activeConfig.name}</p>
                                <p className="text-sm text-gray-600 mb-4">{activeConfig.description}</p>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="bg-white rounded-lg p-4 border border-orange-200">
                                        <p className="text-sm text-gray-600 mb-1">Fee Petugas</p>
                                        <p className="text-3xl font-bold text-purple-600">{activeConfig.fee_percentage}%</p>
                                    </div>
                                    <div className="bg-white rounded-lg p-4 border border-orange-200">
                                        <p className="text-sm text-gray-600 mb-1">Perusahaan (Kas)</p>
                                        <p className="text-3xl font-bold text-green-600">{activeConfig.company_percentage}%</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                <div className="bg-white rounded-lg border shadow-sm">
                    <div className="p-6 border-b">
                        <h3 className="text-lg font-semibold">Semua Konfigurasi</h3>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-50 border-b">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Nama
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Fee %
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Perusahaan %
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Status
                                    </th>
                                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Aksi
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {configs.length > 0 ? (
                                    configs.map((config) => (
                                        <tr key={config.id} className="hover:bg-gray-50">
                                            <td className="px-6 py-4">
                                                <div>
                                                    <span className="text-sm font-medium text-gray-900 block">
                                                        {config.name}
                                                    </span>
                                                    {config.description && (
                                                        <span className="text-xs text-gray-500">
                                                            {config.description}
                                                        </span>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className="text-sm font-semibold text-purple-600">
                                                    {config.fee_percentage}%
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className="text-sm font-semibold text-green-600">
                                                    {config.company_percentage}%
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                                                    config.is_active
                                                        ? 'bg-green-100 text-green-800'
                                                        : 'bg-gray-100 text-gray-800'
                                                }`}>
                                                    {config.is_active ? 'Aktif' : 'Nonaktif'}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <div className="flex justify-end space-x-2">
                                                    <button
                                                        onClick={() => openModal(config)}
                                                        className="inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors border border-gray-300 bg-white hover:bg-gray-50 h-8 w-8"
                                                    >
                                                        <Edit2 className="h-4 w-4" />
                                                    </button>
                                                    {!config.is_active && (
                                                        <button
                                                            onClick={() => handleDelete(config.id)}
                                                            className="inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors border border-red-300 bg-white hover:bg-red-50 text-red-600 h-8 w-8"
                                                        >
                                                            <Trash2 className="h-4 w-4" />
                                                        </button>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="5" className="px-6 py-8 text-center text-gray-500">
                                            Belum ada konfigurasi profit sharing. Klik "Tambah Konfigurasi" untuk mulai.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-lg max-w-md w-full">
                        <div className="flex items-center justify-between p-6 border-b">
                            <h2 className="text-xl font-semibold">
                                {editingConfig ? 'Edit Konfigurasi' : 'Tambah Konfigurasi'}
                            </h2>
                            <button
                                onClick={closeModal}
                                className="text-gray-400 hover:text-gray-600"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-medium mb-2">
                                    Nama Konfigurasi <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    value={data.name}
                                    onChange={(e) => setData('name', e.target.value)}
                                    placeholder="Contoh: Konfigurasi 70-30"
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
                                    required
                                />
                                {errors.name && <p className="text-red-600 text-sm mt-1">{errors.name}</p>}
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-2">
                                    Deskripsi
                                </label>
                                <textarea
                                    value={data.description}
                                    onChange={(e) => setData('description', e.target.value)}
                                    placeholder="Deskripsi konfigurasi"
                                    rows={2}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium mb-2">
                                        Fee Petugas (%) <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        max="100"
                                        value={data.fee_percentage}
                                        onChange={(e) => {
                                            const feeValue = parseFloat(e.target.value) || 0;
                                            setData({
                                                ...data,
                                                fee_percentage: e.target.value,
                                                company_percentage: (100 - feeValue).toFixed(2)
                                            });
                                        }}
                                        placeholder="50"
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                                        required
                                    />
                                    {errors.fee_percentage && <p className="text-red-600 text-sm mt-1">{errors.fee_percentage}</p>}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium mb-2">
                                        Perusahaan (%) <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        max="100"
                                        value={data.company_percentage}
                                        onChange={(e) => {
                                            const companyValue = parseFloat(e.target.value) || 0;
                                            setData({
                                                ...data,
                                                company_percentage: e.target.value,
                                                fee_percentage: (100 - companyValue).toFixed(2)
                                            });
                                        }}
                                        placeholder="50"
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                                        required
                                    />
                                    {errors.company_percentage && <p className="text-red-600 text-sm mt-1">{errors.company_percentage}</p>}
                                </div>
                            </div>

                            <div className="bg-gray-50 p-3 rounded-md">
                                <p className="text-sm text-gray-600">
                                    Total: <span className={`font-semibold ${
                                        (parseFloat(data.fee_percentage) || 0) + (parseFloat(data.company_percentage) || 0) === 100
                                            ? 'text-green-600'
                                            : 'text-red-600'
                                    }`}>
                                        {((parseFloat(data.fee_percentage) || 0) + (parseFloat(data.company_percentage) || 0)).toFixed(2)}%
                                    </span>
                                    {' '}(harus 100%)
                                </p>
                            </div>

                            {/* Distribusi Kas Perusahaan */}
                            <div className="border-t pt-4">
                                <h3 className="text-sm font-semibold text-gray-900 mb-3">Distribusi Kas Perusahaan</h3>

                                <div className="grid grid-cols-3 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium mb-2">
                                            Kas Perusahaan (%) <span className="text-red-500">*</span>
                                        </label>
                                        <input
                                            type="number"
                                            step="0.01"
                                            min="0"
                                            max="100"
                                            value={data.company_cash_percentage}
                                            onChange={(e) => {
                                                setData('company_cash_percentage', e.target.value);
                                            }}
                                            placeholder="60"
                                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                                            required
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium mb-2">
                                            Fee Manajemen (%) <span className="text-red-500">*</span>
                                        </label>
                                        <input
                                            type="number"
                                            step="0.01"
                                            min="0"
                                            max="100"
                                            value={data.management_fee_percentage}
                                            onChange={(e) => {
                                                setData('management_fee_percentage', e.target.value);
                                            }}
                                            placeholder="20"
                                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                            required
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium mb-2">
                                            Investor (%) <span className="text-red-500">*</span>
                                        </label>
                                        <input
                                            type="number"
                                            step="0.01"
                                            min="0"
                                            max="100"
                                            value={data.investor_percentage}
                                            onChange={(e) => {
                                                setData('investor_percentage', e.target.value);
                                            }}
                                            placeholder="20"
                                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="bg-teal-50 p-3 rounded-md mt-3">
                                    <p className="text-sm text-teal-700">
                                        Total Split: <span className={`font-semibold ${
                                            (parseFloat(data.company_cash_percentage) || 0) + (parseFloat(data.management_fee_percentage) || 0) + (parseFloat(data.investor_percentage) || 0) === 100
                                                ? 'text-green-600'
                                                : 'text-red-600'
                                        }`}>
                                            {((parseFloat(data.company_cash_percentage) || 0) + (parseFloat(data.management_fee_percentage) || 0) + (parseFloat(data.investor_percentage) || 0)).toFixed(2)}%
                                        </span>
                                        {' '}(harus 100%)
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-center">
                                <input
                                    type="checkbox"
                                    id="is_active"
                                    checked={data.is_active}
                                    onChange={(e) => setData('is_active', e.target.checked)}
                                    className="h-4 w-4 text-orange-600 focus:ring-orange-500 border-gray-300 rounded"
                                />
                                <label htmlFor="is_active" className="ml-2 block text-sm text-gray-900">
                                    Jadikan konfigurasi aktif
                                </label>
                            </div>

                            <div className="flex gap-3 pt-4">
                                <button
                                    type="submit"
                                    disabled={processing ||
                                        (parseFloat(data.fee_percentage) + parseFloat(data.company_percentage)) !== 100 ||
                                        (parseFloat(data.company_cash_percentage) + parseFloat(data.management_fee_percentage) + parseFloat(data.investor_percentage)) !== 100
                                    }
                                    className="flex-1 bg-orange-600 text-white py-2 px-4 rounded-md hover:bg-orange-700 disabled:opacity-50"
                                >
                                    {processing ? 'Menyimpan...' : 'Simpan'}
                                </button>
                                <button
                                    type="button"
                                    onClick={closeModal}
                                    className="flex-1 border border-gray-300 py-2 px-4 rounded-md hover:bg-gray-50"
                                >
                                    Batal
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </Layout>
    );
}
