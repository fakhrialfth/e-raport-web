import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { Megaphone } from 'lucide-react';
import {
    Table,
    TableBody,
    TableCaption,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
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

    const { kelas, flash } = usePage().props as PageProps;

    const {processing, delete: destroy} = useForm();

    const handleDelete = (id: number, kelas: string, sub_kelas: string) => {
        if(confirm(`Apakah anda yakin akan menghapus kelas ${kelas}-${sub_kelas}`)){
            destroy(route("class-room.destroy", id));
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
            <Head title="Data Kelas" />
            <div className='m-4'>
                <Link href={route('class-room.create')}><Button>Buat kelas</Button></Link>
            </div>
            <div className='m-4'>
                <Table>
                    <TableCaption>Daftar kelas.</TableCaption>
                    <TableHeader>
                        <TableRow className='bg-gray-300 hover:bg-gray-300'>
                            <TableHead className="font-bold">ID</TableHead>
                            <TableHead className="font-bold">Nama Kelas</TableHead>
                            <TableHead className="font-bold">Sub-kelas</TableHead>
                            <TableHead className="font-bold">Jumlah Siswa</TableHead>
                            <TableHead className="font-bold">Wali Kelas</TableHead>
                            <TableHead className="font-bold text-center">Aksi</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {kelas.map((data, index) => (
                            <TableRow className={ (index + 1) % 2 === 0 ? `bg-gray-50 hover:bg-gray-50` : `bg-white hover:bg-white` }key={data.id}>
                                <TableCell>{data.id}</TableCell>
                                <TableCell>{data.nama_kelas}</TableCell>
                                <TableCell>{data.sub_kelas}</TableCell>
                                <TableCell>{data.jumlah_siswa ?? 0}</TableCell>
                                <TableCell>{data.wali_kelas.nama_guru}</TableCell>
                                <TableCell className="text-center space-x-2">
                                    <Link href={route('class-room.edit', data.id)}><Button className="bg-blue-600 hover:bg-blue-700">Edit</Button></Link>
                                    <Button disabled={processing} onClick={() => handleDelete(data.id, data.nama_kelas, data.sub_kelas)} className="bg-red-500 hover:bg-red-700">Hapus</Button>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>
        </AppLayout>
    );
}
