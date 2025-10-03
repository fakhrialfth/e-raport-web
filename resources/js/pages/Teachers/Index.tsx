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
        title: 'Identitas Guru',
        href: '/teachers',
    },
];

interface Teachers {
    id: number,
    fhoto: string,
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
}

interface PageProps {
    flash: {
        message?: string,
        error?: string
    },
    teachers: Teachers[]
}

export default function Index() {

    const { teachers, flash } = usePage().props as PageProps;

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
            <div className='m-4'>
                <Link href={route('teachers.create')}><Button>Tambah guru</Button></Link>
            </div>
            <div className='m-4'>
                <Table>
                    <TableCaption>Daftar guru.</TableCaption>
                    <TableHeader>
                        <TableRow className='bg-gray-300 hover:bg-gray-300'>
                            <TableHead className='font-bold'>Nama Guru</TableHead>
                            <TableHead className='font-bold'>NIP</TableHead>
                            <TableHead className='font-bold'>NUPTK</TableHead>
                            <TableHead className='font-bold'>Email</TableHead>
                            <TableHead className='font-bold'>No. Telp</TableHead>
                            {/* <TableHead className='font-bold'>Alamat</TableHead> */}
                            {/* <TableHead className='font-bold'>Mata Pelajaran</TableHead> */}
                            {/* <TableHead className='font-bold'>Tanggal Lahir</TableHead> */}
                            {/* <TableHead className='font-bold'>Tempat Lahir</TableHead> */}
                            {/* <TableHead className='font-bold'>Jenis Kelamin</TableHead> */}
                            {/* <TableHead className='font-bold'>Agama</TableHead> */}
                            {/* <TableHead className='font-bold'>Status Perkawinan</TableHead> */}
                            {/* <TableHead className='font-bold'>Pendidikan Terakhir</TableHead> */}
                            <TableHead className="text-center">Aksi</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {teachers.map((teacher, index) => (
                            <TableRow className={ (index + 1) % 2 === 0 ? `bg-gray-50 hover:bg-gray-50` : `bg-white hover:bg-white` }key={teacher.id}>
                                <TableCell>{teacher.nama_guru}</TableCell>
                                <TableCell>{teacher.nip}</TableCell>
                                <TableCell>{teacher.nuptk}</TableCell>
                                <TableCell>{teacher.email}</TableCell>
                                <TableCell>{teacher.no_telp}</TableCell>
                                {/* <TableCell>{teacher.alamat}</TableCell> */}
                                {/* <TableCell>{teacher.mapel}</TableCell> */}
                                {/* <TableCell>{teacher.tanggal_lahir}</TableCell> */}
                                {/* <TableCell>{teacher.tempat_lahir}</TableCell> */}
                                {/* <TableCell>{teacher.jenis_kelamin}</TableCell> */}
                                {/* <TableCell>{teacher.agama}</TableCell> */}
                                {/* <TableCell>{teacher.status_perkawinan}</TableCell> */}
                                {/* <TableCell>{teacher.pendidikan_terakhir}</TableCell> */}
                                
                                <TableCell className="text-center space-x-2">
                                    <Link href={route('teachers.edit', teacher.id)}><Button className="bg-blue-500 hover:bg-blue-700">Edit</Button></Link>
                                    <Button disabled={processing} onClick={() => handleDelete(teacher.id, teacher.nama_guru)} className="bg-red-500 hover:bg-red-700">Hapus</Button>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>
        </AppLayout>
    );
}
