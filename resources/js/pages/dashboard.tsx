import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type Auth } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, GraduationCap, School, BookOpen, TrendingUp, Calendar, UserCheck, Award, Presentation, BookOpenCheck  } from 'lucide-react';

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
    auth: Auth;
}

export default function Dashboard() {
    const pageProps = usePage().props as unknown;
    const { stats, auth } = pageProps as PageProps;
    const userRole = auth?.user?.role || 'guru';

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Dashboard" />
            <div className='p-6 bg-[#f5f6fa] min-h-screen'>
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-[#2d3a8c] mb-2">Dashboard</h1>
                    <p className="text-[#5a5a89]">Selamat datang di dashboard e-Rapor {stats.nama_sekolah}</p>
                </div>

                {/* Quick Stats Cards */}
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mb-8">
                    <Card className="bg-white border-[#e6e9f5] shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.02] overflow-hidden">
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-[#5a5a89] mb-1">Total Siswa</p>
                                    <p className="text-3xl font-bold text-[#2d3a8c]">{stats.jumlah_siswa}</p>
                                    <p className="text-xs text-[#4f5bd5] mt-1 flex items-center gap-1">
                                        <TrendingUp className="w-3 h-3" />
                                        Tahun ajaran ini
                                    </p>
                                </div>
                                <div className="bg-[#e6e9f5] rounded-full p-3">
                                    <Users className="w-8 h-8 text-[#4f5bd5]" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="bg-white border-[#e6e9f5] shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.02] overflow-hidden">
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-[#5a5a89] mb-1">Total Guru</p>
                                    <p className="text-3xl font-bold text-[#2d3a8c]">{stats.jumlah_guru}</p>
                                    <p className="text-xs text-[#4f5bd5] mt-1 flex items-center gap-1">
                                        <UserCheck className="w-3 h-3" />
                                        Staf pengajar
                                    </p>
                                </div>
                                <div className="bg-[#e6e9f5] rounded-full p-3">
                                    <GraduationCap className="w-8 h-8 text-[#4f5bd5]" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="bg-white border-[#e6e9f5] shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.02] overflow-hidden">
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-[#5a5a89] mb-1">Total Kelas</p>
                                    <p className="text-3xl font-bold text-[#2d3a8c]">{stats.jumlah_kelas}</p>
                                    <p className="text-xs text-[#4f5bd5] mt-1 flex items-center gap-1">
                                        <Presentation className="w-3 h-3" />
                                        Rombel aktif
                                    </p>
                                </div>
                                <div className="bg-[#e6e9f5] rounded-full p-3">
                                    <Presentation className="w-8 h-8 text-[#4f5bd5]" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="bg-white border-[#e6e9f5] shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.02] overflow-hidden">
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-[#5a5a89] mb-1">Sekolah</p>
                                    <p className="text-lg font-bold text-[#2d3a8c] line-clamp-2">{stats.nama_sekolah}</p>
                                    <p className="text-xs text-[#4f5bd5] mt-1 flex items-center gap-1">
                                        <Award className="w-3 h-3" />
                                        Terakreditasi
                                    </p>
                                </div>
                                <div className="bg-[#e6e9f5] rounded-full p-3">
                                    <School className="w-8 h-8 text-[#4f5bd5]" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Welcome Section */}
                <div className="grid gap-6 lg:grid-cols-3">
                    {/* Welcome Card */}
                    <div className="lg:col-span-2">
                        <Card className="bg-gradient-to-r from-[#2d3a8c] to-[#4f5bd5] border-[#e6e9f5] shadow-lg overflow-hidden">
                            <CardContent className="p-8 text-white">
                                <div className="flex items-center gap-4 mb-4">
                                    <div className="bg-white/20 backdrop-blur-sm rounded-full p-3">
                                        <School className="w-8 h-8" />
                                    </div>
                                    <div>
                                        <h2 className="text-2xl font-bold">Selamat Datang!</h2>
                                        <p className="text-white/80">Sistem e-Rapor TK Terpadu</p>
                                    </div>
                                </div>
                                <p className="text-white/90 mb-6 leading-relaxed">
                                    Kelola rapor siswa dengan mudah dan efisien. Sistem e-Rapor TK dirancang khusus untuk membantu
                                    guru dan sekolah dalam mencatat perkembangan siswa secara digital.
                                </p>
                                {userRole === 'admin' && (
                                    <div className="flex gap-4">
                                        <Link
                                            href={route('school-profile.index')}
                                            className="inline-flex items-center gap-2 bg-white text-[#2d3a8c] px-6 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-all duration-300 transform hover:scale-105"
                                        >
                                            <School className="w-4 h-4" />
                                            Profil Sekolah
                                        </Link>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </div>

                    {/* Quick Actions */}
                    <div className="lg:col-span-1">
                        <Card className="bg-white border-[#e6e9f5] shadow-lg">
                            <CardHeader className="border-b border-[#e6e9f5]">
                                <CardTitle className="text-lg font-bold text-[#2d3a8c] flex items-center gap-2">
                                    <Calendar className="w-5 h-5" />
                                    Aksi Cepat
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="p-6 space-y-4">
                                {userRole === 'admin' && (
                                    <Link
                                        href={route('students.index')}
                                        className="block p-4 rounded-lg bg-[#f5f6fa] hover:bg-[#e6e9f5] transition-all duration-300 group"
                                    >
                                            <div className="flex items-center gap-3">
                                                <div className="bg-[#2d3a8c] text-white rounded-lg p-2 group-hover:bg-[#4f5bd5] transition-colors">
                                                    <Users className="w-5 h-5" />
                                                </div>
                                                <div>
                                                    <p className="font-semibold text-[#2d3a8c]">Data Siswa</p>
                                                    <p className="text-sm text-[#5a5a89]">Kelola siswa</p>
                                                </div>
                                            </div>
                                    </Link>
                                )}

                                <Link
                                    href={route('nilai.index')}
                                    className="block p-4 rounded-lg bg-[#f5f6fa] hover:bg-[#e6e9f5] transition-all duration-300 group"
                                >
                                    <div className="flex items-center gap-3">
                                        <div className="bg-[#2d3a8c] text-white rounded-lg p-2 group-hover:bg-[#4f5bd5] transition-colors">
                                            <BookOpenCheck className="w-5 h-5" />
                                        </div>
                                        <div>
                                            <p className="font-semibold text-[#2d3a8c]">Capaian Pembelajaran</p>
                                            <p className="text-sm text-[#5a5a89]">Lihat capaian pembelajaran siswa</p>
                                        </div>
                                    </div>
                                </Link>

                                <Link
                                    href={route('raport.index')}
                                    className="block p-4 rounded-lg bg-[#f5f6fa] hover:bg-[#e6e9f5] transition-all duration-300 group"
                                >
                                    <div className="flex items-center gap-3">
                                        <div className="bg-[#2d3a8c] text-white rounded-lg p-2 group-hover:bg-[#4f5bd5] transition-colors">
                                            <BookOpen className="w-5 h-5" />
                                        </div>
                                        <div>
                                            <p className="font-semibold text-[#2d3a8c]">Kelola Rapor</p>
                                            <p className="text-sm text-[#5a5a89]">Cetak Rapor Siswa</p>
                                        </div>
                                    </div>
                                </Link>
                               
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
