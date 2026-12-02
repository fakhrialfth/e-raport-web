import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from '@/components/ui/select';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Calendar, GraduationCap, Target, Plus, Trash2, BookOpen, Save, List, UserRound } from 'lucide-react';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Capaian Pembelajaran',
        href: '/capaian-pembelajaran',
    },
    {
        title: 'Edit Capaian Pembelajaran',
        href: '/capaian-pembelajaran/edit',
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
    classRoom?: {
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
    capaianPembelajaran: CapaianPembelajaran,
    semesters: Semester[],
    kelas: Kelas[],
    selected_semester?: string,
    selected_kelas?: string,
}

export default function Edit({ capaianPembelajaran, semesters, kelas, selected_kelas, selected_semester }: PageProps) {
    const pageProps = usePage().props as unknown;
    const { flash } = pageProps as PageProps;
    const currentSemester = selected_semester || capaianPembelajaran.semester_id || null;
    const currentKelas = selected_kelas || capaianPembelajaran.kelas_id || null;

    // Initialize sub capaian from existing data or empty array.
    // ID sub capaian ikut dikirim agar server hanya mengubah yang berubah
    // (nilai siswa yang terhubung ke sub capaian tidak ikut terhapus).
    const existingSub = capaianPembelajaran.sub_capaian_pembelajaran || [];
    const [subCapaianInputs, setSubCapaianInputs] = useState<string[]>(
        existingSub.length > 0 ? existingSub.map(sub => sub.nama_sub_capaian) : ['']
    );
    const [subCapaianIds, setSubCapaianIds] = useState<(number | null)[]>(
        existingSub.length > 0 ? existingSub.map(sub => sub.id) : [null]
    );

    const {data, setData, put, processing, errors } = useForm({
        semester_id: String(capaianPembelajaran.semester_id),
        kelas_id: String(capaianPembelajaran.kelas_id || ''),
        nama_capaian: capaianPembelajaran.nama_capaian,
        sub_capaian: subCapaianInputs,
        sub_capaian_ids: subCapaianIds,
    });

    const addSubCapaianInput = () => {
        const newInputs = [...subCapaianInputs, ''];
        const newIds = [...subCapaianIds, null];
        setSubCapaianInputs(newInputs);
        setSubCapaianIds(newIds);
        setData(prev => ({ ...prev, sub_capaian: newInputs, sub_capaian_ids: newIds }));
    };

    const removeSubCapaianInput = (index: number) => {
        const newInputs = subCapaianInputs.filter((_, i) => i !== index);
        const newIds = subCapaianIds.filter((_, i) => i !== index);
        setSubCapaianInputs(newInputs);
        setSubCapaianIds(newIds);
        setData(prev => ({ ...prev, sub_capaian: newInputs, sub_capaian_ids: newIds }));
    };

    const updateSubCapaianInput = (index: number, value: string) => {
        const newInputs = [...subCapaianInputs];
        newInputs[index] = value;
        setSubCapaianInputs(newInputs);
        setData('sub_capaian', newInputs);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        put(route('capaian-pembelajaran.update', capaianPembelajaran.id));
    }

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
        if (errors && Object.keys(errors).length > 0) {
            const firstError = Object.values(errors)[0];
            toast.error(firstError as string);
        }
    }, [flash, errors]);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Edit Capaian Pembelajaran" />
            <div className='p-6 bg-[#f5f6fa] min-h-screen'>
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-[#2d3a8c] mb-2">Edit Capaian Pembelajaran</h1>
                    <p className="text-[#5a5a89]">Perbarui capaian pembelajaran dan sub capaian yang ada</p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Preview Card */}
                    {/* <div className="lg:col-span-1">
                        <Card className="bg-white border-[#e6e9f5] shadow-lg overflow-hidden">
                            <CardHeader className="bg-gradient-to-r from-[#2d3a8c] to-[#4f5bd5] text-white">
                                <CardTitle className="flex items-center gap-2 py-6">
                                    <BookOpen className="w-5 h-5" />
                                    Preview
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="p-6 space-y-4">
                                <div className="space-y-3">
                                    <div className="flex items-center gap-3 text-sm text-[#5a5a89]">
                                        <span>Semester: {semesters.find(s => s.id === Number(data.semester_id))?.nama_semester || 'Belum dipilih'}</span>
                                    </div>

                                    <div className="flex items-center gap-3 text-sm text-[#5a5a89]">
                                        <span>Kelas: {data.kelas_id ?
                                            kelas.find(k => k.id === Number(data.kelas_id)) ?
                                                `${kelas.find(k => k.id === Number(data.kelas_id))?.nama_kelas}-${kelas.find(k => k.id === Number(data.kelas_id))?.sub_kelas}` :
                                                'Belum dipilih' :
                                            'Umum'}</span>
                                    </div>

                                    {data.nama_capaian && (
                                        <div className="p-4 bg-[#e6e9f5] rounded-lg">
                                            <div className="flex items-start gap-2">
                                                <div>
                                                    <h4 className="font-semibold text-[#2d3a8c] mb-2">{data.nama_capaian}</h4>
                                                    {subCapaianInputs.filter(sub => sub.trim()).length > 0 && (
                                                        <div className="space-y-1">
                                                            <p className="text-xs text-[#5a5a89] mb-2">Sub Capaian:</p>
                                                            {subCapaianInputs.filter(sub => sub.trim()).map((sub, index) => (
                                                                <div key={index} className="flex items-center gap-2">
                                                                    <span className="inline-flex items-center justify-center w-5 h-5 text-xs font-bold text-white bg-[#4f5bd5] rounded-full">
                                                                        {index + 1}
                                                                    </span>
                                                                    <span className="text-xs text-gray-700">{sub}</span>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    <div className="pt-2">
                                        <div className="flex items-center gap-2 text-sm text-[#5a5a89]">
                                            <span>Total Sub Capaian: {subCapaianInputs.filter(sub => sub.trim()).length}</span>
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div> */}

                    {/* Form */}
                    <div className="lg:col-span-2">
                        <Card className="bg-white border-[#e6e9f5] shadow-lg">
                            <CardContent className="p-6">
                                <form onSubmit={handleSubmit} className="space-y-6">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div className="space-y-2">
                                            <Label htmlFor="semester_id" className="text-base font-semibold text-[#2d3a8c] flex items-center gap-2">
                                                Semester *
                                            </Label>
                                            <Select
                                                value={data.semester_id}
                                                onValueChange={(value) => setData('semester_id', value)}
                                            >
                                                <SelectTrigger className="h-11 rounded-lg border-[#e6e9f5] focus:border-[#4f5bd5] focus:ring-[#4f5bd5]">
                                                    <SelectValue placeholder="Pilih Semester" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectGroup>
                                                        <SelectLabel>Semester</SelectLabel>
                                                        {semesters.map((semester) => (
                                                            <SelectItem key={semester.id} value={String(semester.id)}>
                                                                {semester.nama_semester}
                                                            </SelectItem>
                                                        ))}
                                                    </SelectGroup>
                                                </SelectContent>
                                            </Select>
                                        </div>

                                        <div className="space-y-2">
                                            <Label htmlFor="kelas_id" className="text-base font-semibold text-[#2d3a8c] flex items-center gap-2">
                                                Kelas *
                                            </Label>
                                            <Select
                                                value={data.kelas_id}
                                                onValueChange={(value) => setData('kelas_id', value)}
                                            >
                                                <SelectTrigger className="h-11 rounded-lg border-[#e6e9f5] focus:border-[#4f5bd5] focus:ring-[#4f5bd5]">
                                                    <SelectValue placeholder="Pilih Kelas atau biarkan kosong untuk umum" />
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

                                    <div className="space-y-2">
                                        <Label htmlFor="nama_capaian" className="text-base font-semibold text-[#2d3a8c] flex items-center gap-2">
                                            Nama Capaian Pembelajaran *
                                        </Label>
                                        <Input
                                            placeholder="Masukkan nama capaian pembelajaran"
                                            value={data.nama_capaian}
                                            onChange={(e) => setData('nama_capaian', e.target.value)}
                                            className="h-11 rounded-lg border-[#e6e9f5] focus:border-[#4f5bd5] focus:ring-[#4f5bd5]"
                                        />
                                    </div>

                                    <div className="space-y-4">
                                        <div className="flex items-center justify-between">
                                            <Label className="text-base font-semibold text-[#2d3a8c] flex items-center gap-2">
                                                Sub Capaian Pembelajaran
                                            </Label>
                                            <span className="text-sm text-[#5a5a89]">
                                                {subCapaianInputs.filter(sub => sub.trim()).length} sub capaian
                                            </span>
                                        </div>

                                        <div className='space-y-3 p-4 bg-[#f5f6fa] rounded-lg'>
                                            {subCapaianInputs.map((subCapaian, index) => (
                                                <div key={index} className='flex items-center gap-3 group'>
                                                    <div className="flex items-center justify-center w-6 h-6 text-xs font-bold text-white bg-[#4f5bd5] rounded-full flex-shrink-0">
                                                        {index + 1}
                                                    </div>
                                                    <Input
                                                        placeholder={`Masukkan sub capaian pembelajaran ${index + 1}`}
                                                        value={subCapaian}
                                                        onChange={(e) => updateSubCapaianInput(index, e.target.value)}
                                                        className="flex-1 h-11 border-[#e6e9f5] focus:border-[#4f5bd5] focus:ring-[#4f5bd5]"
                                                    />
                                                    {subCapaianInputs.length > 1 && (
                                                        <Button
                                                            type="button"
                                                            onClick={() => removeSubCapaianInput(index)}
                                                            variant="destructive"
                                                            size="sm"
                                                            className="opacity-0 group-hover:opacity-100 transition-opacity"
                                                        >
                                                            <Trash2 className="w-4 h-4" />
                                                        </Button>
                                                    )}
                                                </div>
                                            ))}

                                            <Button
                                                type="button"
                                                onClick={addSubCapaianInput}
                                                variant="outline"
                                                className="w-full h-11 border-[#e6e9f5] text-[#2d3a8c] hover:bg-[#e6e9f5] font-semibold flex items-center gap-2"
                                            >
                                                <Plus className="w-4 h-4" />
                                                Tambah Sub Capaian
                                            </Button>
                                        </div>
                                    </div>

                                    <div className="pt-6 flex justify-end gap-3">
                                        <Link href={route("capaian-pembelajaran.index", { semester_id: currentSemester, kelas_id: currentKelas })}>
                                            <Button
                                                variant="outline"
                                                className="px-6 py-3 border-[#e6e9f5] text-[#2d3a8c] hover:bg-[#e6e9f5] font-semibold"
                                            >
                                                Batal
                                            </Button>
                                        </Link>
                                        <Button
                                            disabled={processing}
                                            type="submit"
                                            className="px-8 py-3 bg-[#2d3a8c] hover:bg-[#4f5bd5] text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-300 flex items-center gap-2"
                                        >
                                            {processing ? 'Menyimpan...' : 'Update Capaian Pembelajaran'}
                                        </Button>
                                    </div>
                                </form>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
