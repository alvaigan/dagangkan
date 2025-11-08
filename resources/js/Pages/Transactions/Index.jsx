import { Head, Link, useForm, router } from '@inertiajs/react';
import { Card, CardContent, CardHeader, CardTitle } from '../../Components/ui/Card';
import { Button } from '../../Components/ui/Button';
import { Plus, Eye, Edit, Trash2, Download, Search, Filter, X } from 'lucide-react';
import Navigation from '../../Components/Navigation';
import { useState, useEffect } from 'react';

export default function Index({ transactions, filters }) {
    const { delete: destroy } = useForm();
    const [search, setSearch] = useState(filters?.search || '');
    const [startDate, setStartDate] = useState(filters?.start_date || '');
    const [endDate, setEndDate] = useState(filters?.end_date || '');
    const [type, setType] = useState(filters?.type || '');
    const [showFilters, setShowFilters] = useState(false);

    // Debounce search
    useEffect(() => {
        const timer = setTimeout(() => {
            handleFilter();
        }, 500);

        return () => clearTimeout(timer);
    }, [search]);

    const handleFilter = () => {
        const params = {};
        if (search) params.search = search;
        if (startDate) params.start_date = startDate;
        if (endDate) params.end_date = endDate;
        if (type) params.type = type;

        router.get('/transactions', params, {
            preserveState: true,
            preserveScroll: true,
        });
    };

    const clearFilters = () => {
        setSearch('');
        setStartDate('');
        setEndDate('');
        setType('');
        router.get('/transactions');
    };

    const handleExport = () => {
        const params = new URLSearchParams();
        if (search) params.append('search', search);
        if (startDate) params.append('start_date', startDate);
        if (endDate) params.append('end_date', endDate);
        if (type) params.append('type', type);

        window.location.href = `/transactions/export?${params.toString()}`;
    };

    const handleDelete = (transactionId) => {
        if (window.confirm('Apakah Anda yakin ingin menghapus transaksi ini?')) {
            destroy(`/transactions/${transactionId}`);
        }
    };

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

    const getTypeLabel = (type) => {
        const types = {
            income: 'Pemasukan',
            expense: 'Pengeluaran',
            capital_injection: 'Injeksi Modal',
        };
        return types[type] || type;
    };

    const getTypeColor = (type) => {
        const colors = {
            income: 'text-green-600 bg-green-50',
            expense: 'text-red-600 bg-red-50',
            capital_injection: 'text-blue-600 bg-blue-50',
        };
        return colors[type] || 'text-gray-600 bg-gray-50';
    };

    return (
        <>
            <Head title="Daftar Transaksi" />
            <Navigation />
            <div className="min-h-screen bg-background">
                <div className="container mx-auto py-8 px-4">
                    <div className="flex justify-between items-center mb-6">
                        <div>
                            <h1 className="text-3xl font-bold mb-2">Daftar Transaksi</h1>
                            <p className="text-muted-foreground">
                                Kelola semua transaksi bisnis Anda
                            </p>
                        </div>
                        <div className="flex gap-2">
                            <Button
                                variant="outline"
                                onClick={handleExport}
                                className="flex items-center gap-2"
                            >
                                <Download className="h-4 w-4" />
                                Export Excel
                            </Button>
                            <Link href="/transactions/create">
                                <Button className="flex items-center gap-2">
                                    <Plus className="h-4 w-4" />
                                    Tambah Transaksi
                                </Button>
                            </Link>
                        </div>
                    </div>

                    {/* Filters */}
                    <Card className="mb-4">
                        <CardContent className="pt-6">
                            <div className="space-y-4">
                                {/* Search */}
                                <div className="relative">
                                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                    <input
                                        type="text"
                                        placeholder="Cari kode transaksi atau deskripsi..."
                                        value={search}
                                        onChange={(e) => setSearch(e.target.value)}
                                        className="w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                                    />
                                </div>

                                {/* Toggle Advanced Filters */}
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => setShowFilters(!showFilters)}
                                    className="flex items-center gap-2"
                                >
                                    <Filter className="h-4 w-4" />
                                    {showFilters ? 'Sembunyikan' : 'Tampilkan'} Filter Lanjutan
                                </Button>

                                {/* Advanced Filters */}
                                {showFilters && (
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t">
                                        <div>
                                            <label className="block text-sm font-medium mb-2">
                                                Tanggal Mulai
                                            </label>
                                            <input
                                                type="date"
                                                value={startDate}
                                                onChange={(e) => setStartDate(e.target.value)}
                                                onBlur={handleFilter}
                                                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium mb-2">
                                                Tanggal Akhir
                                            </label>
                                            <input
                                                type="date"
                                                value={endDate}
                                                onChange={(e) => setEndDate(e.target.value)}
                                                onBlur={handleFilter}
                                                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium mb-2">
                                                Tipe Transaksi
                                            </label>
                                            <select
                                                value={type}
                                                onChange={(e) => {
                                                    setType(e.target.value);
                                                    setTimeout(handleFilter, 100);
                                                }}
                                                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                                            >
                                                <option value="">Semua Tipe</option>
                                                <option value="income">Pemasukan</option>
                                                <option value="expense">Pengeluaran</option>
                                                <option value="capital_injection">Injeksi Modal</option>
                                            </select>
                                        </div>
                                    </div>
                                )}

                                {/* Clear Filters */}
                                {(search || startDate || endDate || type) && (
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={clearFilters}
                                        className="flex items-center gap-2 text-muted-foreground"
                                    >
                                        <X className="h-4 w-4" />
                                        Hapus Semua Filter
                                    </Button>
                                )}
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Transaksi Terbaru</CardTitle>
                        </CardHeader>
                        <CardContent>
                            {transactions.data && transactions.data.length > 0 ? (
                                <div className="space-y-4">
                                    {transactions.data.map((transaction) => (
                                        <div
                                            key={transaction.id}
                                            className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50"
                                        >
                                            <div className="flex-1">
                                                <div className="flex items-center gap-3 mb-2">
                                                    {transaction.transaction_code && (
                                                        <span className="text-xs font-mono font-medium text-gray-700 bg-gray-100 px-2 py-1 rounded">
                                                            {transaction.transaction_code}
                                                        </span>
                                                    )}
                                                    <span
                                                        className={`px-2 py-1 rounded-full text-xs font-medium ${getTypeColor(
                                                            transaction.type
                                                        )}`}
                                                    >
                                                        {getTypeLabel(transaction.type)}
                                                    </span>
                                                    {transaction.category && (
                                                        <span className="text-xs text-muted-foreground">
                                                            {transaction.category.name}
                                                        </span>
                                                    )}
                                                    {transaction.product && (
                                                        <span className="text-xs text-blue-600 bg-blue-50 px-2 py-1 rounded">
                                                            📦 {transaction.product.name}
                                                        </span>
                                                    )}
                                                    {transaction.is_in_cutoff && (
                                                        <span className="text-xs text-purple-600 bg-purple-50 px-2 py-1 rounded font-medium">
                                                            ✓ Sudah Di-Cutoff
                                                        </span>
                                                    )}
                                                </div>
                                                <div className="font-medium text-foreground mb-1">
                                                    {formatCurrency(transaction.amount)}
                                                </div>
                                                <div className="text-sm text-muted-foreground">
                                                    {transaction.description || 'Tidak ada deskripsi'}
                                                </div>
                                                <div className="text-xs text-muted-foreground mt-1">
                                                    {formatDate(transaction.transaction_date)}
                                                </div>
                                            </div>
                                            <div className="flex gap-2">
                                                <Link href={`/transactions/${transaction.id}`}>
                                                    <Button variant="outline" size="sm">
                                                        <Eye className="h-4 w-4" />
                                                    </Button>
                                                </Link>
                                                <Link href={`/transactions/${transaction.id}/edit`}>
                                                    <Button variant="outline" size="sm">
                                                        <Edit className="h-4 w-4" />
                                                    </Button>
                                                </Link>
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={() => handleDelete(transaction.id)}
                                                    className="text-red-600 hover:text-red-700 hover:bg-red-50"
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center py-8 text-muted-foreground">
                                    <div className="mb-4">
                                        <Eye className="h-12 w-12 mx-auto mb-4 text-muted-foreground/50" />
                                    </div>
                                    <p className="mb-4">Belum ada transaksi.</p>
                                    <Link href="/transactions/create">
                                        <Button>
                                            <Plus className="h-4 w-4 mr-2" />
                                            Tambah Transaksi Pertama
                                        </Button>
                                    </Link>
                                </div>
                            )}

                            {/* Pagination */}
                            {transactions.links && transactions.links.length > 3 && (
                                <div className="flex justify-center mt-6 space-x-2">
                                    {transactions.links.map((link, index) => (
                                        <Link
                                            key={index}
                                            href={link.url || '#'}
                                            className={`px-3 py-2 text-sm rounded ${
                                                link.active
                                                    ? 'bg-primary text-primary-foreground'
                                                    : 'bg-muted text-muted-foreground hover:bg-muted/80'
                                            } ${!link.url ? 'cursor-not-allowed opacity-50' : ''}`}
                                            dangerouslySetInnerHTML={{ __html: link.label }}
                                        />
                                    ))}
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
