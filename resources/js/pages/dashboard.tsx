import { Button } from '@/components/ui/button';
import { PlaceholderPattern } from '@/components/ui/placeholder-pattern';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link } from '@inertiajs/react';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: '/dashboard',
    },
];

export default function Dashboard() {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Dashboard" />
            <div className="flex h-full flex-1 flex-col gap-4 rounded-xl p-4">
                <div className="grid gap-6 md:grid-cols-4 mb-6">
                    <div className="bg-white rounded-xl shadow p-6 flex flex-col justify-center items-center border border-[#e6e9f5] text-center">
                        <span className="text-base font-bold text-black mt-2 mb-1">Jumlah Siswa</span>
                        <span className="text-3xl font-bold text-black">120</span>
                    </div>
                    <div className="bg-white rounded-xl shadow p-6 flex flex-col justify-center items-center border border-[#e6e9f5] text-center">
                        <span className="text-base font-bold text-black mt-2 mb-1">Jumlah Guru</span>
                        <span className="text-3xl font-bold text-black">15</span>
                    </div>
                    <div className="bg-white rounded-xl shadow p-6 flex flex-col justify-center items-center border border-[#e6e9f5] text-center">
                        <span className="text-base font-bold text-black mt-2 mb-1">Jumlah Kelas</span>
                        <span className="text-3xl font-bold text-black">5</span>
                    </div>
                    <div className="bg-white rounded-xl shadow p-6 flex flex-col justify-center items-center border border-[#e6e9f5] text-center">
                        <span className="text-base font-bold text-black mt-2 mb-1">Nama Sekolah</span>
                        <span className="text-xl font-bold text-black">TK Harapan Bangsa</span>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
