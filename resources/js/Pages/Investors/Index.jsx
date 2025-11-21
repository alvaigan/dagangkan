import { Head, Link, router } from '@inertiajs/react';
import { Card, CardContent, CardHeader, CardTitle } from '../../Components/ui/Card';
import { Button } from '../../Components/ui/Button';
import { Plus, Edit, Eye, Download, Users, TrendingUp, DollarSign, AlertCircle } from 'lucide-react';
import Navigation from '../../Components/Navigation';

export default function Index({ investors, summary }) {
    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0,
        }).format(amount);
    };

    const formatDate = (date) => {
        return new Date(date).toLocaleDateString('id-ID', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        });
    };

    const handleExport = () => {
        window.location.href = '/investors/export';
    };

    const toggleStatus = (investorId) => {
        if (confirm('Apakah Anda yakin ingin mengubah status investor ini?')) {
            router.patch(`/investors/${investorId}/toggle-status`);
        }
    };

    return (
        <>
            <Head title="Daftar Investor" />
            <Navigation />
            <div className="min-h-screen bg-background">
                <div className="container mx-auto py-8 px-4">
                    {/* Header */}
                    <div className="flex justify-between items-center mb-6">
                        <div>
                            <h1 className="text-3xl font-bold mb-2">Daftar Investor</h1>
                            <p className="text-muted-foreground">
                                Kelola investor dan distribusi profit
                            </p>
                        </div>
                        <div className="flex gap-2">
                            <Button
                                variant="outline"
                                onClick={handleExport}
                                className="flex items-center gap-2"
                            >
                                <Download className="h-4 w-4" />
                                Export
                            </Button>
                            <Link href="/investors/create">
                                <Button className="flex items-center gap-2">
                                    <Plus className="h-4 w-4" />
                                    Tambah Investor
                                </Button>
                            </Link>
                        </div>
                    </div>

                    {/* Percentage Validation Alert */}
                    {!summary.percentage_valid && (
                        <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg flex items-start gap-3">
                            <AlertCircle className="h-5 w-5 text-yellow-600 mt-0.5" />
                            <div>
                                <h3 className="font-medium text-yellow-900">
                                    Total Persentase Profit Share: {summary.total_percentage}%
                                </h3>
                                <p className="text-sm text-yellow-700 mt-1">
                                    Total persentase profit share semua investor aktif harus 100%.
                                    {summary.total_percentage < 100
                                        ? ` Kurang ${100 - summary.total_percentage}%`
                                        : ` Kelebihan ${summary.total_percentage - 100}%`
                                    }
                                </p>
                            </div>
                        </div>
                    )}

                    {summary.percentage_valid && summary.total_percentage === 100 && (
                        <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg flex items-start gap-3">
                            <AlertCircle className="h-5 w-5 text-green-600 mt-0.5" />
                            <div>
                                <h3 className="font-medium text-green-900">
                                    Total Persentase Profit Share: 100% ✓
                                </h3>
                                <p className="text-sm text-green-700 mt-1">
                                    Distribusi profit share sudah sesuai.
                                </p>
                            </div>
                        </div>
                    )}

                    {/* Summary Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                        <Card>
                            <CardContent className="pt-6">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm text-muted-foreground">Total Investor Aktif</p>
                                        <p className="text-2xl font-bold">{summary.active_investors}</p>
                                    </div>
                                    <div className="h-12 w-12 bg-blue-100 rounded-full flex items-center justify-center">
                                        <Users className="h-6 w-6 text-blue-600" />
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardContent className="pt-6">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm text-muted-foreground">Total Investasi</p>
                                        <p className="text-2xl font-bold">{formatCurrency(summary.total_investment)}</p>
                                    </div>
                                    <div className="h-12 w-12 bg-green-100 rounded-full flex items-center justify-center">
                                        <DollarSign className="h-6 w-6 text-green-600" />
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardContent className="pt-6">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm text-muted-foreground">Total Return</p>
                                        <p className="text-2xl font-bold">{formatCurrency(summary.total_returns)}</p>
                                    </div>
                                    <div className="h-12 w-12 bg-purple-100 rounded-full flex items-center justify-center">
                                        <TrendingUp className="h-6 w-6 text-purple-600" />
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardContent className="pt-6">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm text-muted-foreground">Return Pending</p>
                                        <p className="text-2xl font-bold">{formatCurrency(summary.pending_returns)}</p>
                                    </div>
                                    <div className="h-12 w-12 bg-orange-100 rounded-full flex items-center justify-center">
                                        <AlertCircle className="h-6 w-6 text-orange-600" />
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Investors Table */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Daftar Investor</CardTitle>
                        </CardHeader>
                        <CardContent>
                            {investors && investors.length > 0 ? (
                                <div className="overflow-x-auto">
                                    <table className="w-full">
                                        <thead>
                                            <tr className="border-b">
                                                <th className="text-left py-3 px-4 font-medium text-muted-foreground">Nama</th>
                                                <th className="text-left py-3 px-4 font-medium text-muted-foreground">Kontak</th>
                                                <th className="text-right py-3 px-4 font-medium text-muted-foreground">Investasi</th>
                                                <th className="text-center py-3 px-4 font-medium text-muted-foreground">Profit Share</th>
                                                <th className="text-right py-3 px-4 font-medium text-muted-foreground">Total Return</th>
                                                <th className="text-center py-3 px-4 font-medium text-muted-foreground">Status</th>
                                                <th className="text-center py-3 px-4 font-medium text-muted-foreground">Aksi</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {investors.map((investor) => {
                                                const returns = investor.returns?.[0] || {};
                                                const totalReturns = returns.total_returns || 0;
                                                const pendingReturns = returns.pending_returns || 0;

                                                return (
                                                    <tr key={investor.id} className="border-b hover:bg-muted/50">
                                                        <td className="py-3 px-4">
                                                            <div>
                                                                <div className="font-medium">{investor.name}</div>
                                                                <div className="text-sm text-muted-foreground">
                                                                    Sejak {formatDate(investor.investment_date)}
                                                                </div>
                                                            </div>
                                                        </td>
                                                        <td className="py-3 px-4">
                                                            <div className="text-sm">
                                                                {investor.email && (
                                                                    <div className="text-muted-foreground">{investor.email}</div>
                                                                )}
                                                                {investor.phone && (
                                                                    <div className="text-muted-foreground">{investor.phone}</div>
                                                                )}
                                                                {!investor.email && !investor.phone && (
                                                                    <span className="text-muted-foreground">-</span>
                                                                )}
                                                            </div>
                                                        </td>
                                                        <td className="py-3 px-4 text-right font-medium">
                                                            {formatCurrency(investor.investment_amount)}
                                                        </td>
                                                        <td className="py-3 px-4 text-center">
                                                            <span className="inline-block px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-medium">
                                                                {investor.profit_share_percentage}%
                                                            </span>
                                                        </td>
                                                        <td className="py-3 px-4 text-right">
                                                            <div className="font-medium">{formatCurrency(totalReturns)}</div>
                                                            {pendingReturns > 0 && (
                                                                <div className="text-xs text-orange-600">
                                                                    Pending: {formatCurrency(pendingReturns)}
                                                                </div>
                                                            )}
                                                        </td>
                                                        <td className="py-3 px-4 text-center">
                                                            <button
                                                                onClick={() => toggleStatus(investor.id)}
                                                                className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${
                                                                    investor.status === 'active'
                                                                        ? 'bg-green-100 text-green-700'
                                                                        : 'bg-gray-100 text-gray-700'
                                                                }`}
                                                            >
                                                                {investor.status === 'active' ? 'Aktif' : 'Tidak Aktif'}
                                                            </button>
                                                        </td>
                                                        <td className="py-3 px-4">
                                                            <div className="flex gap-2 justify-center">
                                                                <Link href={`/investors/${investor.id}`}>
                                                                    <Button variant="outline" size="sm">
                                                                        <Eye className="h-4 w-4" />
                                                                    </Button>
                                                                </Link>
                                                                <Link href={`/investors/${investor.id}/edit`}>
                                                                    <Button variant="outline" size="sm">
                                                                        <Edit className="h-4 w-4" />
                                                                    </Button>
                                                                </Link>
                                                            </div>
                                                        </td>
                                                    </tr>
                                                );
                                            })}
                                        </tbody>
                                    </table>
                                </div>
                            ) : (
                                <div className="text-center py-12">
                                    <Users className="h-16 w-16 mx-auto mb-4 text-muted-foreground/50" />
                                    <p className="text-muted-foreground mb-4">Belum ada investor.</p>
                                    <Link href="/investors/create">
                                        <Button>
                                            <Plus className="h-4 w-4 mr-2" />
                                            Tambah Investor Pertama
                                        </Button>
                                    </Link>
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    <div className="mt-6">
                        <Link href="/">
                            <Button variant="outline">
                                Kembali ke Dashboard
                            </Button>
                        </Link>
                    </div>
                </div>
            </div>
        </>
    );
}
