import { Button } from '@/components/ui/button';
import { PlaceholderPattern } from '@/components/ui/placeholder-pattern';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: '/dashboard',
    },
];

interface DashboardStats {
    jumlah_siswa: number;
    jumlah_guru: number;
    jumlah_kelas: number;
    nama_sekolah: string;
}

interface PageProps {
    stats: DashboardStats;
}

export default function Dashboard() {
    const { stats } = usePage().props as PageProps;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Dashboard" />
            <div className="flex h-full flex-1 flex-col gap-4 rounded-xl p-4">
                <div className="grid gap-6 md:grid-cols-4 mb-6">
                    <div className="bg-white rounded-xl shadow p-6 flex flex-col justify-center items-center border border-[#e6e9f5] text-center">
                        <span className="text-base font-bold text-black mt-2 mb-1">Jumlah Siswa</span>
                        <span className="text-3xl font-bold text-black">{stats.jumlah_siswa}</span>
                    </div>
                    <div className="bg-white rounded-xl shadow p-6 flex flex-col justify-center items-center border border-[#e6e9f5] text-center">
                        <span className="text-base font-bold text-black mt-2 mb-1">Jumlah Guru</span>
                        <span className="text-3xl font-bold text-black">{stats.jumlah_guru}</span>
                    </div>
                    <div className="bg-white rounded-xl shadow p-6 flex flex-col justify-center items-center border border-[#e6e9f5] text-center">
                        <span className="text-base font-bold text-black mt-2 mb-1">Jumlah Kelas</span>
                        <span className="text-3xl font-bold text-black">{stats.jumlah_kelas}</span>
                    </div>
                    <div className="bg-white rounded-xl shadow p-6 flex flex-col justify-center items-center border border-[#e6e9f5] text-center">
                        <span className="text-base font-bold text-black mt-2 mb-1">Nama Sekolah</span>
                        <span className="text-xl font-bold text-black">{stats.nama_sekolah}</span>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
