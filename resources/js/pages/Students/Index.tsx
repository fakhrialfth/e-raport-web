import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { HoverCard, HoverCardContent, HoverCardTrigger } from '@/components/ui/hover-card';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { Megaphone, Upload, FileText, AlertTriangle, Info, Plus, GraduationCap, Users, Download, Edit, Trash2, X } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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
import { useEffect, useRef, useState } from 'react';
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
    foto?: string,
    foto_url?: string,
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

    const pageProps = usePage().props as unknown;
    const { flash, errors } = pageProps as PageProps;

    const [importErrors, setImportErrors] = useState<string[]>([]);
    const fileInputRef = useRef<HTMLInputElement>(null);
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

         // Clear the file input visually
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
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

        // Detail kesalahan import ditampilkan sebagai daftar di halaman
        const errorList = flash.import_errors || errors?.import_errors;
        setImportErrors(Array.isArray(errorList) ? errorList : []);
    }, [flash, errors]);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Identitas Siswa" />
            <div className='p-6 bg-[#f5f6fa] min-h-screen'>
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-[#2d3a8c] mb-2">Identitas Siswa</h1>
                    <p className="text-[#5a5a89]">Kelola data siswa dan informasi identitas sekolah</p>
                </div>

                {/* Filters and Actions */}
                <Card className="bg-white border-[#e6e9f5] shadow-lg rounded-lg p-6 mb-6">
                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
                        {/* Filters */}
                        <div className="flex flex-col sm:flex-row gap-4">
                            <div className="flex items-center space-x-3 w-60">
                                <Label htmlFor="class-select" className="text-base font-semibold text-[#2d3a8c] whitespace-nowrap flex items-center gap-2">
                                    Kelas
                                </Label>
                                <Select
                                    value={selected_kelas || ""}
                                    onValueChange={(value) => {
                                        router.get(route("students.index"), { id_kelas: value });
                                    }}
                                >
                                    <SelectTrigger className="w-[200px] h-11 border-[#e6e9f5] focus:border-[#4f5bd5] focus:ring-[#4f5bd5]">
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
                        </div>

                        {/* Actions */}
                        <div className="flex flex-col sm:flex-row gap-3">
                            <form onSubmit={handleSubmit} className='flex items-center space-x-2'>
                                <div className="flex items-center space-x-2">
                                    <Input
                                        id="students-file"
                                        type="file"
                                        accept='.xlsx,.xls,.csv'
                                        ref={fileInputRef}
                                        onChange={(e) =>
                                            setData("file", e.target.files ? e.target.files[0] : null)
                                        }
                                        className="h-11 border-[#e6e9f5] focus:border-[#4f5bd5] focus:ring-[#4f5bd5]"
                                    />
                                    <Button
                                        type="submit"
                                        disabled={processing || !data.file}
                                        className="bg-[#2d3a8c] hover:bg-[#4f5bd5] h-11 px-6 font-semibold flex items-center gap-2"
                                    >
                                        <Upload className="w-4 h-4" />
                                        {processing ? 'Processing...' : 'Import Excel'}
                                    </Button>
                                    {/* <HoverCard>
                                        <HoverCardTrigger asChild>
                                            <AlertTriangle className="h-5 w-5 text-orange-500 cursor-pointer" />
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
                                    </HoverCard> */}
                                </div>
                            </form>
                             <Button
                                type="button"
                                variant="outline"
                                className="bg-green-600 hover:bg-green-500 text-white hover:text-white h-11 px-6 font-semibold flex items-center gap-2"
                                onClick={() => {
                                    const url = selected_kelas
                                        ? route('students.download-format', { id_kelas: selected_kelas })
                                        : route('students.download-format');
                                    const link = document.createElement('a');
                                    link.href = url;
                                    link.download = '';
                                    document.body.appendChild(link);
                                    link.click();
                                    document.body.removeChild(link);
                                }}
                                disabled={!selected_kelas}
                            >
                                <Download className="w-4 h-4" />
                                Download Format
                            </Button>
                        </div>
                    </div>
                </Card>

                {importErrors.length > 0 && (
                    <Alert variant="destructive" className="mb-6 bg-red-50 border-red-200 text-red-800">
                        <AlertTriangle className="h-4 w-4" />
                        <AlertTitle className="flex items-start justify-between gap-4 line-clamp-none">
                            <span>Import dibatalkan: {importErrors.length} kesalahan ditemukan, tidak ada data yang disimpan</span>
                            <button
                                type="button"
                                onClick={() => setImportErrors([])}
                                className="text-red-700 hover:text-red-900"
                                aria-label="Tutup"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        </AlertTitle>
                        <AlertDescription className="text-red-800">
                            <ul className="mt-2 max-h-72 overflow-y-auto list-disc list-inside space-y-1 text-sm">
                                {importErrors.map((error, i) => (
                                    <li key={i}>{error}</li>
                                ))}
                            </ul>
                            <p className="mt-3 text-xs text-red-700">
                                Nomor baris sesuai nomor baris di Excel. ID Kelas dapat dilihat di menu Data Kelas.
                            </p>
                        </AlertDescription>
                    </Alert>
                )}

                {/* Students Table */}
                <Card className="bg-white border-[#e6e9f5] shadow-lg rounded-lg overflow-hidden">
                    <div className="overflow-x-auto">
                        <Table>
                            <TableHeader className="bg-gradient-to-r from-[#2d3a8c] to-[#4f5bd5]">
                                <TableRow className="hover:bg-transparent">
                                    <TableHead className='text-white font-bold border-r border-white/20'>Nama</TableHead>
                                    <TableHead className='text-white font-bold border-r border-white/20'>Kelas</TableHead>
                                    <TableHead className='text-white font-bold border-r border-white/20'>Fase</TableHead>
                                    <TableHead className='text-white font-bold border-r border-white/20'>Panggilan</TableHead>
                                    <TableHead className='text-white font-bold border-r border-white/20'>NISN</TableHead>
                                    <TableHead className='text-white font-bold border-r border-white/20'>Jenis Kelamin</TableHead>
                                    <TableHead className='text-white font-bold border-r border-white/20'>Tempat Tanggal Lahir</TableHead>
                                    <TableHead className='text-white font-bold text-center'>Aksi</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {students.map((student, index) => (
                                    <TableRow
                                        key={student.id}
                                        className={index % 2 === 0 ? "bg-white hover:bg-[#f0f1f3]" : "bg-[#f8f9fa] hover:bg-[#f0f1f3]"}

                                    >
                                        <TableCell className="font-medium text-[#2d3a8c] border-r border-[#e6e9f5]">
                                            <div className="flex items-center space-x-3">
                                                <div className="w-10 h-10  rounded-full overflow-hidden bg-[#e6e9f5] flex items-center justify-center">
                                                    {student.foto_url ? (
                                                        <img
                                                            src={student.foto_url}
                                                            alt={student.nama_siswa}
                                                            className="w-full h-full object-cover"
                                                        />
                                                    ) : (
                                                        <span className="text-sm font-bold text-[#4f5bd5]">
                                                            {student.nama_siswa.charAt(0).toUpperCase()}
                                                        </span>
                                                    )}
                                                </div>
                                                <span>{student.nama_siswa}</span>
                                            </div>
                                        </TableCell>
                                        <TableCell className="border-r border-[#e6e9f5]">
                                            <div className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-[#e6e9f5] text-[#2d3a8c]">
                                                {`${student.class_room.nama_kelas}-${student.class_room.sub_kelas}`}
                                            </div>
                                        </TableCell>
                                        <TableCell className="border-r border-[#e6e9f5]">
                                            <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                                A
                                            </span>
                                        </TableCell>
                                        <TableCell className="border-r border-[#e6e9f5]">{student.panggilan}</TableCell>
                                        <TableCell className="border-r border-[#e6e9f5] text-sm">{student.nisn}</TableCell>
                                        <TableCell className="border-r border-[#e6e9f5]">
                                            <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${
                                                student.jenis_kelamin === 'Laki-laki'
                                                    ? 'bg-blue-100 text-blue-800'
                                                    : 'bg-pink-100 text-pink-800'
                                            }`}>
                                                {student.jenis_kelamin}
                                            </span>
                                        </TableCell>
                                        <TableCell className="border-r border-[#e6e9f5] text-sm">
                                            {`${student.tempat_lahir}, ${student.tanggal_lahir}`}
                                        </TableCell>
                                        <TableCell className="text-center">
                                            <div className="flex items-center justify-center space-x-2">
                                                <Link href={route('students.edit', student.id)}>
                                                    <Button
                                                        size="sm"
                                                        className="bg-[#2d3a8c] hover:bg-[#4f5bd5] font-medium"
                                                    >
                                                        <Edit className="w-[15px] h-[15px]" />
                                                        Edit
                                                    </Button>
                                                </Link>
                                                <Button
                                                    size="sm"
                                                    variant="destructive"
                                                    disabled={processing}
                                                    onClick={() => handleDelete(student.id, student.nama_siswa)}
                                                    className="bg-red-500 hover:bg-red-600 font-medium"
                                                >
                                                    <Trash2 className="w-3 h-3" />
                                                    Hapus
                                                </Button>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))}
                                {students.length === 0 && (
                                    <TableRow>
                                        <TableCell colSpan={9} className="text-center py-16">
                                            <div className="flex flex-col items-center space-y-4">
                                                <div className="w-16 h-16 bg-[#e6e9f5] rounded-full flex items-center justify-center">
                                                    <Users className="w-8 h-8 text-[#4f5bd5]" />
                                                </div>
                                                <div>
                                                    <div className="text-[#2d3a8c] font-semibold text-lg mb-1">
                                                        Belum ada data siswa
                                                    </div>
                                                    <div className="text-[#5a5a89] text-sm">
                                                        Pilih kelas terlebih dahulu untuk melihat data atau import siswa baru
                                                    </div>
                                                </div>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </div>
                </Card>
            </div>
        </AppLayout>
    );
}
