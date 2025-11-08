import { Head, useForm, Link } from '@inertiajs/react';
import { Card, CardContent, CardHeader, CardTitle } from '../../Components/ui/Card';
import { Button } from '../../Components/ui/Button';
import Navigation from '../../Components/Navigation';
import { useMemo } from 'react';

export default function Edit({ transaction, categories, products }) {
    const { data, setData, put, processing, errors } = useForm({
        type: transaction.type || 'income',
        amount: transaction.amount || '',
        description: transaction.description || '',
        category_id: transaction.category_id || '',
        product_id: transaction.product_id || '',
        transaction_date: transaction.transaction_date || new Date().toISOString().split('T')[0],
    });

    // Filter categories based on transaction type
    const filteredCategories = useMemo(() => {
        if (data.type === 'capital_injection') {
            return []; // No category for capital injection
        }
        const typeMap = {
            'income': 'income',
            'expense': 'expense'
        };
        return categories.filter(cat => cat.transaction_type === typeMap[data.type]);
    }, [categories, data.type]);

    const submit = (e) => {
        e.preventDefault();
        put(`/transactions/${transaction.id}`, {
            onSuccess: () => {
                // Form will redirect automatically via the controller
            }
        });
    };

    return (
        <>
            <Head title="Edit Transaksi" />
            <Navigation />
            <div className="min-h-screen bg-background">
                <div className="container mx-auto py-8 px-4">
                    <div className="mb-6">
                        <h1 className="text-3xl font-bold mb-2">Edit Transaksi</h1>
                        <p className="text-muted-foreground">
                            Perbarui detail transaksi
                        </p>
                    </div>

                    <Card className="max-w-2xl">
                        <CardHeader>
                            <CardTitle>Form Transaksi</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={submit} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium mb-2">
                                        Jenis Transaksi
                                    </label>
                                    <select
                                        value={data.type}
                                        onChange={(e) => setData('type', e.target.value)}
                                        className="w-full px-3 py-2 border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-ring"
                                    >
                                        <option value="income">Pemasukan</option>
                                        <option value="expense">Pengeluaran</option>
                                        <option value="capital_injection">Injeksi Modal</option>
                                    </select>
                                    {errors.type && (
                                        <p className="text-destructive text-sm mt-1">{errors.type}</p>
                                    )}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium mb-2">
                                        Jumlah (Rp)
                                    </label>
                                    <input
                                        type="number"
                                        value={data.amount}
                                        onChange={(e) => setData('amount', e.target.value)}
                                        placeholder="0"
                                        min="0"
                                        step="0.01"
                                        className="w-full px-3 py-2 border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-ring"
                                    />
                                    {errors.amount && (
                                        <p className="text-destructive text-sm mt-1">{errors.amount}</p>
                                    )}
                                </div>

                                {/* Category Dropdown - Only for income/expense */}
                                {data.type !== 'capital_injection' && (
                                    <div>
                                        <label className="block text-sm font-medium mb-2">
                                            Kategori {data.type === 'income' ? '(Opsional)' : ''}
                                        </label>
                                        <select
                                            value={data.category_id}
                                            onChange={(e) => setData('category_id', e.target.value)}
                                            className="w-full px-3 py-2 border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-ring"
                                        >
                                            <option value="">
                                                {filteredCategories.length === 0
                                                    ? 'Tidak ada kategori tersedia'
                                                    : 'Pilih Kategori'}
                                            </option>
                                            {filteredCategories.map((category) => (
                                                <option key={category.id} value={category.id}>
                                                    {category.name}
                                                </option>
                                            ))}
                                        </select>
                                        {errors.category_id && (
                                            <p className="text-destructive text-sm mt-1">{errors.category_id}</p>
                                        )}
                                        <p className="text-xs text-muted-foreground mt-1">
                                            {data.type === 'income' ? 'Kategori Pemasukan' : 'Kategori Pengeluaran'}
                                        </p>
                                    </div>
                                )}

                                {/* Product Dropdown - Optional */}
                                <div>
                                    <label className="block text-sm font-medium mb-2">
                                        Produk (Opsional)
                                    </label>
                                    <select
                                        value={data.product_id}
                                        onChange={(e) => setData('product_id', e.target.value)}
                                        className="w-full px-3 py-2 border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-ring"
                                    >
                                        <option value="">Pilih Produk (Opsional)</option>
                                        {products.map((product) => (
                                            <option key={product.id} value={product.id}>
                                                {product.product_code} - {product.name}
                                                {product.unit ? ` (${product.unit})` : ''}
                                            </option>
                                        ))}
                                    </select>
                                    {errors.product_id && (
                                        <p className="text-destructive text-sm mt-1">{errors.product_id}</p>
                                    )}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium mb-2">
                                        Tanggal Transaksi
                                    </label>
                                    <input
                                        type="date"
                                        value={data.transaction_date}
                                        onChange={(e) => setData('transaction_date', e.target.value)}
                                        className="w-full px-3 py-2 border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-ring"
                                    />
                                    {errors.transaction_date && (
                                        <p className="text-destructive text-sm mt-1">{errors.transaction_date}</p>
                                    )}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium mb-2">
                                        Deskripsi
                                    </label>
                                    <textarea
                                        value={data.description}
                                        onChange={(e) => setData('description', e.target.value)}
                                        placeholder="Deskripsi transaksi..."
                                        rows={3}
                                        className="w-full px-3 py-2 border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-ring"
                                    />
                                    {errors.description && (
                                        <p className="text-destructive text-sm mt-1">{errors.description}</p>
                                    )}
                                </div>

                                <div className="flex gap-4 pt-4">
                                    <Button type="submit" disabled={processing}>
                                        {processing ? 'Menyimpan...' : 'Perbarui Transaksi'}
                                    </Button>
                                    <Link href="/transactions">
                                        <Button type="button" variant="outline">
                                            Batal
                                        </Button>
                                    </Link>
                                </div>
                            </form>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </>
    );
}
