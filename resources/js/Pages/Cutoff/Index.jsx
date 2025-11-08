import { Head, Link, router } from '@inertiajs/react';
import Layout from '@/Components/Layout';
import Breadcrumbs from '@/Components/Breadcrumbs';
import DeleteCutoffModal from '@/Components/DeleteCutoffModal';
import { PieChart, Plus, Eye, Trash2 } from 'lucide-react';
import { useState } from 'react';

export default function CutoffIndex({ cutoffPeriods }) {
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [selectedCutoff, setSelectedCutoff] = useState(null);
    const [isDeleting, setIsDeleting] = useState(false);

    const breadcrumbItems = [
        { label: 'Cutoff' }
    ];

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('id-ID', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };

    const handleDeleteClick = (cutoff) => {
        setSelectedCutoff(cutoff);
        setShowDeleteModal(true);
    };

    const handleDeleteConfirm = () => {
        if (!selectedCutoff) return;

        setIsDeleting(true);

        router.delete(`/cutoff/${selectedCutoff.id}`, {
            onSuccess: () => {
                setShowDeleteModal(false);
                setSelectedCutoff(null);
                setIsDeleting(false);
            },
            onError: (errors) => {
                console.error('Delete error:', errors);
                setIsDeleting(false);
                // Modal stays open to show error
            }
        });
    };

    const handleCloseModal = () => {
        if (!isDeleting) {
            setShowDeleteModal(false);
            setSelectedCutoff(null);
        }
    };

    // Get latest cutoff ID (first item since ordered by desc)
    const latestCutoffId = cutoffPeriods.data && cutoffPeriods.data.length > 0
        ? cutoffPeriods.data[0].id
        : null;

    return (
        <Layout>
            <Head title="Cutoff" />
            <div className="space-y-6">
                <Breadcrumbs items={breadcrumbItems} />

                <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                        <div className="p-2 bg-orange-100 rounded-lg">
                            <PieChart className="h-6 w-6 text-orange-600" />
                        </div>
                        <div>
                            <h1 className="text-3xl font-bold mb-2">Cutoff</h1>
                            <p className="text-gray-600">Kelola cutoff dan distribusi profit sharing</p>
                        </div>
                    </div>

                    <Link
                        href="/cutoff/create"
                        className="inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors bg-orange-600 text-white hover:bg-orange-700 h-10 px-4 py-2"
                    >
                        <Plus className="h-4 w-4 mr-2" />
                        Buat Cutoff Baru
                    </Link>
                </div>

                <div className="bg-white rounded-lg border shadow-sm">
                    {cutoffPeriods.data && cutoffPeriods.data.length > 0 ? (
                        <>
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead className="bg-gray-50 border-b">
                                        <tr>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Periode
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Deskripsi
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Status
                                            </th>
                                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Total Fee
                                            </th>
                                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Total Kas
                                            </th>
                                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Aksi
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-gray-200">
                                        {cutoffPeriods.data.map((period) => {
                                            const totalFee = period.calculations?.reduce((sum, c) => sum + parseFloat(c.fee_amount || 0), 0) || 0;
                                            const totalCash = period.calculations?.reduce((sum, c) => sum + parseFloat(c.company_amount || 0), 0) || 0;

                                            return (
                                                <tr key={period.id} className="hover:bg-gray-50">
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <div className="text-sm font-medium text-gray-900">
                                                            {formatDate(period.start_date)} - {formatDate(period.end_date)}
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <div className="text-sm text-gray-600">
                                                            {period.description || '-'}
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                                                            period.status === 'completed'
                                                                ? 'bg-green-100 text-green-800'
                                                                : 'bg-yellow-100 text-yellow-800'
                                                        }`}>
                                                            {period.status === 'completed' ? 'Selesai' : 'Pending'}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-right">
                                                        <span className="text-sm font-semibold text-purple-600">
                                                            Rp {totalFee.toLocaleString('id-ID')}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-right">
                                                        <span className="text-sm font-semibold text-green-600">
                                                            Rp {totalCash.toLocaleString('id-ID')}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                                        <div className="flex items-center justify-end space-x-2">
                                                            <Link
                                                                href={`/cutoff/${period.id}`}
                                                                className="inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors border border-gray-300 bg-white hover:bg-gray-50 h-8 px-3"
                                                            >
                                                                <Eye className="h-4 w-4 mr-1" />
                                                                Detail
                                                            </Link>
                                                            {period.id === latestCutoffId && (
                                                                <button
                                                                    onClick={() => handleDeleteClick(period)}
                                                                    className="inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors border border-red-300 bg-white text-red-600 hover:bg-red-50 h-8 px-3"
                                                                    title="Hapus Cutoff Terakhir"
                                                                >
                                                                    <Trash2 className="h-4 w-4" />
                                                                </button>
                                                            )}
                                                        </div>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>

                            {/* Pagination */}
                            {cutoffPeriods.links && cutoffPeriods.links.length > 3 && (
                                <div className="bg-white px-4 py-3 flex items-center justify-between border-t border-gray-200 sm:px-6">
                                    <div className="flex-1 flex justify-between sm:hidden">
                                        {cutoffPeriods.prev_page_url && (
                                            <Link
                                                href={cutoffPeriods.prev_page_url}
                                                className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
                                            >
                                                Previous
                                            </Link>
                                        )}
                                        {cutoffPeriods.next_page_url && (
                                            <Link
                                                href={cutoffPeriods.next_page_url}
                                                className="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
                                            >
                                                Next
                                            </Link>
                                        )}
                                    </div>
                                    <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
                                        <div>
                                            <p className="text-sm text-gray-700">
                                                Showing <span className="font-medium">{cutoffPeriods.from}</span> to{' '}
                                                <span className="font-medium">{cutoffPeriods.to}</span> of{' '}
                                                <span className="font-medium">{cutoffPeriods.total}</span> results
                                            </p>
                                        </div>
                                        <div>
                                            <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px">
                                                {cutoffPeriods.links.map((link, index) => (
                                                    <Link
                                                        key={index}
                                                        href={link.url || '#'}
                                                        className={`relative inline-flex items-center px-4 py-2 border text-sm font-medium ${
                                                            link.active
                                                                ? 'z-10 bg-orange-50 border-orange-500 text-orange-600'
                                                                : 'bg-white border-gray-300 text-gray-500 hover:bg-gray-50'
                                                        } ${index === 0 ? 'rounded-l-md' : ''} ${
                                                            index === cutoffPeriods.links.length - 1 ? 'rounded-r-md' : ''
                                                        } ${!link.url ? 'cursor-not-allowed opacity-50' : ''}`}
                                                        dangerouslySetInnerHTML={{ __html: link.label }}
                                                    />
                                                ))}
                                            </nav>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </>
                    ) : (
                        <div className="flex flex-col items-center justify-center py-16">
                            <PieChart className="h-12 w-12 text-gray-400 mb-4" />
                            <h3 className="text-lg font-semibold text-gray-500 mb-2">Belum ada cutoff</h3>
                            <p className="text-gray-400 text-center mb-4">
                                Buat cutoff pertama untuk mulai mengelola distribusi profit sharing
                            </p>
                            <Link
                                href="/cutoff/create"
                                className="inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors bg-orange-600 text-white hover:bg-orange-700 h-10 px-4 py-2"
                            >
                                <Plus className="h-4 w-4 mr-2" />
                                Buat Cutoff Pertama
                            </Link>
                        </div>
                    )}
                </div>

                {/* Delete Confirmation Modal */}
                <DeleteCutoffModal
                    isOpen={showDeleteModal}
                    onClose={handleCloseModal}
                    onConfirm={handleDeleteConfirm}
                    cutoffPeriod={selectedCutoff}
                    isDeleting={isDeleting}
                />
            </div>
        </Layout>
    );
}
