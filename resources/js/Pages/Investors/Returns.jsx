import React from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { ArrowLeft, CheckCircle, Clock, FileText } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../../Components/ui/Card';
import { Button } from '../../Components/ui/Button';
import Navigation from '../../Components/Navigation';

export default function Returns({ investor, returns }) {
    const formatCurrency = (value) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0,
        }).format(value);
    };

    const formatDate = (date) => {
        if (!date) return '-';
        return new Date(date).toLocaleDateString('id-ID', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        });
    };

    const handleMarkPaid = (returnId) => {
        if (confirm('Tandai return ini sebagai sudah dibayar?')) {
            router.patch(route('investor-returns.mark-paid', returnId), {}, {
                preserveScroll: true,
            });
        }
    };

    return (
        <>
            <Head title={`Riwayat Return - ${investor.name}`} />
            <Navigation />

            <div className="py-12 bg-gray-50 min-h-screen">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
                    {/* Header */}
                    <div className="mb-6 flex items-center justify-between">
                        <h2 className="text-2xl font-bold text-gray-900">Riwayat Return - {investor.name}</h2>
                        <Link href={route('investors.show', investor.id)}>
                            <Button variant="ghost" size="sm">
                                <ArrowLeft className="w-4 h-4 mr-2" />
                                Kembali
                            </Button>
                        </Link>
                    </div>
                    {/* Investor Summary */}
                    <Card className="mb-6">
                        <CardContent className="pt-6">
                            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                                <div>
                                    <p className="text-sm font-medium text-gray-600">Nama Investor</p>
                                    <p className="text-lg font-semibold text-gray-900">{investor.name}</p>
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-gray-600">Investasi</p>
                                    <p className="text-lg font-semibold text-gray-900">
                                        {formatCurrency(investor.investment_amount)}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-gray-600">Persentase Bagi Hasil</p>
                                    <p className="text-lg font-semibold text-gray-900">
                                        {investor.profit_share_percentage}%
                                    </p>
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-gray-600">Status</p>
                                    <span
                                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                            investor.status === 'active'
                                                ? 'bg-green-100 text-green-800'
                                                : 'bg-gray-100 text-gray-800'
                                        }`}
                                    >
                                        {investor.status === 'active' ? 'Aktif' : 'Tidak Aktif'}
                                    </span>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Returns Table */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Riwayat Return</CardTitle>
                            <CardDescription>
                                Daftar semua pembayaran return untuk investor ini
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            {returns.data.length === 0 ? (
                                <div className="text-center py-12">
                                    <FileText className="mx-auto h-12 w-12 text-gray-400" />
                                    <h3 className="mt-2 text-sm font-medium text-gray-900">
                                        Belum ada riwayat return
                                    </h3>
                                    <p className="mt-1 text-sm text-gray-500">
                                        Return akan muncul setelah proses cutoff dilakukan
                                    </p>
                                </div>
                            ) : (
                                <>
                                    <div className="overflow-x-auto">
                                        <table className="min-w-full divide-y divide-gray-200">
                                            <thead className="bg-gray-50">
                                                <tr>
                                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                        Periode Cutoff
                                                    </th>
                                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                        Jumlah Return
                                                    </th>
                                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                        Persentase
                                                    </th>
                                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                        Status
                                                    </th>
                                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                        Tanggal Bayar
                                                    </th>
                                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                        Catatan
                                                    </th>
                                                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                        Aksi
                                                    </th>
                                                </tr>
                                            </thead>
                                            <tbody className="bg-white divide-y divide-gray-200">
                                                {returns.data.map((returnItem) => (
                                                    <tr key={returnItem.id} className="hover:bg-gray-50">
                                                        <td className="px-6 py-4 whitespace-nowrap">
                                                            <div className="text-sm font-medium text-gray-900">
                                                                {returnItem.cutoff_period?.name || '-'}
                                                            </div>
                                                            <div className="text-xs text-gray-500">
                                                                {returnItem.cutoff_period?.start_date && 
                                                                    `${formatDate(returnItem.cutoff_period.start_date)} - ${formatDate(returnItem.cutoff_period.end_date)}`
                                                                }
                                                            </div>
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap">
                                                            <div className="text-sm font-semibold text-gray-900">
                                                                {formatCurrency(returnItem.return_amount)}
                                                            </div>
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap">
                                                            <div className="text-sm text-gray-900">
                                                                {returnItem.return_percentage}%
                                                            </div>
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap">
                                                            <span
                                                                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                                                    returnItem.payment_status === 'paid'
                                                                        ? 'bg-green-100 text-green-800'
                                                                        : 'bg-yellow-100 text-yellow-800'
                                                                }`}
                                                            >
                                                                {returnItem.payment_status === 'paid' ? (
                                                                    <>
                                                                        <CheckCircle className="w-3 h-3 mr-1" />
                                                                        Sudah Dibayar
                                                                    </>
                                                                ) : (
                                                                    <>
                                                                        <Clock className="w-3 h-3 mr-1" />
                                                                        Belum Dibayar
                                                                    </>
                                                                )}
                                                            </span>
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                            {formatDate(returnItem.paid_at)}
                                                        </td>
                                                        <td className="px-6 py-4 text-sm text-gray-500">
                                                            {returnItem.notes || '-'}
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                                            {returnItem.payment_status === 'pending' && (
                                                                <Button
                                                                    variant="outline"
                                                                    size="sm"
                                                                    onClick={() => handleMarkPaid(returnItem.id)}
                                                                    className="text-green-600 hover:text-green-700"
                                                                >
                                                                    <CheckCircle className="w-4 h-4 mr-1" />
                                                                    Tandai Dibayar
                                                                </Button>
                                                            )}
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>

                                    {/* Pagination */}
                                    {returns.links && returns.links.length > 3 && (
                                        <div className="mt-4 flex items-center justify-between border-t border-gray-200 bg-white px-4 py-3 sm:px-6">
                                            <div className="flex flex-1 justify-between sm:hidden">
                                                {returns.prev_page_url && (
                                                    <Link
                                                        href={returns.prev_page_url}
                                                        className="relative inline-flex items-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                                                    >
                                                        Previous
                                                    </Link>
                                                )}
                                                {returns.next_page_url && (
                                                    <Link
                                                        href={returns.next_page_url}
                                                        className="relative ml-3 inline-flex items-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                                                    >
                                                        Next
                                                    </Link>
                                                )}
                                            </div>
                                            <div className="hidden sm:flex sm:flex-1 sm:items-center sm:justify-between">
                                                <div>
                                                    <p className="text-sm text-gray-700">
                                                        Menampilkan <span className="font-medium">{returns.from}</span> sampai{' '}
                                                        <span className="font-medium">{returns.to}</span> dari{' '}
                                                        <span className="font-medium">{returns.total}</span> hasil
                                                    </p>
                                                </div>
                                                <div>
                                                    <nav className="isolate inline-flex -space-x-px rounded-md shadow-sm" aria-label="Pagination">
                                                        {returns.links.map((link, index) => (
                                                            <Link
                                                                key={index}
                                                                href={link.url || '#'}
                                                                className={`relative inline-flex items-center px-4 py-2 text-sm font-medium ${
                                                                    link.active
                                                                        ? 'z-10 bg-blue-50 border-blue-500 text-blue-600'
                                                                        : 'bg-white border-gray-300 text-gray-500 hover:bg-gray-50'
                                                                } ${index === 0 ? 'rounded-l-md' : ''} ${
                                                                    index === returns.links.length - 1 ? 'rounded-r-md' : ''
                                                                } border`}
                                                                dangerouslySetInnerHTML={{ __html: link.label }}
                                                            />
                                                        ))}
                                                    </nav>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </>
    );
}
