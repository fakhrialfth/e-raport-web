import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from '@/components/ui/select';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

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
}

export default function Edit({ capaianPembelajaran, semesters, kelas }: PageProps) {
    const { flash } = usePage().props as PageProps;

    // Initialize sub capaian from existing data or empty array
    const existingSubCapaian = capaianPembelajaran.sub_capaian_pembelajaran?.map(sub => sub.nama_sub_capaian) || [];
    const [subCapaianInputs, setSubCapaianInputs] = useState<string[]>(
        existingSubCapaian.length > 0 ? existingSubCapaian : ['']
    );

    const {data, setData, put, processing, errors } = useForm({
        semester_id: String(capaianPembelajaran.semester_id),
        kelas_id: String(capaianPembelajaran.kelas_id || ''),
        nama_capaian: capaianPembelajaran.nama_capaian,
        sub_capaian: subCapaianInputs,
    });

    const addSubCapaianInput = () => {
        const newInputs = [...subCapaianInputs, ''];
        setSubCapaianInputs(newInputs);
        setData('sub_capaian', newInputs);
    };

    const removeSubCapaianInput = (index: number) => {
        const newInputs = subCapaianInputs.filter((_, i) => i !== index);
        setSubCapaianInputs(newInputs);
        setData('sub_capaian', newInputs);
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

            <div className='w-8/12 p-4'>
                <form onSubmit={handleSubmit} className='space-y-4'>
                    <div className='gap-1.5'>
                        <Label htmlFor="semester_id" required>Semester</Label>
                        <Select
                            value={data.semester_id}
                            onValueChange={(value) => setData('semester_id', value)}
                        >
                            <SelectTrigger>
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

                    <div className='gap-1.5'>
                        <Label htmlFor="kelas_id">Kelas</Label>
                        <Select
                            value={data.kelas_id}
                            onValueChange={(value) => setData('kelas_id', value)}
                        >
                            <SelectTrigger>
                                <SelectValue placeholder="Pilih Kelas (Opsional)" />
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

                    <div className='gap-1.5'>
                        <Label htmlFor="nama_capaian" required>Nama Capaian Pembelajaran</Label>
                        <Input
                            placeholder="Masukkan nama capaian pembelajaran"
                            value={data.nama_capaian}
                            onChange={(e) => setData('nama_capaian', e.target.value)}
                        />
                    </div>

                    <div className='gap-1.5'>
                        <Label>Sub Capaian Pembelajaran</Label>
                        <div className='space-y-2'>
                            {subCapaianInputs.map((subCapaian, index) => (
                                <div key={index} className='flex items-center space-x-2'>
                                    <Input
                                        placeholder={`Masukkan sub capaian pembelajaran ${index + 1}`}
                                        value={subCapaian}
                                        onChange={(e) => updateSubCapaianInput(index, e.target.value)}
                                    />
                                    {subCapaianInputs.length > 1 && (
                                        <Button
                                            type="button"
                                            onClick={() => removeSubCapaianInput(index)}
                                            variant="destructive"
                                            size="sm"
                                        >
                                            Hapus
                                        </Button>
                                    )}
                                </div>
                            ))}
                            <Button
                                type="button"
                                onClick={addSubCapaianInput}
                                variant="outline"
                                size="sm"
                                className="mt-2"
                            >
                                + Tambah Sub Capaian
                            </Button>
                        </div>
                    </div>

                    <div className="flex space-x-2">
                        <Button disabled={processing} type="submit" className='flex-1'>
                            {processing ? 'Menyimpan...' : 'Update Capaian Pembelajaran'}
                        </Button>
                    </div>
                </form>
            </div>
        </AppLayout>
    );
}
