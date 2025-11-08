import React from 'react';
import { Dialog, Transition } from '@headlessui/react';
import { Fragment } from 'react';
import { ExclamationTriangleIcon } from '@heroicons/react/24/outline';

export default function DeleteCutoffModal({
    isOpen,
    onClose,
    onConfirm,
    cutoffPeriod,
    isDeleting = false
}) {
    if (!cutoffPeriod) return null;

    // Calculate impact
    const totalModalKembali = cutoffPeriod.calculations?.reduce((sum, calc) =>
        sum + parseFloat(calc.capital_amount || 0), 0) || 0;

    const totalCompanyCash = cutoffPeriod.calculations?.reduce((sum, calc) =>
        sum + (parseFloat(calc.company_amount || 0) * cutoffPeriod.company_cash_percentage / 100), 0) || 0;

    const totalImpact = totalModalKembali + totalCompanyCash;

    const totalManagementFee = cutoffPeriod.calculations?.reduce((sum, calc) =>
        sum + parseFloat(calc.fee_amount || 0), 0) || 0;

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
        }).format(amount);
    };

    const formatDate = (date) => {
        return new Date(date).toLocaleDateString('id-ID', {
            day: '2-digit',
            month: 'long',
            year: 'numeric'
        });
    };

    return (
        <Transition appear show={isOpen} as={Fragment}>
            <Dialog as="div" className="relative z-50" onClose={onClose}>
                <Transition.Child
                    as={Fragment}
                    enter="ease-out duration-300"
                    enterFrom="opacity-0"
                    enterTo="opacity-100"
                    leave="ease-in duration-200"
                    leaveFrom="opacity-100"
                    leaveTo="opacity-0"
                >
                    <div className="fixed inset-0 bg-black bg-opacity-25" />
                </Transition.Child>

                <div className="fixed inset-0 overflow-y-auto">
                    <div className="flex min-h-full items-center justify-center p-4 text-center">
                        <Transition.Child
                            as={Fragment}
                            enter="ease-out duration-300"
                            enterFrom="opacity-0 scale-95"
                            enterTo="opacity-100 scale-100"
                            leave="ease-in duration-200"
                            leaveFrom="opacity-100 scale-100"
                            leaveTo="opacity-0 scale-95"
                        >
                            <Dialog.Panel className="w-full max-w-2xl transform overflow-hidden rounded-2xl bg-white p-6 text-left align-middle shadow-xl transition-all">
                                <div className="flex items-start mb-4">
                                    <div className="flex-shrink-0">
                                        <ExclamationTriangleIcon className="h-10 w-10 text-red-600" />
                                    </div>
                                    <div className="ml-4 flex-1">
                                        <Dialog.Title
                                            as="h3"
                                            className="text-xl font-semibold leading-6 text-gray-900"
                                        >
                                            Konfirmasi Hapus Cutoff
                                        </Dialog.Title>
                                        <p className="text-sm text-gray-500 mt-1">
                                            Tindakan ini akan mengembalikan semua data ke kondisi sebelum cutoff dilakukan.
                                        </p>
                                    </div>
                                </div>

                                <div className="mt-4 bg-gray-50 rounded-lg p-4 border border-gray-200">
                                    <h4 className="font-medium text-gray-900 mb-3">📋 Detail Cutoff</h4>
                                    <div className="space-y-2 text-sm">
                                        <div className="flex justify-between">
                                            <span className="text-gray-600">Periode:</span>
                                            <span className="font-medium text-gray-900">
                                                {formatDate(cutoffPeriod.start_date)} - {formatDate(cutoffPeriod.end_date)}
                                            </span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-gray-600">Jumlah Perhitungan:</span>
                                            <span className="font-medium text-gray-900">
                                                {cutoffPeriod.calculations?.length || 0} produk
                                            </span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-gray-600">Jumlah Modal Balance:</span>
                                            <span className="font-medium text-gray-900">
                                                {cutoffPeriod.capital_balances?.length || 0} record
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                <div className="mt-4 bg-yellow-50 rounded-lg p-4 border border-yellow-200">
                                    <h4 className="font-medium text-yellow-900 mb-3">⚠️ Yang Akan Terjadi:</h4>
                                    <div className="space-y-3 text-sm">
                                        <div className="flex items-start">
                                            <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-yellow-200 text-yellow-800 text-xs font-medium mr-2">1</span>
                                            <div className="flex-1">
                                                <p className="text-yellow-900">
                                                    <strong>{cutoffPeriod.calculations?.length || 0}</strong> Cutoff Calculations akan dihapus
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex items-start">
                                            <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-yellow-200 text-yellow-800 text-xs font-medium mr-2">2</span>
                                            <div className="flex-1">
                                                <p className="text-yellow-900">
                                                    <strong>{cutoffPeriod.capital_balances?.length || 0}</strong> Capital Balances akan dihapus
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex items-start">
                                            <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-yellow-200 text-yellow-800 text-xs font-medium mr-2">3</span>
                                            <div className="flex-1">
                                                <p className="text-yellow-900">
                                                    Transaksi income pada periode ini akan di-reset <strong>(is_cutoff_processed = false)</strong>
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex items-start">
                                            <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-yellow-200 text-yellow-800 text-xs font-medium mr-2">4</span>
                                            <div className="flex-1">
                                                <p className="text-yellow-900">
                                                    Cash Balance akan dikurangi <strong className="text-red-700">{formatCurrency(totalImpact)}</strong>
                                                </p>
                                                <div className="ml-4 mt-1 text-xs text-yellow-700">
                                                    <div>• Modal Kembali: {formatCurrency(totalModalKembali)}</div>
                                                    <div>• Kas Perusahaan: {formatCurrency(totalCompanyCash)}</div>
                                                </div>
                                            </div>
                                        </div>
                                        {totalManagementFee > 0 && (
                                            <div className="flex items-start">
                                                <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-yellow-200 text-yellow-800 text-xs font-medium mr-2">5</span>
                                                <div className="flex-1">
                                                    <p className="text-yellow-900">
                                                        Management Fee Balance akan dikurangi <strong className="text-red-700">{formatCurrency(totalManagementFee)}</strong>
                                                    </p>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                <div className="mt-6 bg-red-50 rounded-lg p-4 border border-red-200">
                                    <div className="flex">
                                        <div className="flex-shrink-0">
                                            <ExclamationTriangleIcon className="h-5 w-5 text-red-600" />
                                        </div>
                                        <div className="ml-3">
                                            <h3 className="text-sm font-medium text-red-800">
                                                Perhatian!
                                            </h3>
                                            <div className="mt-2 text-sm text-red-700">
                                                <ul className="list-disc pl-5 space-y-1">
                                                    <li>Tindakan ini tidak dapat dibatalkan</li>
                                                    <li>Hanya cutoff terakhir yang dapat dihapus</li>
                                                    <li>Semua data terkait cutoff ini akan dihapus permanen</li>
                                                    <li>Pastikan data fisik Anda juga dikembalikan sesuai kondisi sebelum cutoff</li>
                                                </ul>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="mt-6 flex justify-end space-x-3">
                                    <button
                                        type="button"
                                        className="inline-flex justify-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                                        onClick={onClose}
                                        disabled={isDeleting}
                                    >
                                        Batal
                                    </button>
                                    <button
                                        type="button"
                                        className="inline-flex justify-center rounded-md border border-transparent bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:opacity-50 disabled:cursor-not-allowed"
                                        onClick={onConfirm}
                                        disabled={isDeleting}
                                    >
                                        {isDeleting ? (
                                            <>
                                                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                                </svg>
                                                Menghapus...
                                            </>
                                        ) : (
                                            'Ya, Hapus Cutoff'
                                        )}
                                    </button>
                                </div>
                            </Dialog.Panel>
                        </Transition.Child>
                    </div>
                </div>
            </Dialog>
        </Transition>
    );
}
