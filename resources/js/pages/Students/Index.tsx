import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { HoverCard, HoverCardContent, HoverCardTrigger } from '@/components/ui/hover-card';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { Megaphone, Upload, FileText, AlertTriangle, Info } from 'lucide-react';
import {
    Table,
    TableBody,
    TableCaption,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectGroup, SelectTrigger, SelectValue, SelectLabel, SelectItem } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { router } from '@inertiajs/react';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Identitas Siswa',
        href: '/student',
    },
];

interface Student {
    id: number,
    nama_siswa: string,
    id_kelas: string,
    class_room: any;
    tinggi: string,
    berat: string,
    panggilan: string,
    nisn: string,
    jenis_kelamin: string,
    tempat_lahir: string,
    tanggal_lahir: string,
    agama: string,
    anak_ke: number,
    nama_ayah: string,
    nama_ibu: string,
    alamat: string,
}

interface Kelas {
    id: number,
    nama_kelas: string,
    sub_kelas: string
}

interface PageProps {
    flash: {
        message?: string,
        error?: string,
        import_errors?: string[]
    },
    errors?: {
        import_errors?: string[]
    },
    students: Student[],
    kelas: Kelas[],
    selected_kelas: string
}

export default function Index({students, kelas, selected_kelas}: PageProps) {

    console.log("selected", students, selected_kelas);


    const { flash, errors } = usePage().props as PageProps;

    console.log("students", students);

    const { data, setData, post, processing, delete: destroy } = useForm<{ file: File | null }>({
        file: null,
    });

     const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        console.log("data file", data.file);

        if (!data.file) {
            toast.error("Tidak ada file yang anda input");
            return;
        }

        // Client-side file validation
        const allowedTypes = [
            'application/vnd.ms-excel', // .xls
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', // .xlsx
            'text/csv' // .csv
        ];

        const maxSize = 10 * 1024 * 1024; // 10MB
        const fileName = data.file.name.toLowerCase();
        const validExtensions = ['.xlsx', '.xls', '.csv'];

        // Check file extension
        const hasValidExtension = validExtensions.some(ext => fileName.endsWith(ext));
        if (!hasValidExtension) {
            toast.error("Format file tidak valid. Gunakan file Excel (.xlsx, .xls, atau .csv)");
            return;
        }

        // Check file type
        if (!allowedTypes.includes(data.file.type) && !fileName.endsWith('.csv')) {
            toast.error("Tipe file tidak valid. Pastikan file adalah Excel atau CSV");
            return;
        }

        // Check file size
        if (data.file.size > maxSize) {
            toast.error("Ukuran file terlalu besar. Maksimal 10MB");
            return;
        }

        // If all validations pass, proceed with import
        post(route("students.import"));
        setData('file', null);
    };

    const handleDelete = (id: number, name: string) => {
        if(confirm(`Apakah andaa yakin akan menghapus data siswa ${name}?`)){
            destroy(route("students.destroy", id));
        }
    }

    useEffect(() => {
        // Show success message
        if (flash.message) {
            toast.success(flash.message as string);
        }

        // Show error message
        if (flash.error) {
            toast.error(flash.error as string);
        }

        // Show detailed import errors
        const importErrors = flash.import_errors || errors?.import_errors;
        if (importErrors && Array.isArray(importErrors) && importErrors.length > 0) {
            importErrors.forEach((error) => {
                toast.error(error, {
                    duration: 5000, // 5 seconds for error messages
                });
            });
        }
    }, [flash, errors]);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Identitas siswa" />
            <div className='flex items-center m-4 space-x-6'>
                <div className='flex items-center space-x-2'>
                    <Label>Pilih Kelas</Label>
                    <Select
                        value={selected_kelas || ""}
                        onValueChange={(value) => {
                            router.get(route("students.index"), { id_kelas: value });
                        }}
                    >
                        <SelectTrigger className="w-[140px]">
                            <SelectValue placeholder="Pilih Kelas" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectGroup>
                                <SelectLabel>Pilih Kelas</SelectLabel>
                                {kelas.map((data) => (
                                    <SelectItem key={data.id} value={String(data.id)}>
                                        {`${data.nama_kelas}-${data.sub_kelas}`}
                                    </SelectItem>
                                ))}
                            </SelectGroup>
                        </SelectContent>
                    </Select>
                </div>
                <div className="">
                    <form onSubmit={handleSubmit} className='flex space-x-2 items-center'>
                        <Label htmlFor="picture">Input Data Siswa</Label>
                        <div className="flex items-center space-x-2">
                            <Input
                                id="students-file"
                                type="file"
                                accept='.xlsx,.xls,.csv'
                                onChange={(e) =>
                                    setData("file", e.target.files ? e.target.files[0] : null)
                                }
                            />
                            <Button type="submit" disabled={processing || !data.file}>
                                {processing ? (
                                    <>
                                        Processing...
                                    </>
                                ) : (
                                    <>
                                        Upload
                                    </>
                                )}
                            </Button>
                            <HoverCard>
                                <HoverCardTrigger asChild>
                                    <AlertTriangle className="h-4 w-4 text-orange-500" />
                                </HoverCardTrigger>
                                <HoverCardContent className="w-96" align="end">
                                    <div className="space-y-3">
                                        <div className="flex items-center space-x-2">
                                            <Info className="h-4 w-4 text-blue-500" />
                                            <h4 className="text-sm font-semibold">Format File Excel yang Diperlukan</h4>
                                        </div>

                                        <div>
                                            <p className="font-semibold text-sm mb-2 text-red-600">Kolom yang wajib diisi:</p>
                                            <ul className="list-disc list-inside space-y-1 text-xs">
                                                <li><strong>nama_siswa</strong> - Nama lengkap siswa</li>
                                                <li><strong>id_kelas</strong> - ID kelas harus ada di database (dapat dilihat dari tabel menu data kelas)</li>
                                                <li><strong>nisn</strong> - Nomor Induk Siswa Nasional</li>
                                                <li><strong>tempat_lahir</strong> - Tempat lahir</li>
                                                <li><strong>tanggal_lahir</strong> - Tanggal lahir (format: DD/MM/YYYY atau DD-MM-YYYY)</li>
                                            </ul>
                                        </div>

                                        <div>
                                            <p className="font-semibold text-sm mb-2 text-gray-600">Kolom opsional:</p>
                                            <ul className="list-disc list-inside space-y-1 text-xs">
                                                <li><strong>tinggi</strong> - Tinggi badan</li>
                                                <li><strong>berat</strong> - Berat badan</li>
                                                <li><strong>panggilan</strong> - Nama panggilan</li>
                                                <li><strong>jenis_kelamin</strong> - (Laki-laki/Perempuan)</li>
                                                <li><strong>agama</strong> - Agama</li>
                                                <li><strong>anak_ke</strong> - Anak ke berapa</li>
                                                <li><strong>nama_ayah</strong> - Nama ayah</li>
                                                <li><strong>nama_ibu</strong> - Nama ibu</li>
                                                <li><strong>alamat</strong> - Alamat</li>
                                            </ul>
                                        </div>

                                        <div className="pt-2 border-t">
                                            <p className="text-xs text-gray-500">
                                                <strong>Catatan:</strong> Pastikan semua kolom wajib diisi dan tidak ada baris kosong. Format file yang diterima: .xlsx, .xls, .csv
                                            </p>
                                        </div>
                                    </div>
                                </HoverCardContent>
                            </HoverCard>
                        </div>
                    </form>
                    {data.file && (
                        <div className="mt-2 text-sm text-gray-600 flex items-center">
                            <FileText className="w-4 h-4 mr-1" />
                            {data.file.name} ({(data.file.size / 1024 / 1024).toFixed(2)} MB)
                        </div>
                    )}
                </div>
            </div>
            
            <div className='m-4'>
                <Table>
                    <TableCaption>Daftar siswa</TableCaption>
                    <TableHeader>
                        <TableRow className='bg-gray-300 hover:bg-gray-300'>
                            <TableHead className='font-bold'>Nama </TableHead>
                            <TableHead className='font-bold'>Kelas</TableHead>
                            <TableHead className='font-bold'>Fase</TableHead>
                            {/* <TableHead className='font-bold'>Tinggi</TableHead> */}
                            {/* <TableHead className='font-bold'>Berat</TableHead> */}
                            <TableHead className='font-bold'>Panggilan</TableHead>
                            <TableHead className='font-bold'>NISN</TableHead>
                            <TableHead className='font-bold'>Jenis Kelamin</TableHead>
                            <TableHead className='font-bold'>Tempat Tangal Lahir</TableHead>
                            {/* <TableHead className='font-bold'>Agama</TableHead> */}
                            {/* <TableHead className='font-bold'>Anak Ke</TableHead> */}
                            {/* <TableHead className='font-bold'>Nama Ayah</TableHead> */}
                            {/* <TableHead className='font-bold'>Nama Ibu</TableHead> */}
                            {/* <TableHead className='font-bold'>Alamat</TableHead> */}
                            <TableHead className="font-bold text-center">Action</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {students.map((student, index) => (
                            <TableRow className={ (index + 1) % 2 === 0 ? `bg-gray-100 hover:bg-gray-200` : `bg-white hover:bg-gray-200` }key={student.id}>
                                <TableCell>{student.nama_siswa}</TableCell>
                                <TableCell className=''>{`${student.class_room.nama_kelas}-${student.class_room.sub_kelas}`}</TableCell>
                                <TableCell className=''>A</TableCell>
                                {/* <TableCell>{student.tinggi}</TableCell> */}
                                {/* <TableCell>{student.berat}</TableCell> */}
                                <TableCell>{student.panggilan}</TableCell>
                                <TableCell>{student.nisn}</TableCell>
                                <TableCell>{student.jenis_kelamin}</TableCell>
                                <TableCell>{`${student.tempat_lahir}, ${student.tanggal_lahir}`}</TableCell>
                                {/* <TableCell>{student.agama}</TableCell> */}
                                {/* <TableCell>{student.anak_ke}</TableCell> */}
                                {/* <TableCell>{student.nama_ayah}</TableCell> */}
                                {/* <TableCell>{student.nama_ibu}</TableCell> */}
                                {/* <TableCell>{student.alamat}</TableCell> */}
                                <TableCell className="text-center space-x-2">
                                    <Link href={route('students.edit', student.id)}><Button className="bg-blue-600 hover:bg-blue-700">Edit</Button></Link>
                                    <Button disabled={processing} onClick={() => handleDelete(student.id, student.nama_siswa)} className="bg-red-500 hover:bg-red-700">Hapus</Button>
                                </TableCell>
                            </TableRow>
                        ))}
                        
                    </TableBody>
                </Table>

            </div>

        </AppLayout>
    );
}
