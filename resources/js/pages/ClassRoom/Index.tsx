import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { Presentation, Users, UserRound, Crown, Edit, Trash2, Plus } from 'lucide-react';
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
        title: 'Data Kelas',
        href: '/class-room',
    },
];

interface Kelas {
    id: number,
    nama_kelas: string,
    sub_kelas: string,
    jumlah_siswa: string,
    wali_kelas_id: string,
    wali_kelas: any,
}

interface PageProps {
    flash: {
        message?: string;
        error?: string;
    },
    kelas: Kelas[]
}

export default function Index() {
    const pageProps = usePage().props as unknown;
    const { kelas, flash } = pageProps as PageProps;

    const {processing, delete: destroy} = useForm();

    const handleDelete = (id: number, kelas: string, sub_kelas: string) => {
        if(confirm(`Apakah anda yakin akan menghapus kelas ${kelas}-${sub_kelas}`)){
            destroy(route("class-room.destroy", id));
        }
    }

    useEffect(() => {
        if (flash.message) {
            toast.success(flash.message as string);
            setTimeout(() => {
                window.location.reload();
            }, 1000);
        }
        if (flash.error) {
            toast.error(flash.error as string);
        }
    }, [flash]);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Data Kelas" />
            <div className='p-6 bg-[#f5f6fa] min-h-screen'>
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-[#2d3a8c] mb-2">Data Kelas</h1>
                    <p className="text-[#5a5a89]">Kelola data kelas dan wali kelas di sekolah Anda</p>
                </div>

                {/* Main Content */}
                <div className="grid gap-6">
                    {/* Table Section */}
                    <Card className="bg-white border-[#e6e9f5] shadow-lg">
                        <CardHeader className="border-b border-[#e6e9f5] flex flex-row items-center justify-between px-4 pb-4">
                            <CardTitle className="text-xl font-bold text-[#2d3a8c] flex items-center gap-2">
                                <Presentation className="w-5 h-5" />
                                Daftar Kelas
                            </CardTitle>
                            <Link
                                href={route('class-room.create')}
                                className="inline-flex items-center gap-2 bg-[#2d3a8c] hover:bg-[#4f5bd5] text-white px-4 py-2 rounded-lg font-semibold transition-all duration-300"
                            >
                                <Plus className="w-4 h-4" />
                                Tambah Kelas
                            </Link>
                        </CardHeader>
                        <CardContent className="p-2">
                            <div className="overflow-x-auto">
                                <Table className='px-2'>
                                    <TableHeader>
                                        <TableRow className="bg-[#f8f9fa] border-b border-[#e6e9f5]">
                                            {/* <TableHead className="text-[#2d3a8c] font-semibold">Id Kelas</TableHead> */}
                                            <TableHead className="text-[#2d3a8c] font-semibold">Tingkat Kelas</TableHead>
                                            <TableHead className="text-[#2d3a8c] font-semibold">Sub Kelas</TableHead>
                                            <TableHead className="text-[#2d3a8c] font-semibold text-center">Jumlah Siswa</TableHead>
                                            <TableHead className="text-[#2d3a8c] font-semibold">Wali Kelas</TableHead>
                                            <TableHead className="text-[#2d3a8c] font-semibold text-center">Aksi</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {kelas.map((data, index) => (
                                            <TableRow
                                                key={data.id}
                                                className={index % 2 === 0 ? "bg-white hover:bg-[#f0f1f3]" : "bg-[#f8f9fa] hover:bg-[#f0f1f3]"}
                                            >
                                                {/* <TableCell>
                                                    <div className="flex items-center gap-3">
                                                        <div className='text-center'>
                                                            <p className="font-semibold text-[#2d3a8c] text-center">{data.id}</p>
                                                        </div>
                                                    </div>
                                                </TableCell> */}
                                                <TableCell>
                                                    <div className="flex items-center gap-3">
                                                        <div className='text-center'>
                                                            <p className="font-semibold text-[#2d3a8c] text-center">{data.nama_kelas}</p>
                                                        </div>
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <div className="inline-flex items-center gap-2 text-[#4f5bd5] px-3 py-1 text-sm font-medium">
                                                        {data.sub_kelas || '-'}
                                                    </div>
                                                </TableCell>
                                                <TableCell className="text-center">
                                                    <div className="flex items-center justify-center gap-2">
                                                        <Users className="w-4 h-4 text-[#4f5bd5]" />
                                                        <span className="font-medium text-[#2d3a8c]">{data.jumlah_siswa ?? 0}</span>
                                                        <span className="text-sm text-[#5a5a89]">siswa</span>
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-8 h-8 rounded-full bg-[#e6e9f5] flex items-center justify-center">
                                                            <UserRound className="w-4 h-4 text-[#4f5bd5]" />
                                                        </div>
                                                        <div>
                                                            <p className="font-medium text-[#2d3a8c]">{data.wali_kelas.nama_guru}</p>
                                                            <div className="flex items-center gap-1">
                                                                <Crown className="w-3 h-3 text-[#4f5bd5]" />
                                                                <p className="text-xs text-[#5a5a89]">Wali Kelas</p>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <div className="flex items-center justify-center gap-2">
                                                        <Link
                                                            href={route('class-room.edit', data.id)}
                                                            className="inline-flex items-center gap-2 bg-[#4f5bd5] hover:bg-[#2d3a8c] text-white px-3 py-2 rounded-lg text-sm font-medium transition-all duration-300"
                                                        >
                                                            <Edit className="w-3 h-3" />
                                                            Edit
                                                        </Link>
                                                        <Button
                                                            disabled={processing}
                                                            onClick={() => handleDelete(data.id, data.nama_kelas, data.sub_kelas)}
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
        </AppLayout>
    );
}
