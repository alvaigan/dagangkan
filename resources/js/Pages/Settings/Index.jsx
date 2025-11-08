import { Head, Link } from '@inertiajs/react';
import Layout from '@/Components/Layout';
import Breadcrumbs from '@/Components/Breadcrumbs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/Card';
import { Settings, Tags, Building, Package, Users, PieChart, Calculator } from 'lucide-react';

export default function SettingsIndex() {
    const settingsMenus = [
        {
            title: 'Kategori Transaksi',
            description: 'Kelola kategori produk dan transaksi untuk organisasi yang lebih baik',
            icon: Tags,
            href: '/settings/categories',
            color: 'text-blue-600',
            bgColor: 'bg-blue-100',
        },
        {
            title: 'Produk',
            description: 'Kelola data produk, harga modal, harga jual, dan keuntungan per unit',
            icon: Package,
            href: '/settings/products',
            color: 'text-green-600',
            bgColor: 'bg-green-100',
        },
        {
            title: 'Penerima Fee',
            description: 'Kelola data petugas yang menerima fee dari profit penjualan produk',
            icon: Users,
            href: '/settings/fee-recipients',
            color: 'text-purple-600',
            bgColor: 'bg-purple-100',
        },
        {
            title: 'Profit Sharing',
            description: 'Atur persentase pembagian profit antara fee petugas dan perusahaan',
            icon: PieChart,
            href: '/settings/profit-sharing',
            color: 'text-orange-600',
            bgColor: 'bg-orange-100',
        },
    ];

    const breadcrumbItems = [
        { label: 'Pengaturan' }
    ];

    return (
        <Layout>
            <Head title="Pengaturan" />

            <div className="space-y-6">
                <Breadcrumbs items={breadcrumbItems} />

                <div className="flex items-center space-x-3">
                    <div className="p-2 bg-gray-100 rounded-lg">
                        <Settings className="h-6 w-6 text-gray-600" />
                    </div>
                    <div>
                        <h1 className="text-3xl font-bold mb-2">Pengaturan</h1>
                        <p className="text-gray-600">Kelola konfigurasi dan pengaturan aplikasi</p>
                    </div>
                </div>

                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {settingsMenus.map((menu, index) => {
                        const Icon = menu.icon;
                        return (
                            <Link
                                key={index}
                                href={menu.href}
                                className="block transition-transform hover:scale-105"
                            >
                                <Card className="h-full hover:shadow-lg transition-shadow">
                                    <CardHeader className="space-y-4">
                                        <div className={`w-12 h-12 rounded-lg ${menu.bgColor} flex items-center justify-center`}>
                                            <Icon className={`h-6 w-6 ${menu.color}`} />
                                        </div>
                                        <div>
                                            <CardTitle className="text-lg">{menu.title}</CardTitle>
                                            <CardDescription className="mt-2">
                                                {menu.description}
                                            </CardDescription>
                                        </div>
                                    </CardHeader>
                                </Card>
                            </Link>
                        );
                    })}
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center space-x-2">
                            <Building className="h-5 w-5" />
                            <span>Informasi Aplikasi</span>
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <p className="text-sm font-medium text-gray-500">Nama Aplikasi</p>
                                <p className="text-lg font-semibold">Dagangkan</p>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-gray-500">Versi</p>
                                <p className="text-lg font-semibold">1.0.0</p>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-gray-500">Framework</p>
                                <p className="text-lg font-semibold">Laravel + React + Inertia.js</p>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-gray-500">Database</p>
                                <p className="text-lg font-semibold">SQLite</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </Layout>
    );
}
