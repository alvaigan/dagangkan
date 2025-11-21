import { Head, Link, useForm } from '@inertiajs/react';
import { Card, CardContent, CardHeader, CardTitle } from '../../Components/ui/Card';
import { Button } from '../../Components/ui/Button';
import { ArrowLeft, Save } from 'lucide-react';
import Navigation from '../../Components/Navigation';

export default function Create({ current_total_percentage, remaining_percentage }) {
    const { data, setData, post, processing, errors } = useForm({
        name: '',
        email: '',
        phone: '',
        investment_amount: '',
        profit_share_percentage: '',
        investment_date: new Date().toISOString().split('T')[0],
        status: 'active',
        notes: '',
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        post('/investors');
    };

    return (
        <>
            <Head title="Tambah Investor" />
            <Navigation />
            <div className="min-h-screen bg-background">
                <div className="container mx-auto py-8 px-4">
                    <div className="max-w-2xl mx-auto">
                        <div className="mb-6">
                            <Link href="/investors">
                                <Button variant="outline" size="sm" className="mb-4">
                                    <ArrowLeft className="h-4 w-4 mr-2" />
                                    Kembali
                                </Button>
                            </Link>
                            <h1 className="text-3xl font-bold">Tambah Investor</h1>
                            <p className="text-muted-foreground mt-2">
                                Tambahkan investor baru ke dalam sistem
                            </p>
                        </div>

                        {/* Percentage Info */}
                        <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                            <h3 className="font-medium text-blue-900 mb-2">Informasi Persentase</h3>
                            <div className="text-sm text-blue-700 space-y-1">
                                <p>Total persentase saat ini: <span className="font-medium">{current_total_percentage}%</span></p>
                                <p>Sisa persentase tersedia: <span className="font-medium">{remaining_percentage}%</span></p>
                                <p className="text-xs mt-2">* Total persentase profit share semua investor aktif harus 100%</p>
                            </div>
                        </div>

                        <Card>
                            <CardHeader>
                                <CardTitle>Form Investor</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <form onSubmit={handleSubmit} className="space-y-6">
                                    {/* Informasi Investor */}
                                    <div>
                                        <h3 className="font-medium mb-4">Informasi Investor</h3>
                                        <div className="space-y-4">
                                            <div>
                                                <label className="block text-sm font-medium mb-2">
                                                    Nama Investor <span className="text-red-500">*</span>
                                                </label>
                                                <input
                                                    type="text"
                                                    value={data.name}
                                                    onChange={(e) => setData('name', e.target.value)}
                                                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                                                    placeholder="Masukkan nama investor"
                                                />
                                                {errors.name && (
                                                    <p className="text-red-500 text-sm mt-1">{errors.name}</p>
                                                )}
                                            </div>

                                            <div className="grid grid-cols-2 gap-4">
                                                <div>
                                                    <label className="block text-sm font-medium mb-2">Email</label>
                                                    <input
                                                        type="email"
                                                        value={data.email}
                                                        onChange={(e) => setData('email', e.target.value)}
                                                        className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                                                        placeholder="email@example.com"
                                                    />
                                                    {errors.email && (
                                                        <p className="text-red-500 text-sm mt-1">{errors.email}</p>
                                                    )}
                                                </div>

                                                <div>
                                                    <label className="block text-sm font-medium mb-2">No. Telepon</label>
                                                    <input
                                                        type="text"
                                                        value={data.phone}
                                                        onChange={(e) => setData('phone', e.target.value)}
                                                        className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                                                        placeholder="08xxxxxxxxxx"
                                                    />
                                                    {errors.phone && (
                                                        <p className="text-red-500 text-sm mt-1">{errors.phone}</p>
                                                    )}
                                                </div>
                                            </div>

                                            <div>
                                                <label className="block text-sm font-medium mb-2">
                                                    Tanggal Investasi <span className="text-red-500">*</span>
                                                </label>
                                                <input
                                                    type="date"
                                                    value={data.investment_date}
                                                    onChange={(e) => setData('investment_date', e.target.value)}
                                                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                                                />
                                                {errors.investment_date && (
                                                    <p className="text-red-500 text-sm mt-1">{errors.investment_date}</p>
                                                )}
                                            </div>

                                            <div>
                                                <label className="block text-sm font-medium mb-2">Status</label>
                                                <select
                                                    value={data.status}
                                                    onChange={(e) => setData('status', e.target.value)}
                                                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                                                >
                                                    <option value="active">Aktif</option>
                                                    <option value="inactive">Tidak Aktif</option>
                                                </select>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Informasi Investasi */}
                                    <div className="pt-6 border-t">
                                        <h3 className="font-medium mb-4">Informasi Investasi</h3>
                                        <div className="space-y-4">
                                            <div>
                                                <label className="block text-sm font-medium mb-2">
                                                    Jumlah Investasi (Rp) <span className="text-red-500">*</span>
                                                </label>
                                                <input
                                                    type="number"
                                                    value={data.investment_amount}
                                                    onChange={(e) => setData('investment_amount', e.target.value)}
                                                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                                                    placeholder="0"
                                                    min="0"
                                                    step="1000"
                                                />
                                                {errors.investment_amount && (
                                                    <p className="text-red-500 text-sm mt-1">{errors.investment_amount}</p>
                                                )}
                                            </div>

                                            <div>
                                                <label className="block text-sm font-medium mb-2">
                                                    Persentase Profit Share (%) <span className="text-red-500">*</span>
                                                </label>
                                                <input
                                                    type="number"
                                                    value={data.profit_share_percentage}
                                                    onChange={(e) => setData('profit_share_percentage', e.target.value)}
                                                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                                                    placeholder="0"
                                                    min="0"
                                                    max={remaining_percentage}
                                                    step="0.01"
                                                />
                                                <p className="text-xs text-muted-foreground mt-1">
                                                    Maksimal: {remaining_percentage}%
                                                </p>
                                                {errors.profit_share_percentage && (
                                                    <p className="text-red-500 text-sm mt-1">{errors.profit_share_percentage}</p>
                                                )}
                                            </div>

                                            <div>
                                                <label className="block text-sm font-medium mb-2">Catatan</label>
                                                <textarea
                                                    value={data.notes}
                                                    onChange={(e) => setData('notes', e.target.value)}
                                                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                                                    rows="3"
                                                    placeholder="Catatan tambahan (opsional)"
                                                />
                                                {errors.notes && (
                                                    <p className="text-red-500 text-sm mt-1">{errors.notes}</p>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Actions */}
                                    <div className="flex gap-4 pt-6 border-t">
                                        <Link href="/investors" className="flex-1">
                                            <Button type="button" variant="outline" className="w-full">
                                                Batal
                                            </Button>
                                        </Link>
                                        <Button
                                            type="submit"
                                            disabled={processing}
                                            className="flex-1 flex items-center justify-center gap-2"
                                        >
                                            <Save className="h-4 w-4" />
                                            {processing ? 'Menyimpan...' : 'Simpan'}
                                        </Button>
                                    </div>
                                </form>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </>
    );
}
