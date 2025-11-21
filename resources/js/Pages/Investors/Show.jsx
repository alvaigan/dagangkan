import React from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { ArrowLeft, Edit, Trash2, TrendingUp, DollarSign, Clock, CheckCircle } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../../Components/ui/Card';
import { Button } from '../../Components/ui/Button';
import Navigation from '../../Components/Navigation';

export default function Show({ investor, stats }) {
    const handleDelete = () => {
        if (confirm('Apakah Anda yakin ingin menghapus investor ini?')) {
            router.delete(route('investors.destroy', investor.id));
        }
    };

    const formatCurrency = (value) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0,
        }).format(value);
    };

    const formatDate = (date) => {
        return new Date(date).toLocaleDateString('id-ID', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        });
    };

    return (
        <>
            <Head title={`Detail Investor - ${investor.name}`} />
            <Navigation />

            <div className="py-12 bg-gray-50 min-h-screen">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8 space-y-6">
                    {/* Header */}
                    <div className="mb-6 flex items-center justify-between">
                        <h2 className="text-2xl font-bold text-gray-900">Detail Investor</h2>
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => window.history.back()}
                        >
                            <ArrowLeft className="w-4 h-4 mr-2" />
                            Kembali
                        </Button>
                    </div>
                    {/* Investor Info Card */}
                    <Card>
                        <CardHeader>
                            <div className="flex items-start justify-between">
                                <div>
                                    <CardTitle className="text-2xl">{investor.name}</CardTitle>
                                    <CardDescription className="mt-2">
                                        <span
                                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                                investor.status === 'active'
                                                    ? 'bg-green-100 text-green-800'
                                                    : 'bg-gray-100 text-gray-800'
                                            }`}
                                        >
                                            {investor.status === 'active' ? 'Aktif' : 'Tidak Aktif'}
                                        </span>
                                    </CardDescription>
                                </div>
                                <div className="flex space-x-2">
                                    <Link href={route('investors.edit', investor.id)}>
                                        <Button variant="outline" size="sm">
                                            <Edit className="w-4 h-4 mr-2" />
                                            Edit
                                        </Button>
                                    </Link>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={handleDelete}
                                        className="text-red-600 hover:text-red-700"
                                    >
                                        <Trash2 className="w-4 h-4 mr-2" />
                                        Hapus
                                    </Button>
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <h3 className="text-sm font-medium text-gray-500 mb-3">Informasi Kontak</h3>
                                    <div className="space-y-2">
                                        {investor.email && (
                                            <div className="flex items-start">
                                                <span className="text-sm font-medium text-gray-700 w-32">Email:</span>
                                                <span className="text-sm text-gray-900">{investor.email}</span>
                                            </div>
                                        )}
                                        {investor.phone && (
                                            <div className="flex items-start">
                                                <span className="text-sm font-medium text-gray-700 w-32">Telepon:</span>
                                                <span className="text-sm text-gray-900">{investor.phone}</span>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                <div>
                                    <h3 className="text-sm font-medium text-gray-500 mb-3">Informasi Investasi</h3>
                                    <div className="space-y-2">
                                        <div className="flex items-start">
                                            <span className="text-sm font-medium text-gray-700 w-32">Nominal:</span>
                                            <span className="text-sm text-gray-900 font-semibold">
                                                {formatCurrency(investor.investment_amount)}
                                            </span>
                                        </div>
                                        <div className="flex items-start">
                                            <span className="text-sm font-medium text-gray-700 w-32">Persentase:</span>
                                            <span className="text-sm text-gray-900">
                                                {investor.investment_percentage}% dari total pool
                                            </span>
                                        </div>
                                        <div className="flex items-start">
                                            <span className="text-sm font-medium text-gray-700 w-32">Bagi Hasil:</span>
                                            <span className="text-sm text-gray-900 font-semibold">
                                                {investor.profit_share_percentage}%
                                            </span>
                                        </div>
                                        <div className="flex items-start">
                                            <span className="text-sm font-medium text-gray-700 w-32">Tanggal:</span>
                                            <span className="text-sm text-gray-900">
                                                {formatDate(investor.investment_date)}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {investor.notes && (
                                <div className="mt-6 pt-6 border-t">
                                    <h3 className="text-sm font-medium text-gray-500 mb-2">Catatan</h3>
                                    <p className="text-sm text-gray-700">{investor.notes}</p>
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    {/* Statistics Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <Card>
                            <CardContent className="pt-6">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm font-medium text-gray-600">Total Return</p>
                                        <p className="text-2xl font-bold text-gray-900">
                                            {formatCurrency(stats.total_returns)}
                                        </p>
                                    </div>
                                    <div className="h-12 w-12 bg-blue-100 rounded-lg flex items-center justify-center">
                                        <TrendingUp className="h-6 w-6 text-blue-600" />
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardContent className="pt-6">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm font-medium text-gray-600">Sudah Dibayar</p>
                                        <p className="text-2xl font-bold text-green-600">
                                            {formatCurrency(stats.paid_returns)}
                                        </p>
                                    </div>
                                    <div className="h-12 w-12 bg-green-100 rounded-lg flex items-center justify-center">
                                        <CheckCircle className="h-6 w-6 text-green-600" />
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardContent className="pt-6">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm font-medium text-gray-600">Belum Dibayar</p>
                                        <p className="text-2xl font-bold text-yellow-600">
                                            {formatCurrency(stats.pending_returns)}
                                        </p>
                                    </div>
                                    <div className="h-12 w-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                                        <Clock className="h-6 w-6 text-yellow-600" />
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardContent className="pt-6">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm font-medium text-gray-600">Total Cutoff</p>
                                        <p className="text-2xl font-bold text-gray-900">
                                            {stats.total_cutoffs}
                                        </p>
                                    </div>
                                    <div className="h-12 w-12 bg-purple-100 rounded-lg flex items-center justify-center">
                                        <DollarSign className="h-6 w-6 text-purple-600" />
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Returns History Link */}
                    <Card>
                        <CardContent className="pt-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <h3 className="text-lg font-medium text-gray-900">Riwayat Return</h3>
                                    <p className="text-sm text-gray-500 mt-1">
                                        Lihat semua riwayat pembayaran return untuk investor ini
                                    </p>
                                </div>
                                <Link href={route('investors.returns', investor.id)}>
                                    <Button>
                                        Lihat Riwayat
                                    </Button>
                                </Link>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </>
    );
}
