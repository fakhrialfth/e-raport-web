import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { Users, UserRound, Mail, Edit, Trash2, Plus, Shield, Key, GraduationCap, Users2 } from 'lucide-react';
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
        title: 'Manajemen Akun Guru',
        href: '/user-management',
    },
];

interface User {
    id: number,
    name: string,
    email: string,
    role: string,
    teacher_id?: number,
    teacher?: {
        id: number;
        nama_guru: string;
        email: string;
        nip?: string;
        nuptk?: string;
        classRooms: Array<{
            id: number;
            nama_kelas: string;
            sub_kelas: string;
        }>;
    };
    created_at: string,
}

interface PageProps {
    flash: {
        message?: string,
        error?: string
    },
    gurus: User[]
}

export default function Index() {

    const { gurus, flash } = usePage().props as PageProps;

    const {processing, delete: destroy} = useForm();

    const handleDelete = (id: number, name: string) => {
        if(confirm(`Apakah anda yakin akan menghapus akun guru ${name}?`)){
            destroy(route("user-management.destroy", id));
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
            <Head title="Manajemen Akun Guru" />
            <div className='p-6 bg-[#f5f6fa] min-h-screen'>
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-[#2d3a8c] mb-2">Manajemen Akun Guru</h1>
                    <p className="text-[#5a5a89]">Kelola akun login guru dan akses sistem</p>
                </div>

                {/* Main Content */}
                <div className="grid gap-6 lg:grid-cols-4">
                    {/* Table Section */}
                    <div className="lg:col-span-4">
                        <Card className="bg-white border-[#e6e9f5] shadow-lg">
                            <CardHeader className="border-b border-[#e6e9f5] flex flex-row items-center justify-between px-4 pb-4">
                                <CardTitle className="text-xl font-bold text-[#2d3a8c] flex items-center gap-2">
                                    <Users className="w-5 h-5" />
                                    Daftar Akun Guru
                                </CardTitle>
                                <Link
                                    href={route('user-management.create')}
                                    className="inline-flex items-center gap-2 bg-[#2d3a8c] hover:bg-[#4f5bd5] text-white px-4 py-2 rounded-lg font-semibold transition-all duration-300"
                                >
                                    <Plus className="w-4 h-4" />
                                    Tambah Akun Guru
                                </Link>
                            </CardHeader>
                            <CardContent className="p-2">
                                <div className="overflow-x-auto">
                                    <Table className='px-2'>
                                        <TableHeader>
                                            <TableRow className="bg-[#f8f9fa] border-b border-[#e6e9f5]">
                                                <TableHead className="text-[#2d3a8c] font-semibold">Informasi Akun</TableHead>
                                                <TableHead className="text-[#2d3a8c] font-semibold">Data Guru</TableHead>
                                                <TableHead className="text-[#2d3a8c] font-semibold">Email</TableHead>
                                                <TableHead className="text-[#2d3a8c] font-semibold">Role</TableHead>
                                                <TableHead className="text-[#2d3a8c] font-semibold">Tanggal Dibuat</TableHead>
                                                <TableHead className="text-[#2d3a8c] font-semibold text-center">Aksi</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {gurus.map((guru, index) => (
                                                <TableRow
                                                    key={guru.id}
                                                    className={index % 2 === 0 ? "bg-white hover:bg-[#f0f1f3]" : "bg-[#f8f9fa] hover:bg-[#f0f1f3]"}
                                                >
                                                    <TableCell>
                                                        <div className="flex items-center gap-3">
                                                            <div className="w-10 h-10 rounded-full overflow-hidden bg-[#e6e9f5] flex items-center justify-center">
                                                                <UserRound className="w-6 h-6 text-[#4f5bd5]" />
                                                            </div>
                                                            <div className="flex-1">
                                                                <p className="font-semibold text-[#2d3a8c]">{guru.name}</p>
                                                                <div className="flex items-center gap-2">
                                                                    <p className="text-xs text-[#5a5a89]">Akun Guru</p>
                                                                    <div className="flex items-center gap-1 text-xs bg-[#4f5bd5]/10 text-[#4f5bd5] px-2 py-1 rounded-full">
                                                                        <Shield className="w-3 h-3" />
                                                                        {guru.role}
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </TableCell>
                                                    <TableCell>
                                                        {guru.teacher ? (
                                                            <div className="space-y-2">
                                                                <div className="flex items-center gap-2">
                                                                    <GraduationCap className="w-4 h-4 text-[#4f5bd5]" />
                                                                    <span className="font-medium text-[#2d3a8c]">{guru.teacher.nama_guru}</span>
                                                                </div>
                                                                {guru.teacher.nip && (
                                                                    <div className="flex items-center gap-2 text-xs text-[#5a5a89]">
                                                                        <Users2 className="w-3 h-3 text-[#4f5bd5]" />
                                                                        <span>NIP: {guru.teacher.nip}</span>
                                                                    </div>
                                                                )}
                                                                {guru.teacher.classRooms && guru.teacher.classRooms.length > 0 && (
                                                                    <div className="text-xs text-[#5a5a89]">
                                                                        <span className="font-medium">Wali Kelas: </span>
                                                                        {guru.teacher.classRooms.map(kr => `${kr.nama_kelas} ${kr.sub_kelas}`).join(', ')}
                                                                    </div>
                                                                )}
                                                            </div>
                                                        ) : (
                                                            <div className="text-sm text-[#5a5a89] italic">
                                                                <GraduationCap className="w-4 h-4 text-gray-400 inline mr-2" />
                                                                Belum ada guru terhubung
                                                            </div>
                                                        )}
                                                    </TableCell>
                                                    <TableCell>
                                                        <div className="flex items-center gap-2 text-[#5a5a89]">
                                                            <Mail className="w-4 h-4 text-[#4f5bd5]" />
                                                            <span className="text-sm">{guru.email}</span>
                                                        </div>
                                                    </TableCell>
                                                    <TableCell>
                                                        <div className="flex items-center gap-2">
                                                            <Key className="w-4 h-4 text-[#4f5bd5]" />
                                                            <span className="text-sm font-medium text-[#2d3a8c] capitalize">{guru.role}</span>
                                                        </div>
                                                    </TableCell>
                                                    <TableCell className="text-[#5a5a89]">
                                                        {new Date(guru.created_at).toLocaleDateString('id-ID')}
                                                    </TableCell>
                                                    <TableCell>
                                                        <div className="flex items-center justify-center gap-2">
                                                            <Link
                                                                href={route('user-management.edit', guru.id)}
                                                                className="inline-flex items-center gap-2 bg-[#4f5bd5] hover:bg-[#2d3a8c] text-white px-3 py-2 rounded-lg text-sm font-medium transition-all duration-300"
                                                            >
                                                                <Edit className="w-[15px] h-[15px]" />
                                                                Edit
                                                            </Link>
                                                            <Button
                                                                disabled={processing}
                                                                onClick={() => handleDelete(guru.id, guru.name)}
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
                </div>
            </div>
        </AppLayout>
    );
}