import React from 'react';
import { Head, useForm } from '@inertiajs/react';
import { ArrowLeft, Save } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../../Components/ui/Card';
import { Button } from '../../Components/ui/Button';
import Navigation from '../../Components/Navigation';

export default function Edit({ investor, current_total_percentage, remaining_percentage }) {
    const { data, setData, put, processing, errors } = useForm({
        name: investor.name || '',
        email: investor.email || '',
        phone: investor.phone || '',
        investment_amount: investor.investment_amount || '',
        profit_share_percentage: investor.profit_share_percentage || '',
        investment_date: investor.investment_date || '',
        status: investor.status || 'active',
        notes: investor.notes || '',
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        put(route('investors.update', investor.id));
    };

    // Calculate max percentage (current percentage + remaining)
    const maxPercentage = parseFloat(investor.profit_share_percentage) + parseFloat(remaining_percentage);

    return (
        <>
            <Head title="Edit Investor" />
            <Navigation />

            <div className="py-12 bg-gray-50 min-h-screen">
                <div className="max-w-3xl mx-auto sm:px-6 lg:px-8">
                    {/* Header */}
                    <div className="mb-6 flex items-center justify-between">
                        <h2 className="text-2xl font-bold text-gray-900">Edit Investor</h2>
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => window.history.back()}
                        >
                            <ArrowLeft className="w-4 h-4 mr-2" />
                            Kembali
                        </Button>
                    </div>
                    {/* Info Card */}
                    <Card className="mb-6 border-blue-200 bg-blue-50">
                        <CardContent className="pt-6">
                            <div className="flex items-start space-x-3">
                                <div className="flex-shrink-0">
                                    <svg className="h-5 w-5 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                                    </svg>
                                </div>
                                <div className="flex-1">
                                    <h3 className="text-sm font-medium text-blue-800">Informasi Persentase</h3>
                                    <div className="mt-2 text-sm text-blue-700">
                                        <p>Total persentase saat ini (tanpa investor ini): <span className="font-semibold">{current_total_percentage}%</span></p>
                                        <p>Persentase investor ini saat ini: <span className="font-semibold">{investor.profit_share_percentage}%</span></p>
                                        <p>Sisa persentase tersedia: <span className="font-semibold">{remaining_percentage}%</span></p>
                                        <p className="mt-1">Maksimal persentase yang dapat diinput: <span className="font-semibold">{maxPercentage.toFixed(2)}%</span></p>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Form Card */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Form Edit Investor</CardTitle>
                            <CardDescription>
                                Ubah informasi investor. Field dengan tanda * wajib diisi.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={handleSubmit} className="space-y-6">
                                {/* Informasi Investor */}
                                <div className="space-y-4">
                                    <h3 className="text-lg font-medium text-gray-900">Informasi Investor</h3>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Nama Investor <span className="text-red-500">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            value={data.name}
                                            onChange={(e) => setData('name', e.target.value)}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                            required
                                        />
                                        {errors.name && (
                                            <p className="mt-1 text-sm text-red-600">{errors.name}</p>
                                        )}
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Email
                                        </label>
                                        <input
                                            type="email"
                                            value={data.email}
                                            onChange={(e) => setData('email', e.target.value)}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        />
                                        {errors.email && (
                                            <p className="mt-1 text-sm text-red-600">{errors.email}</p>
                                        )}
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Nomor Telepon
                                        </label>
                                        <input
                                            type="text"
                                            value={data.phone}
                                            onChange={(e) => setData('phone', e.target.value)}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        />
                                        {errors.phone && (
                                            <p className="mt-1 text-sm text-red-600">{errors.phone}</p>
                                        )}
                                    </div>
                                </div>

                                {/* Informasi Investasi */}
                                <div className="space-y-4 pt-6 border-t">
                                    <h3 className="text-lg font-medium text-gray-900">Informasi Investasi</h3>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Nominal Investasi (Rp) <span className="text-red-500">*</span>
                                        </label>
                                        <input
                                            type="number"
                                            value={data.investment_amount}
                                            onChange={(e) => setData('investment_amount', e.target.value)}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                            min="0"
                                            step="1000"
                                            required
                                        />
                                        {errors.investment_amount && (
                                            <p className="mt-1 text-sm text-red-600">{errors.investment_amount}</p>
                                        )}
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Persentase Bagi Hasil (%) <span className="text-red-500">*</span>
                                        </label>
                                        <input
                                            type="number"
                                            value={data.profit_share_percentage}
                                            onChange={(e) => setData('profit_share_percentage', e.target.value)}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                            min="0"
                                            max={maxPercentage}
                                            step="0.01"
                                            required
                                        />
                                        <p className="mt-1 text-xs text-gray-500">
                                            Maksimal: {maxPercentage.toFixed(2)}%
                                        </p>
                                        {errors.profit_share_percentage && (
                                            <p className="mt-1 text-sm text-red-600">{errors.profit_share_percentage}</p>
                                        )}
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Tanggal Investasi <span className="text-red-500">*</span>
                                        </label>
                                        <input
                                            type="date"
                                            value={data.investment_date}
                                            onChange={(e) => setData('investment_date', e.target.value)}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                            required
                                        />
                                        {errors.investment_date && (
                                            <p className="mt-1 text-sm text-red-600">{errors.investment_date}</p>
                                        )}
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Status
                                        </label>
                                        <select
                                            value={data.status}
                                            onChange={(e) => setData('status', e.target.value)}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        >
                                            <option value="active">Aktif</option>
                                            <option value="inactive">Tidak Aktif</option>
                                        </select>
                                        {errors.status && (
                                            <p className="mt-1 text-sm text-red-600">{errors.status}</p>
                                        )}
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Catatan
                                        </label>
                                        <textarea
                                            value={data.notes}
                                            onChange={(e) => setData('notes', e.target.value)}
                                            rows={3}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        />
                                        {errors.notes && (
                                            <p className="mt-1 text-sm text-red-600">{errors.notes}</p>
                                        )}
                                    </div>
                                </div>

                                {/* Actions */}
                                <div className="flex items-center justify-end space-x-3 pt-6 border-t">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={() => window.history.back()}
                                    >
                                        Batal
                                    </Button>
                                    <Button
                                        type="submit"
                                        disabled={processing}
                                    >
                                        <Save className="w-4 h-4 mr-2" />
                                        {processing ? 'Menyimpan...' : 'Simpan Perubahan'}
                                    </Button>
                                </div>
                            </form>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </>
    );
}
