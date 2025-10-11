import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from '@/components/ui/select';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { useEffect } from 'react';
import { toast } from 'sonner';
import { router } from '@inertiajs/react';
import {
    Table,
    TableBody,
    TableCaption,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Capaian Pembelajaran',
        href: '/capaian-pembelajaran',
    },
];

interface SubCapaian {
    id: number,
    nama_sub_capaian: string,
    capaian_pembelajaran_id: number,
}

interface CapaianPembelajaran {
    id: number,
    nama_capaian: string,
    semester_id: number,
    kelas_id: number | null,
    semester: {
        id: number,
        nama_semester: string,
    },
    class_room?: {
        id: number,
        nama_kelas: string,
        sub_kelas: string,
    },
    sub_capaian_pembelajaran?: SubCapaian[]
}

interface Semester {
    id: number,
    nama_semester: string,
}

interface Kelas {
    id: number,
    nama_kelas: string,
    sub_kelas: string,
}

interface PageProps {
    flash: {
        message?: string;
        error?: string;
        warning?: string;
    },
    capaianPembelajaran: CapaianPembelajaran[],
    semesters: Semester[],
    kelas: Kelas[],
    selected_semester: string,
    selected_kelas: string
}

export default function Index({ capaianPembelajaran, semesters, kelas, selected_semester, selected_kelas }: PageProps) {
    const { flash } = usePage().props as PageProps;

    const { data, setData, post, processing, delete: destroy } = useForm<{ file: File | null }>({
        file: null,
    });

    const handleDelete = (id: number, name: string) => {
        if(confirm(`Apakah anda yakin akan menghapus data capaian pembelajaran "${name}"?`)){
            destroy(route("capaian-pembelajaran.destroy", id));
        }
    }

    const handleImportSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if (data.file) {
            post(route("capaian-pembelajaran.import", {
                semester_id: selected_semester,
                kelas_id: selected_kelas
            }));
            setData('file', null);
        } else {
            toast.error("Tidak ada file yang anda input");
        }
    };
    

    useEffect(() => {
        if (flash.message) {
            toast.success(flash.message as string);
        }
        if (flash.error) {
            toast.error(flash.error as string);
        }
        if (flash.warning) {
            toast.warning(flash.warning as string);
        }
    }, [flash]);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Capaian Pembelajaran" />

            <div className='flex items-center space-x-6 m-4'>
                <div className='flex items-center space-x-4'>
                    <div className='flex items-center space-x-2'>
                        <Label>Pilih Semester</Label>
                        <Select
                            value={selected_semester || undefined}
                            onValueChange={(value) => {
                                router.get(route("capaian-pembelajaran.index"), { semester_id: value, kelas_id: selected_kelas });
                            }}
                        >
                            <SelectTrigger className="w-[200px]">
                                <SelectValue placeholder="Pilih Semester" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectGroup>
                                    <SelectLabel>Pilih Semester</SelectLabel>
                                    {semesters.map((semester) => (
                                        <SelectItem key={semester.id} value={String(semester.id)}>
                                            {semester.nama_semester}
                                        </SelectItem>
                                    ))}
                                </SelectGroup>
                            </SelectContent>
                        </Select>
                    </div>

                    {selected_semester && (
                        <div className='flex items-center space-x-2'>
                            <Label>Pilih Kelas</Label>
                            <Select
                                value={selected_kelas || undefined}
                                onValueChange={(value) => {
                                    const kelasId = value === "all" ? null : value;
                                    router.get(route("capaian-pembelajaran.index"), { semester_id: selected_semester, kelas_id: kelasId });
                                }}
                            >
                                <SelectTrigger className="w-[200px]">
                                    <SelectValue placeholder="Semua Kelas" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectGroup>
                                        <SelectLabel>Kelas</SelectLabel>
                                        <SelectItem value="all">Semua Kelas</SelectItem>
                                        {kelas.map((kls) => (
                                            <SelectItem key={kls.id} value={String(kls.id)}>
                                                {`${kls.nama_kelas}-${kls.sub_kelas}`}
                                            </SelectItem>
                                        ))}
                                    </SelectGroup>
                                </SelectContent>
                            </Select>
                        </div>
                    )}
                </div>

                {selected_semester && (
                    <div className="flex space-x-2">
                        <div className="">
                            <Link href={route('capaian-pembelajaran.create', { semester_id: selected_semester, kelas_id: selected_kelas === "all" ? null : selected_kelas })}>
                                <Button>Buat Capaian Pembelajaran</Button>
                            </Link>
                        </div>
                        <div className="">
                            <form onSubmit={handleImportSubmit} className='flex space-x-2 items-center'>
                                <Label htmlFor="import-file">Import Excel</Label>
                                <Input
                                    id="import-file"
                                    type="file"
                                    accept='.xlsx,.xls,.csv'
                                    onChange={(e) =>
                                        setData("file", e.target.files ? e.target.files[0] : null)
                                    }
                                />
                                <Button type="submit" disabled={processing} variant="outline">
                                    {processing ? 'Mengimport...' : 'Upload'}
                                </Button>
                            </form>
                        </div>
                    </div>
                )}
            </div>

            <div className='m-4'>
                <Table>
                    <TableCaption>Daftar Capaian Pembelajaran</TableCaption>
                    <TableHeader>
                        <TableRow className='bg-gray-300 hover:bg-gray-300'>
                            <TableHead className='font-bold w-16'>No</TableHead>
                            <TableHead className='font-bold w-20'>Capaian Pembelajaran</TableHead>
                            <TableHead className='font-bold w-20'>Kelas</TableHead>
                            <TableHead className='font-bold min-w-64'>Sub Capaian Pembelajaran</TableHead>
                            <TableHead className="font-bold text-center w-20">Action</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {capaianPembelajaran.map((cp, index) => (
                            <TableRow className={ (index + 1) % 2 === 0 ? `bg-gray-100 hover:bg-gray-200` : `bg-white hover:bg-gray-200` } key={cp.id}>
                                <TableCell className="align-top pt-4">{index + 1}</TableCell>
                                <TableCell className="align-top pt-4">
                                    <div className="font-medium text-gray-900">{cp.nama_capaian}</div>
                                </TableCell>
                                <TableCell className="align-top pt-4">
                                    <div className="text-sm">
                                        {cp.class_room ? (
                                            <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                                {cp.class_room.nama_kelas}-{cp.class_room.sub_kelas}
                                            </span>
                                        ) : (
                                            <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                                                Umum
                                            </span>
                                        )}
                                    </div>
                                </TableCell>
                                <TableCell>
                                    {cp.sub_capaian_pembelajaran && cp.sub_capaian_pembelajaran.length > 0 ? (
                                        <div className="space-y-1 max-h-32 overflow-y-auto">
                                            {cp.sub_capaian_pembelajaran.map((sub, subIndex) => (
                                                <div key={sub.id} className="flex space-x-2">
                                                    <span className="text-xs font-semibold text-blue-600 bg-blue-50 px-2 py-1 rounded-full">
                                                        {subIndex + 1}
                                                    </span>
                                                    <span className="text-sm text-gray-700 whitespace-normal leading-relaxed">
                                                        {sub.nama_sub_capaian}
                                                    </span>
                                                </div>
                                            ))}
                                            {cp.sub_capaian_pembelajaran.length > 3 && (
                                                <div className="text-xs text-gray-500 italic pt-1 border-t">
                                                    Total {cp.sub_capaian_pembelajaran.length} sub capaian
                                                </div>
                                            )}
                                        </div>
                                    ) : (
                                        <div className="flex items-center justify-center h-12">
                                            <span className="text-gray-400 text-sm italic">Belum ada sub capaian</span>
                                        </div>
                                    )}
                                </TableCell>
                                <TableCell className="text-center space-x-2 align-top pt-4">
                                    <div className="flex flex-col space-y-2">
                                        <Link href={route('capaian-pembelajaran.edit', cp.id)}>
                                            <Button size="sm" className="bg-blue-600 hover:bg-blue-700 w-full">
                                                Edit
                                            </Button>
                                        </Link>
                                        <Button
                                            onClick={() => handleDelete(cp.id, cp.nama_capaian)}
                                            size="sm"
                                            className="bg-red-500 hover:bg-red-700 w-full"
                                        >
                                            Hapus
                                        </Button>
                                    </div>
                                </TableCell>
                            </TableRow>
                        ))}
                        {capaianPembelajaran.length === 0 && (
                            <TableRow>
                                <TableCell colSpan={5} className="text-center py-12">
                                    <div className="flex flex-col items-center space-y-2">
                                        <div className="text-gray-400 text-lg">📋</div>
                                        <div className="text-gray-600 font-medium">
                                            Belum ada data capaian pembelajaran untuk filter yang dipilih
                                        </div>
                                        <div className="text-gray-400 text-sm">
                                            Pilih semester terlebih dahulu untuk melihat data
                                        </div>
                                    </div>
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                 </Table>
            </div>
        </AppLayout>
    );
}
