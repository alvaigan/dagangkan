import { Head, useForm, router } from '@inertiajs/react';
import Layout from '@/Components/Layout';
import Breadcrumbs from '@/Components/Breadcrumbs';
import { Users, Plus, Edit2, Trash2, X } from 'lucide-react';
import { useState } from 'react';

export default function FeeRecipients({ recipients }) {
    const [showModal, setShowModal] = useState(false);
    const [editingRecipient, setEditingRecipient] = useState(null);

    const { data, setData, post, put, processing, errors, reset } = useForm({
        name: '',
        description: '',
        is_active: true,
    });

    const breadcrumbItems = [
        { label: 'Pengaturan', href: '/settings' },
        { label: 'Penerima Fee' }
    ];

    const openModal = (recipient = null) => {
        if (recipient) {
            setEditingRecipient(recipient);
            setData({
                name: recipient.name,
                description: recipient.description || '',
                is_active: recipient.is_active,
            });
        } else {
            setEditingRecipient(null);
            reset();
        }
        setShowModal(true);
    };

    const closeModal = () => {
        setShowModal(false);
        setEditingRecipient(null);
        reset();
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        if (editingRecipient) {
            put(`/settings/fee-recipients/${editingRecipient.id}`, {
                onSuccess: () => closeModal(),
            });
        } else {
            post('/settings/fee-recipients', {
                onSuccess: () => closeModal(),
            });
        }
    };

    const handleDelete = (recipientId) => {
        if (confirm('Apakah Anda yakin ingin menghapus penerima fee ini?')) {
            router.delete(`/settings/fee-recipients/${recipientId}`);
        }
    };

    return (
        <Layout>
            <Head title="Penerima Fee" />

            <div className="space-y-6">
                <Breadcrumbs items={breadcrumbItems} />

                <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                        <div className="p-2 bg-purple-100 rounded-lg">
                            <Users className="h-6 w-6 text-purple-600" />
                        </div>
                        <div>
                            <h1 className="text-3xl font-bold mb-2">Penerima Fee</h1>
                            <p className="text-gray-600">Kelola petugas yang menerima fee dari profit penjualan</p>
                        </div>
                    </div>

                    <button
                        onClick={() => openModal()}
                        className="inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors bg-purple-600 text-white hover:bg-purple-700 h-10 px-4 py-2"
                    >
                        <Plus className="h-4 w-4 mr-2" />
                        Tambah Penerima
                    </button>
                </div>

                <div className="bg-white rounded-lg border shadow-sm">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-50 border-b">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Nama
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Deskripsi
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
                                {recipients.length > 0 ? (
                                    recipients.map((recipient) => (
                                        <tr key={recipient.id} className="hover:bg-gray-50">
                                            <td className="px-6 py-4">
                                                <span className="text-sm font-medium text-gray-900">
                                                    {recipient.name}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className="text-sm text-gray-600">
                                                    {recipient.description || '-'}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                                                    recipient.is_active
                                                        ? 'bg-green-100 text-green-800'
                                                        : 'bg-gray-100 text-gray-800'
                                                }`}>
                                                    {recipient.is_active ? 'Aktif' : 'Nonaktif'}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <div className="flex justify-end space-x-2">
                                                    <button
                                                        onClick={() => openModal(recipient)}
                                                        className="inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors border border-gray-300 bg-white hover:bg-gray-50 h-8 w-8"
                                                    >
                                                        <Edit2 className="h-4 w-4" />
                                                    </button>
                                                    <button
                                                        onClick={() => handleDelete(recipient.id)}
                                                        className="inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors border border-red-300 bg-white hover:bg-red-50 text-red-600 h-8 w-8"
                                                    >
                                                        <Trash2 className="h-4 w-4" />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="4" className="px-6 py-8 text-center text-gray-500">
                                            Belum ada penerima fee. Klik "Tambah Penerima" untuk mulai.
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
                                {editingRecipient ? 'Edit Penerima Fee' : 'Tambah Penerima Fee'}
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
                                    Nama <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    value={data.name}
                                    onChange={(e) => setData('name', e.target.value)}
                                    placeholder="Nama penerima fee"
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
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
                                    placeholder="Deskripsi atau catatan"
                                    rows={3}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                                />
                                {errors.description && <p className="text-red-600 text-sm mt-1">{errors.description}</p>}
                            </div>

                            <div className="flex items-center">
                                <input
                                    type="checkbox"
                                    id="is_active"
                                    checked={data.is_active}
                                    onChange={(e) => setData('is_active', e.target.checked)}
                                    className="h-4 w-4 text-purple-600 focus:ring-purple-500 border-gray-300 rounded"
                                />
                                <label htmlFor="is_active" className="ml-2 block text-sm text-gray-900">
                                    Aktif
                                </label>
                            </div>

                            <div className="flex gap-3 pt-4">
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="flex-1 bg-purple-600 text-white py-2 px-4 rounded-md hover:bg-purple-700 disabled:opacity-50"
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
