import { Head, Link, useForm, router } from '@inertiajs/react';
import { useState } from 'react';
import Layout from '../../Components/Layout';
import Breadcrumbs from '../../Components/Breadcrumbs';
import { Tags, Plus, Edit2, Trash2, Package } from 'lucide-react';

export default function Categories({ categories }) {
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [editingCategory, setEditingCategory] = useState(null);

    const { data: createData, setData: setCreateData, post: createPost, processing: createProcessing, errors: createErrors, reset: createReset } = useForm({
        name: '',
        transaction_type: 'expense',
        description: '',
    });

    const { data: editData, setData: setEditData, put, processing: editProcessing, errors: editErrors, reset: editReset } = useForm({
        name: '',
        transaction_type: 'expense',
        description: '',
    });

    const handleCreate = (e) => {
        e.preventDefault();
        createPost('/settings/categories', {
            onSuccess: () => {
                setIsCreateOpen(false);
                createReset();
            }
        });
    };

    const handleEdit = (category) => {
        setEditingCategory(category);
        setEditData({
            name: category.name,
            transaction_type: category.transaction_type || 'expense',
            description: category.description || '',
        });
    };

    const handleUpdate = (e) => {
        e.preventDefault();
        put(`/settings/categories/${editingCategory.id}`, {
            onSuccess: () => {
                setEditingCategory(null);
                editReset();
            }
        });
    };

    const handleDelete = (categoryId) => {
        if (confirm('Apakah Anda yakin ingin menghapus kategori ini?')) {
            router.delete(`/settings/categories/${categoryId}`);
        }
    };

    const breadcrumbItems = [
        { label: 'Pengaturan', href: '/settings' },
        { label: 'Kategori Transaksi' }
    ];

    return (
        <Layout>
            <Head title="Kategori Transaksi" />

            <div className="space-y-6">
                <Breadcrumbs items={breadcrumbItems} />

                <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                        <div className="p-2 bg-blue-100 rounded-lg">
                            <Tags className="h-6 w-6 text-blue-600" />
                        </div>
                        <div>
                            <h1 className="text-3xl font-bold mb-2">Kategori Transaksi</h1>
                            <p className="text-gray-600">Kelola kategori produk dan transaksi</p>
                        </div>
                    </div>

                    <button
                        onClick={() => setIsCreateOpen(true)}
                        className="inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors bg-blue-600 text-white hover:bg-blue-700 h-10 px-4 py-2"
                    >
                        <Plus className="h-4 w-4 mr-2" />
                        Tambah Kategori
                    </button>
                </div>

                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {categories.map((category) => (
                        <div key={category.id} className="bg-white rounded-lg border shadow-sm relative">
                            <div className="p-6 pb-3">
                                <div className="flex items-start justify-between">
                                    <div className="flex items-center space-x-2">
                                        <Package className="h-5 w-5 text-gray-500" />
                                        <h3 className="text-lg font-semibold">{category.name}</h3>
                                    </div>
                                    <span className="bg-gray-100 text-gray-800 text-xs px-2 py-1 rounded">
                                        {category.transactions_count} transaksi
                                    </span>
                                </div>
                                <div className="mt-2">
                                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                                        category.transaction_type === 'income'
                                            ? 'bg-green-100 text-green-800'
                                            : 'bg-red-100 text-red-800'
                                    }`}>
                                        {category.transaction_type === 'income' ? 'Pemasukan' : 'Pengeluaran'}
                                    </span>
                                </div>
                                {category.description && (
                                    <p className="text-gray-600 mt-2">{category.description}</p>
                                )}
                            </div>
                            <div className="p-6 pt-0">
                                <div className="flex justify-end space-x-2">
                                    <button
                                        onClick={() => handleEdit(category)}
                                        className="inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors border border-gray-300 bg-white hover:bg-gray-50 hover:text-gray-900 h-9 w-9"
                                    >
                                        <Edit2 className="h-4 w-4" />
                                    </button>
                                    <button
                                        onClick={() => handleDelete(category.id)}
                                        disabled={category.transactions_count > 0}
                                        className="inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors border border-gray-300 bg-white hover:bg-gray-50 hover:text-gray-900 h-9 w-9 disabled:opacity-50"
                                    >
                                        <Trash2 className="h-4 w-4" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {categories.length === 0 && (
                    <div className="bg-white rounded-lg border shadow-sm">
                        <div className="flex flex-col items-center justify-center py-16">
                            <Package className="h-12 w-12 text-gray-400 mb-4" />
                            <h3 className="text-lg font-semibold text-gray-500 mb-2">Belum ada kategori</h3>
                            <p className="text-gray-400 text-center mb-4">
                                Mulai dengan menambahkan kategori pertama untuk mengorganisasi transaksi Anda.
                            </p>
                            <button
                                onClick={() => setIsCreateOpen(true)}
                                className="inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors bg-blue-600 text-white hover:bg-blue-700 h-10 px-4 py-2"
                            >
                                <Plus className="h-4 w-4 mr-2" />
                                Tambah Kategori Pertama
                            </button>
                        </div>
                    </div>
                )}

                {/* Create Modal */}
                {isCreateOpen && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                        <div className="bg-white rounded-lg max-w-md w-full">
                            <div className="p-6">
                                <h2 className="text-lg font-semibold mb-2">Tambah Kategori Baru</h2>
                                <p className="text-gray-600 mb-4">Buat kategori baru untuk mengorganisasi transaksi Anda.</p>

                                <form onSubmit={handleCreate} className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-medium mb-2">Nama Kategori</label>
                                        <input
                                            type="text"
                                            value={createData.name}
                                            onChange={(e) => setCreateData('name', e.target.value)}
                                            placeholder="Masukkan nama kategori"
                                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        />
                                        {createErrors.name && <p className="text-red-600 text-sm mt-1">{createErrors.name}</p>}
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium mb-2">Jenis Transaksi</label>
                                        <select
                                            value={createData.transaction_type}
                                            onChange={(e) => setCreateData('transaction_type', e.target.value)}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        >
                                            <option value="income">Pemasukan</option>
                                            <option value="expense">Pengeluaran</option>
                                        </select>
                                        {createErrors.transaction_type && <p className="text-red-600 text-sm mt-1">{createErrors.transaction_type}</p>}
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium mb-2">Deskripsi</label>
                                        <textarea
                                            value={createData.description}
                                            onChange={(e) => setCreateData('description', e.target.value)}
                                            placeholder="Deskripsi kategori (opsional)"
                                            rows={3}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        />
                                        {createErrors.description && <p className="text-red-600 text-sm mt-1">{createErrors.description}</p>}
                                    </div>
                                    <div className="flex justify-end space-x-2 pt-4">
                                        <button
                                            type="button"
                                            onClick={() => setIsCreateOpen(false)}
                                            className="inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors border border-gray-300 bg-white hover:bg-gray-50 hover:text-gray-900 h-10 px-4 py-2"
                                        >
                                            Batal
                                        </button>
                                        <button
                                            type="submit"
                                            disabled={createProcessing}
                                            className="inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors bg-blue-600 text-white hover:bg-blue-700 h-10 px-4 py-2 disabled:opacity-50"
                                        >
                                            {createProcessing ? 'Menyimpan...' : 'Simpan'}
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    </div>
                )}

                {/* Edit Modal */}
                {editingCategory && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                        <div className="bg-white rounded-lg max-w-md w-full">
                            <div className="p-6">
                                <h2 className="text-lg font-semibold mb-2">Edit Kategori</h2>
                                <p className="text-gray-600 mb-4">Perbarui informasi kategori.</p>

                                <form onSubmit={handleUpdate} className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-medium mb-2">Nama Kategori</label>
                                        <input
                                            type="text"
                                            value={editData.name}
                                            onChange={(e) => setEditData('name', e.target.value)}
                                            placeholder="Masukkan nama kategori"
                                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        />
                                        {editErrors.name && <p className="text-red-600 text-sm mt-1">{editErrors.name}</p>}
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium mb-2">Jenis Transaksi</label>
                                        <select
                                            value={editData.transaction_type}
                                            onChange={(e) => setEditData('transaction_type', e.target.value)}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        >
                                            <option value="income">Pemasukan</option>
                                            <option value="expense">Pengeluaran</option>
                                        </select>
                                        {editErrors.transaction_type && <p className="text-red-600 text-sm mt-1">{editErrors.transaction_type}</p>}
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium mb-2">Deskripsi</label>
                                        <textarea
                                            value={editData.description}
                                            onChange={(e) => setEditData('description', e.target.value)}
                                            placeholder="Deskripsi kategori (opsional)"
                                            rows={3}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        />
                                        {editErrors.description && <p className="text-red-600 text-sm mt-1">{editErrors.description}</p>}
                                    </div>
                                    <div className="flex justify-end space-x-2 pt-4">
                                        <button
                                            type="button"
                                            onClick={() => setEditingCategory(null)}
                                            className="inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors border border-gray-300 bg-white hover:bg-gray-50 hover:text-gray-900 h-10 px-4 py-2"
                                        >
                                            Batal
                                        </button>
                                        <button
                                            type="submit"
                                            disabled={editProcessing}
                                            className="inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors bg-blue-600 text-white hover:bg-blue-700 h-10 px-4 py-2 disabled:opacity-50"
                                        >
                                            {editProcessing ? 'Memperbarui...' : 'Perbarui'}
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </Layout>
    );
}
