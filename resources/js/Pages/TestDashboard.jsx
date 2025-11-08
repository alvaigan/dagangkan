import { Head } from '@inertiajs/react';
import Layout from '../Components/Layout';

export default function TestDashboard() {
    return (
        <Layout>
            <Head title="Test Dashboard" />
            <div className="space-y-6">
                <h1 className="text-3xl font-bold text-gray-900">Test Dashboard</h1>
                <p className="text-gray-600">Jika Anda melihat halaman ini, Layout sudah berfungsi!</p>
                <div className="bg-white p-6 rounded-lg shadow">
                    <h2 className="text-xl font-semibold mb-4">Test Card</h2>
                    <p>Konten test berhasil ditampilkan.</p>
                </div>
            </div>
        </Layout>
    );
}
