import { Head, Link, useForm } from '@inertiajs/react';
import { Card, CardContent, CardHeader, CardTitle } from '../../Components/ui/Card';
import { Button } from '../../Components/ui/Button';
import { ArrowLeft, Calendar, DollarSign, FileText, Tag, Trash2, Edit } from 'lucide-react';
import Navigation from '../../Components/Navigation';
import { useState } from 'react';

export default function Show({ transaction }) {
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const { delete: destroy, processing } = useForm();

    const handleDelete = () => {
        if (window.confirm('Apakah Anda yakin ingin menghapus transaksi ini? Tindakan ini tidak dapat dibatalkan.')) {
            destroy(`/transactions/${transaction.id}`, {
                onSuccess: () => {
                    // Will redirect via controller
                }
            });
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

    const formatDateTime = (date) => {
        return new Date(date).toLocaleDateString('id-ID', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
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
            income: 'text-green-600 bg-green-50 border-green-200',
            expense: 'text-red-600 bg-red-50 border-red-200',
            capital_injection: 'text-blue-600 bg-blue-50 border-blue-200',
        };
        return colors[type] || 'text-gray-600 bg-gray-50 border-gray-200';
    };

    return (
        <>
            <Head title={`Detail Transaksi #${transaction.id}`} />
            <Navigation />
            <div className="min-h-screen bg-background">
                <div className="container mx-auto py-8 px-4">
                    <div className="mb-6">
                        <Link href="/transactions" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-4">
                            <ArrowLeft className="h-4 w-4" />
                            Kembali ke Daftar Transaksi
                        </Link>
                        <h1 className="text-3xl font-bold mb-2">Detail Transaksi</h1>
                        <p className="text-muted-foreground">
                            Informasi lengkap transaksi #{transaction.id}
                        </p>
                    </div>

                    <div className="max-w-2xl">
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <DollarSign className="h-5 w-5" />
                                    Informasi Transaksi
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                {/* Transaction Code */}
                                {transaction.transaction_code && (
                                    <div className="flex items-center justify-between">
                                        <span className="font-medium">Kode Transaksi:</span>
                                        <span className="text-lg font-mono font-semibold text-gray-900 bg-gray-100 px-3 py-1 rounded">
                                            {transaction.transaction_code}
                                        </span>
                                    </div>
                                )}

                                {/* Transaction Type */}
                                <div className="flex items-center justify-between">
                                    <span className="font-medium">Jenis Transaksi:</span>
                                    <span className={`px-3 py-1 rounded-full text-sm font-medium border ${getTypeColor(transaction.type)}`}>
                                        {getTypeLabel(transaction.type)}
                                    </span>
                                </div>

                                {/* Amount */}
                                <div className="flex items-center justify-between">
                                    <span className="font-medium">Jumlah:</span>
                                    <span className="text-2xl font-bold">
                                        {formatCurrency(transaction.amount)}
                                    </span>
                                </div>

                                {/* Category */}
                                {transaction.category && (
                                    <div className="flex items-center justify-between">
                                        <span className="font-medium flex items-center gap-2">
                                            <Tag className="h-4 w-4" />
                                            Kategori:
                                        </span>
                                        <span className="bg-muted px-2 py-1 rounded text-sm">
                                            {transaction.category.name}
                                        </span>
                                    </div>
                                )}

                                {/* Product */}
                                {transaction.product && (
                                    <div className="border-t pt-4">
                                        <div className="flex items-center gap-2 mb-3">
                                            <span className="text-lg font-semibold">📦 Informasi Produk</span>
                                        </div>
                                        <div className="bg-blue-50 p-4 rounded-lg space-y-3">
                                            <div className="flex items-center justify-between">
                                                <span className="font-medium">Kode Produk:</span>
                                                <span className="font-mono font-semibold">{transaction.product.product_code}</span>
                                            </div>
                                            <div className="flex items-center justify-between">
                                                <span className="font-medium">Nama Produk:</span>
                                                <span className="font-semibold">{transaction.product.name}</span>
                                            </div>
                                            {transaction.product.unit && (
                                                <div className="flex items-center justify-between">
                                                    <span className="font-medium">Satuan:</span>
                                                    <span>{transaction.product.unit}</span>
                                                </div>
                                            )}
                                            {transaction.product.cost_price && (
                                                <div className="flex items-center justify-between">
                                                    <span className="font-medium">Harga Modal:</span>
                                                    <span>{formatCurrency(transaction.product.cost_price)}</span>
                                                </div>
                                            )}
                                            {transaction.product.selling_price && (
                                                <div className="flex items-center justify-between">
                                                    <span className="font-medium">Harga Jual:</span>
                                                    <span>{formatCurrency(transaction.product.selling_price)}</span>
                                                </div>
                                            )}
                                            {transaction.product.profit_per_unit !== null && (
                                                <div className="flex items-center justify-between">
                                                    <span className="font-medium">Keuntungan per Unit:</span>
                                                    <span className={`font-semibold ${
                                                        transaction.product.profit_per_unit >= 0 ? 'text-green-600' : 'text-red-600'
                                                    }`}>
                                                        {formatCurrency(transaction.product.profit_per_unit)}
                                                    </span>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                )}

                                {/* Transaction Date */}
                                <div className="flex items-center justify-between">
                                    <span className="font-medium flex items-center gap-2">
                                        <Calendar className="h-4 w-4" />
                                        Tanggal Transaksi:
                                    </span>
                                    <span>{formatDate(transaction.transaction_date)}</span>
                                </div>

                                {/* Description */}
                                <div>
                                    <span className="font-medium flex items-center gap-2 mb-2">
                                        <FileText className="h-4 w-4" />
                                        Deskripsi:
                                    </span>
                                    <div className="bg-muted p-3 rounded-lg">
                                        {transaction.description || 'Tidak ada deskripsi'}
                                    </div>
                                </div>

                                {/* Processing Status */}
                                <div className="flex items-center justify-between">
                                    <span className="font-medium">Status Cutoff:</span>
                                    <span className={`px-2 py-1 rounded text-sm ${
                                        transaction.is_cutoff_processed
                                            ? 'bg-green-100 text-green-800'
                                            : 'bg-yellow-100 text-yellow-800'
                                    }`}>
                                        {transaction.is_cutoff_processed ? 'Sudah Diproses' : 'Belum Diproses'}
                                    </span>
                                </div>

                                {/* Created At */}
                                <div className="flex items-center justify-between text-sm text-muted-foreground">
                                    <span>Dibuat:</span>
                                    <span>{formatDateTime(transaction.created_at)}</span>
                                </div>

                                {/* Updated At */}
                                {transaction.updated_at !== transaction.created_at && (
                                    <div className="flex items-center justify-between text-sm text-muted-foreground">
                                        <span>Diperbarui:</span>
                                        <span>{formatDateTime(transaction.updated_at)}</span>
                                    </div>
                                )}
                            </CardContent>
                        </Card>

                        {/* Actions */}
                        <div className="mt-6 flex gap-4">
                            <Link href={`/transactions/${transaction.id}/edit`}>
                                <Button variant="default">
                                    <Edit className="h-4 w-4 mr-2" />
                                    Edit Transaksi
                                </Button>
                            </Link>
                            <Button
                                variant="destructive"
                                onClick={handleDelete}
                                disabled={processing}
                            >
                                <Trash2 className="h-4 w-4 mr-2" />
                                {processing ? 'Menghapus...' : 'Hapus Transaksi'}
                            </Button>
                            <Link href="/transactions">
                                <Button variant="outline">
                                    Kembali ke Daftar
                                </Button>
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
