import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from '@/components/ui/select';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { useEffect, useRef } from 'react';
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
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { BookOpen, Plus, Upload, Edit, Trash2, List, ClipboardList, Download } from 'lucide-react';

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
    const pageProps = usePage().props as unknown;
    const { flash } = pageProps as PageProps;

    const fileInputRef = useRef<HTMLInputElement>(null);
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

            // Clear the file input visually
            if (fileInputRef.current) {
                fileInputRef.current.value = '';
            }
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
            <div className='p-6 bg-[#f5f6fa] min-h-screen'>
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-[#2d3a8c] mb-2">Capaian Pembelajaran</h1>
                    <p className="text-[#5a5a89]">Kelola capaian pembelajaran dan sub capaian untuk kurikulum</p>
                </div>

                {/* Filters and Actions Section */}
                <Card className="bg-white border-[#e6e9f5] shadow-lg rounded-lg p-6 mb-6">
                    {/* Main Content */}
                    <div className="space-y-6">
                        {/* Filters Row */}
                        <div className="flex justify-between gap-4">
                            <div className='flex gap-4'>
                                <div className="flex items-center space-x-3">
                                    <Label htmlFor="semester-select" className="text-sm font-semibold text-[#2d3a8c] whitespace-nowrap">
                                        Semester
                                    </Label>
                                    <Select
                                        value={selected_semester || undefined}
                                        onValueChange={(value) => {
                                            router.get(route("capaian-pembelajaran.index"), { semester_id: value, kelas_id: selected_kelas });
                                        }}
                                    >
                                        <SelectTrigger className="w-44 h-10 border-[#e6e9f5] focus:border-[#4f5bd5] focus:ring-[#4f5bd5]">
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

                                <div className="flex items-center space-x-3">
                                    <Label htmlFor="kelas-select" className="text-sm font-semibold text-[#2d3a8c] whitespace-nowrap">
                                        Kelas
                                    </Label>
                                    <Select
                                        value={selected_kelas || undefined}
                                        onValueChange={(value) => {
                                            router.get(route("capaian-pembelajaran.index"), { semester_id: selected_semester, kelas_id: value });
                                        }}
                                    >
                                        <SelectTrigger className="w-44 h-10 border-[#e6e9f5] focus:border-[#4f5bd5] focus:ring-[#4f5bd5]">
                                            <SelectValue placeholder="Pilih Kelas" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectGroup>
                                                <SelectLabel>Kelas</SelectLabel>
                                                {kelas.map((kls) => (
                                                    <SelectItem key={kls.id} value={String(kls.id)}>
                                                        {`${kls.nama_kelas}-${kls.sub_kelas}`}
                                                    </SelectItem>
                                                ))}
                                            </SelectGroup>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>

                            <Link href={route('capaian-pembelajaran.create', { semester_id: selected_semester, kelas_id: selected_kelas })}>
                                <Button
                                    disabled={!selected_semester || !selected_kelas}
                                    className="bg-[#2d3a8c] hover:bg-[#4f5bd5] disabled:bg-gray-400 disabled:cursor-not-allowed h-10 px-4 font-semibold flex items-center gap-2 text-sm"
                                >
                                    <Plus className="w-4 h-4" />
                                    Buat Capaian
                                </Button>
                            </Link>
                        </div>

                        {/* Actions Row */}
                        <div className="flex justify-between gap-4">
                            {/* Import Form */}
                            <form onSubmit={handleImportSubmit} className='flex items-center gap-2 flex-1 lg:flex-initial lg:min-w-0'>
                                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 w-full lg:w-auto flex-1">
                                    <Input
                                        id="import-file"
                                        type="file"
                                        accept='.xlsx,.xls,.csv'
                                        ref={fileInputRef}
                                        onChange={(e) =>
                                            setData("file", e.target.files ? e.target.files[0] : null)
                                        }
                                        className="h-10 border-[#e6e9f5] focus:border-[#4f5bd5] focus:ring-[#4f5bd5] w-full sm:w-64 flex-1"
                                        placeholder="Pilih file Excel..."
                                    />
                                     <Button
                                        type="submit"
                                        disabled={processing || !data.file}
                                        className="h-10 px-4 bg-[#2d3a8c] hover:bg-[#4f5bd5] font-semibold flex items-center gap-2 w-full sm:w-auto text-sm whitespace-nowrap"
                                    >
                                        <Upload className="w-4 h-4" />
                                        {processing ? 'Mengimport...' : 'Import Excel'}
                                    </Button>
                                </div>
                            </form> 

                            {/* Right Actions */}
                            <div className="flex flex-wrap gap-2">
                                <Button
                                    type="button"
                                    variant="outline"
                                    className="bg-green-600 hover:bg-green-500 disabled:bg-gray-400 disabled:cursor-not-allowed text-white hover:text-white h-10 px-4 font-semibold flex items-center gap-2 border-green-500 text-sm"
                                    onClick={() => {
                                        const params: any = {};

                                        if (selected_semester) {
                                            params.semester_id = selected_semester;
                                        }

                                        if (selected_kelas) {
                                            params.kelas_id = selected_kelas;
                                        }

                                        const url = Object.keys(params).length > 0
                                            ? route('capaian-pembelajaran.download-format', params)
                                            : route('capaian-pembelajaran.download-format');

                                        const link = document.createElement('a');
                                        link.href = url;
                                        link.download = '';
                                        document.body.appendChild(link);
                                        link.click();
                                        document.body.removeChild(link);
                                    }}
                                    disabled={!selected_semester || !selected_kelas}
                                >
                                    <Download className="w-4 h-4" />
                                    Download Format
                                </Button>
                            </div>

                            
                        </div>
                    </div>
                </Card>

                {/* Table - Only show if both semester and class are selected */}
                <Card className="bg-white border-[#e6e9f5] shadow-lg rounded-lg overflow-hidden">
                    <div className="overflow-x-auto">
                        <Table className='table-fixed w-full'>
                            <TableHeader className="bg-gradient-to-r from-[#2d3a8c] to-[#4f5bd5]">
                                <TableRow className="hover:bg-transparent">
                                    <TableHead className='text-white font-bold border-r border-white/20 w-5 text-center'>No</TableHead>
                                    <TableHead className='text-white font-bold border-r border-white/20 w-34'>Capaian Pembelajaran</TableHead>
                                    <TableHead className='text-white font-bold border-r border-white/20 w-8 text-center'>Kelas</TableHead>
                                    <TableHead className='text-white font-bold border-r border-white/20 w-96'>Sub Capaian Pembelajaran</TableHead>
                                    <TableHead className='text-white font-bold text-center w-14'>Aksi</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {capaianPembelajaran.map((cp, index) => (
                                    <TableRow
                                        key={cp.id}
                                        className={index % 2 === 0 ? "bg-white hover:bg-[#f0f1f3]" : "bg-[#f8f9fa] hover:bg-[#f0f1f3]"}

                                    >
                                        <TableCell className="border-r border-[#e6e9f5] font-medium text-[#2d3a8c] text-center w-5">
                                            {index + 1}
                                        </TableCell>
                                        <TableCell className="border-r border-[#e6e9f5] align-top pt-4 w-34">
                                            <div className="font-semibold text-[#2d3a8c] flex items-start gap-2">
                                                <span className="break-words leading-normal whitespace-normal">{cp.nama_capaian}</span>
                                            </div>
                                        </TableCell>
                                        <TableCell className="border-r border-[#e6e9f5] align-top pt-4 w-8">
                                            <div className="text-sm text-center">
                                                {cp.class_room ? (
                                                    <Badge variant="secondary" className="bg-[#e6e9f5] text-[#2d3a8c] hover:bg-[#d4d8f0]">
                                                        {cp.class_room.nama_kelas}-{cp.class_room.sub_kelas}
                                                    </Badge>
                                                ) : (
                                                    <Badge variant="outline" className="border-[#e6e9f5] text-[#5a5a89]">
                                                        <BookOpen className="w-3 h-3 mr-1" />
                                                        Umum
                                                    </Badge>
                                                )}
                                            </div>
                                        </TableCell>
                                        <TableCell className="border-r border-[#e6e9f5] w-96">
                                            {cp.sub_capaian_pembelajaran && cp.sub_capaian_pembelajaran.length > 0 ? (
                                                <div className="space-y-2 max-h-80 overflow-y-auto pr-2">
                                                    {cp.sub_capaian_pembelajaran.map((sub, subIndex) => (
                                                        <div key={sub.id} className="flex items-start space-x-2 group">
                                                            <span className="inline-flex items-center justify-center w-6 h-6 text-xs font-bold text-white bg-[#4f5bd5] rounded-full flex-shrink-0 mt-0.5">
                                                                {subIndex + 1}
                                                            </span>
                                                            <span className="text-sm text-gray-700 leading-relaxed flex-1 group-hover:text-[#2d3a8c] transition-colors break-words whitespace-normal ">
                                                                {sub.nama_sub_capaian}
                                                            </span>
                                                        </div>
                                                    ))}
                                                    {cp.sub_capaian_pembelajaran.length > 3 && (
                                                        <div className="text-xs text-[#5a5a89] pt-2 border-t border-[#e6e9f5] flex items-center gap-1">
                                                            <List className="w-3 h-3" />
                                                            Total {cp.sub_capaian_pembelajaran.length} sub capaian
                                                        </div>
                                                    )}
                                                </div>
                                            ) : (
                                                <div className="flex items-center justify-center h-16">
                                                    <div className="text-center">
                                                        <List className="w-8 h-8 text-[#e6e9f5] mx-auto mb-1" />
                                                        <span className="text-[#5a5a89] text-sm">Belum ada sub capaian</span>
                                                    </div>
                                                </div>
                                            )}
                                        </TableCell>
                                        <TableCell className="text-center align-top pt-4 w-14">
                                            <div className="flex flex-col gap-2">
                                                <Link href={route('capaian-pembelajaran.edit', cp.id)}>
                                                    <Button size="sm" className="bg-[#2d3a8c] hover:bg-[#4f5bd5] w-full font-medium">
                                                        Edit
                                                    </Button>
                                                </Link>
                                                <Button
                                                    onClick={() => handleDelete(cp.id, cp.nama_capaian)}
                                                    size="sm"
                                                    variant="destructive"
                                                    className="bg-red-500 hover:bg-red-600 w-full font-medium"
                                                >
                                                    Hapus
                                                </Button>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))}
                                {/* Empty State - Show if semester or class is not selected */}
                                {(!selected_semester || !selected_kelas) ? (
                                    <TableRow>
                                        <TableCell colSpan={5} className="text-center py-16">
                                        <div className="flex flex-col items-center justify-center py-32">
                                            <div className="w-24 h-24 bg-[#e6e9f5] rounded-full flex items-center justify-center mb-6">
                                                <ClipboardList className="w-12 h-12 text-[#4f5bd5]" />
                                            </div>
                                            <div className="text-center max-w-md">
                                                <h3 className="text-xl font-bold text-[#2d3a8c] mb-2">
                                                    Pilih Semester dan Kelas
                                                </h3>
                                                <p className="text-[#5a5a89] mb-6">
                                                    Pilih semester dan kelas terlebih dahulu untuk melihat data capaian pembelajaran
                                                </p>
                                            </div>
                                        </div>
                                        </TableCell>
                                    </TableRow>
                                ) : capaianPembelajaran.length === 0 && (
                                    <TableRow>
                                        <TableCell colSpan={5} className="text-center py-16">
                                            <div className="flex flex-col items-center space-y-4">
                                                <div className="w-16 h-16 bg-[#e6e9f5] rounded-full flex items-center justify-center">
                                                    <ClipboardList className="w-8 h-8 text-[#4f5bd5]" />
                                                </div>
                                                <div>
                                                    <div className="text-[#2d3a8c] font-semibold text-lg mb-1">
                                                        Belum ada data capaian pembelajaran
                                                    </div>
                                                    <div className="text-[#5a5a89] text-sm">
                                                        Buat capaian pembelajaran baru untuk kelas ini
                                                    </div>
                                                </div>
                                            </div>
                                        </TableCell>
                                    </TableRow>)
                                }
                            </TableBody>
                        </Table>
                    </div>
                </Card>

                
            </div>
        </AppLayout>
    );
}
