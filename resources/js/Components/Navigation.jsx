import { Link } from '@inertiajs/react';
import { Home, Receipt, Settings, PieChart, Users } from 'lucide-react';

export default function Navigation() {
    return (
        <nav className="bg-white border-b border-gray-200">
            <div className="container mx-auto px-4">
                <div className="flex items-center justify-between h-16">
                    <div className="flex items-center space-x-8">
                        <Link href="/" className="text-xl font-bold text-blue-600">
                            Dagangkan
                        </Link>

                        <div className="hidden md:flex items-center space-x-6">
                            <Link
                                href="/"
                                className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
                            >
                                <Home className="h-4 w-4" />
                                Dashboard
                            </Link>
                            <Link
                                href="/transactions"
                                className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
                            >
                                <Receipt className="h-4 w-4" />
                                Transaksi
                            </Link>
                            <Link
                                href="/cutoff"
                                className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
                            >
                                <PieChart className="h-4 w-4" />
                                Cutoff
                            </Link>
                            <Link
                                href="/investors"
                                className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
                            >
                                <Users className="h-4 w-4" />
                                Investor
                            </Link>
                            <Link
                                href="/settings"
                                className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
                            >
                                <Settings className="h-4 w-4" />
                                Pengaturan
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </nav>
    );
}
