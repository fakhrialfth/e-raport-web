import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { Megaphone, Users, UserRound, Mail, Phone, MapPin, Edit, Trash2, Plus, Crown } from 'lucide-react';
import {
    Table,
    TableBody,
    TableCaption,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useEffect } from 'react';
import { toast } from 'sonner';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Identitas Guru',
        href: '/teachers',
    },
];

interface Teachers {
    id: number,
    foto?: string,
    foto_url?: string,
    nama_guru: string,
    nip: string,
    nuptk: string,
    email: string,
    no_telp: string,
    alamat: string,
    mapel: string,
    tanggal_lahir: string,
    tempat_lahir: string,
    jenis_kelamin: string,
    agama: string,
    status_perkawinan: string,
    pendidikan_terakhir: string,
    wali_kelas_info?: string, // Field untuk info wali kelas dari controller
}

interface PageProps {
    flash: {
        message?: string,
        error?: string
    },
    teachers: Teachers[]
}

export default function Index() {

    const pageProps = usePage().props as unknown;
    const { teachers, flash } = pageProps as PageProps;

    const {processing, delete: destroy} = useForm();

    const handleDelete = (id: number, nama_guru: string) => {
        if(confirm(`Apakah anda yakin akan menghapus data guru ${nama_guru}?`)){
            destroy(route("teachers.destroy", id));
        }
    }

    useEffect(() => {
        if (flash.message) {
            toast.success(flash.message as string);
        }
        if (flash.error) {
            toast.error(flash.error as string);
        }
    }, [flash]);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Identitas Guru" />
            <div className='p-6 bg-[#f5f6fa] min-h-screen'>
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-[#2d3a8c] mb-2">Identitas Guru</h1>
                    <p className="text-[#5a5a89]">Kelola data guru dan tenaga pengajar di sekolah Anda</p>
                </div>

                {/* Stats Cards */}
                {/* <div className="grid gap-6 md:grid-cols-3 mb-8">
                    <Card className="bg-white border-[#e6e9f5] shadow-lg hover:shadow-xl transition-all duration-300">
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-[#5a5a89] mb-1">Total Guru</p>
                                    <p className="text-3xl font-bold text-[#2d3a8c]">{teachers.length}</p>
                                    <p className="text-xs text-[#4f5bd5] mt-1 flex items-center gap-1">
                                        <Users className="w-3 h-3" />
                                        Tenaga pengajar
                                    </p>
                                </div>
                                <div className="bg-[#e6e9f5] rounded-full p-3">
                                    <Users className="w-8 h-8 text-[#4f5bd5]" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="bg-gradient-to-r from-[#2d3a8c] to-[#4f5bd5] border-[#e6e9f5] shadow-lg">
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-white/80 mb-1">Aksi Cepat</p>
                                    <p className="text-lg font-bold text-white">Tambah Guru</p>
                                    <p className="text-xs text-white/70 mt-1">
                                        Tambah data guru baru
                                    </p>
                                </div>
                                <div className="bg-white/20 backdrop-blur-sm rounded-full p-3">
                                    <Plus className="w-8 h-8 text-white" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="bg-white border-[#e6e9f5] shadow-lg hover:shadow-xl transition-all duration-300">
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-[#5a5a89] mb-1">Status</p>
                                    <p className="text-lg font-bold text-[#2d3a8c]">Aktif</p>
                                    <p className="text-xs text-[#4f5bd5] mt-1">
                                        Semua guru aktif
                                    </p>
                                </div>
                                <div className="bg-[#e6e9f5] rounded-full p-3">
                                    <UserRound className="w-8 h-8 text-[#4f5bd5]" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div> */}

                {/* Main Content */}
                <div className="grid gap-6 lg:grid-cols-4">
                    {/* Table Section */}
                    <div className="lg:col-span-4">
                        <Card className="bg-white border-[#e6e9f5] shadow-lg">
                            <CardHeader className="border-b border-[#e6e9f5] flex flex-row items-center justify-between px-4 pb-4">
                                <CardTitle className="text-xl font-bold text-[#2d3a8c] flex items-center gap-2">
                                    <Users className="w-5 h-5" />
                                    Daftar Guru
                                </CardTitle>
                                <Link
                                    href={route('teachers.create')}
                                    className="inline-flex items-center gap-2 bg-[#2d3a8c] hover:bg-[#4f5bd5] text-white px-4 py-2 rounded-lg font-semibold transition-all duration-300"
                                >
                                    <Plus className="w-4 h-4" />
                                    Tambah Guru
                                </Link>
                            </CardHeader>
                            <CardContent className="p-2">
                                <div className="overflow-x-auto">
                                    <Table className='px-2'>
                                        <TableHeader>
                                            <TableRow className="bg-[#f8f9fa] border-b border-[#e6e9f5]">
                                                <TableHead className="text-[#2d3a8c] font-semibold">Nama Guru</TableHead>
                                                <TableHead className="text-[#2d3a8c] font-semibold">NIP</TableHead>
                                                <TableHead className="text-[#2d3a8c] font-semibold">NUPTK</TableHead>
                                                <TableHead className="text-[#2d3a8c] font-semibold">Email</TableHead>
                                                <TableHead className="text-[#2d3a8c] font-semibold">Telepon</TableHead>
                                                <TableHead className="text-[#2d3a8c] font-semibold text-center">Aksi</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {teachers.map((teacher, index) => (
                                                <TableRow
                                                    key={teacher.id}
                                                    className={index % 2 === 0 ? "bg-white hover:bg-[#f0f1f3]" : "bg-[#f8f9fa] hover:bg-[#f0f1f3]"}
                                                >
                                                    <TableCell>
                                                        <div className="flex items-center gap-3">
                                                            <div className="w-10 h-10 rounded-full overflow-hidden bg-[#e6e9f5] flex items-center justify-center">
                                                                {teacher.foto_url ? (
                                                                    <img
                                                                        src={teacher.foto_url}
                                                                        alt={teacher.nama_guru}
                                                                        className="w-full h-full object-cover"
                                                                    />
                                                                ) : (
                                                                    <UserRound className="w-6 h-6 text-[#4f5bd5]" />
                                                                )}
                                                            </div>
                                                            <div className="flex-1">
                                                                <p className="font-semibold text-[#2d3a8c]">{teacher.nama_guru}</p>
                                                                <div className="flex items-center gap-2">
                                                                    <p className="text-xs text-[#5a5a89]">Guru</p>
                                                                    {teacher.wali_kelas_info && (
                                                                        <div className="flex items-center gap-1 text-xs bg-[#4f5bd5]/10 text-[#4f5bd5] px-2 py-1 rounded-full">
                                                                            <Crown className="w-3 h-3" />
                                                                             Wali Kelas {teacher.wali_kelas_info}
                                                                         </div>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </TableCell>
                                                    <TableCell className="text-[#5a5a89]">{teacher.nip || '-'}</TableCell>
                                                    <TableCell className="text-[#5a5a89]">{teacher.nuptk || '-'}</TableCell>
                                                    <TableCell>
                                                        <div className="flex items-center gap-2 text-[#5a5a89]">
                                                            <Mail className="w-4 h-4 text-[#4f5bd5]" />
                                                            <span className="text-sm">{teacher.email}</span>
                                                        </div>
                                                    </TableCell>
                                                    <TableCell>
                                                        <div className="flex items-center gap-2 text-[#5a5a89]">
                                                            <Phone className="w-4 h-4 text-[#4f5bd5]" />
                                                            <span className="text-sm">{teacher.no_telp}</span>
                                                        </div>
                                                    </TableCell>
                                                    <TableCell>
                                                        <div className="flex items-center justify-center gap-2">
                                                            <Link
                                                                href={route('teachers.edit', teacher.id)}
                                                                className="inline-flex items-center gap-2 bg-[#4f5bd5] hover:bg-[#2d3a8c] text-white px-3 py-2 rounded-lg text-sm font-medium transition-all duration-300"
                                                            >
                                                                <Edit className="w-[15px] h-[15px]" />
                                                                Edit
                                                            </Link>
                                                            <Button
                                                                disabled={processing}
                                                                onClick={() => handleDelete(teacher.id, teacher.nama_guru)}
                                                                className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded-lg text-sm font-medium transition-all duration-300"
                                                            >
                                                                <Trash2 className="w-3 h-3" />
                                                                Hapus
                                                            </Button>
                                                        </div>
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Quick Info Sidebar */}
                    {/* <div className="lg:col-span-1">
                        <Card className="bg-white border-[#e6e9f5] shadow-lg">
                            <CardHeader className="border-b border-[#e6e9f5]">
                                <CardTitle className="text-lg font-bold text-[#2d3a8c] flex items-center gap-2">
                                    <UserRound className="w-5 h-5" />
                                    Info Cepat
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="p-6 space-y-4">
                                <div className="space-y-3">
                                    <div className="flex items-center gap-3">
                                        <div className="bg-[#e6e9f5] rounded-lg p-2">
                                            <Users className="w-4 h-4 text-[#4f5bd5]" />
                                        </div>
                                        <div>
                                            <p className="text-sm font-semibold text-[#2d3a8c]">Total Guru</p>
                                            <p className="text-xs text-[#5a5a89]">{teachers.length} guru aktif</p>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-3">
                                        <div className="bg-[#e6e9f5] rounded-lg p-2">
                                            <Mail className="w-4 h-4 text-[#4f5bd5]" />
                                        </div>
                                        <div>
                                            <p className="text-sm font-semibold text-[#2d3a8c]">Email Terdaftar</p>
                                            <p className="text-xs text-[#5a5a89]">Semua guru memiliki email</p>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-3">
                                        <div className="bg-[#e6e9f5] rounded-lg p-2">
                                            <Phone className="w-4 h-4 text-[#4f5bd5]" />
                                        </div>
                                        <div>
                                            <p className="text-sm font-semibold text-[#2d3a8c]">Kontak Lengkap</p>
                                            <p className="text-xs text-[#5a5a89]">Data telepon tersedia</p>
                                        </div>
                                    </div>
                                </div>

                                <div className="pt-4 border-t border-[#e6e9f5]">
                                    <Link
                                        href={route('teachers.create')}
                                        className="w-full inline-flex items-center justify-center gap-2 bg-[#2d3a8c] hover:bg-[#4f5bd5] text-white px-4 py-2 rounded-lg font-semibold transition-all duration-300"
                                    >
                                        <Plus className="w-4 h-4" />
                                        Tambah Guru Baru
                                    </Link>
                                </div>
                            </CardContent>
                        </Card>
                    </div> */}
                </div>
            </div>
        </AppLayout>
    );
}
