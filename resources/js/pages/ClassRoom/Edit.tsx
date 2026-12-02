import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, useForm } from '@inertiajs/react';
import { CircleAlert, School, Users, Crown, Plus, Presentation } from 'lucide-react';
import { useEffect } from 'react';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface Kelas{
    id: number,
    nama_kelas: string,
    sub_kelas: string,
    jumlah_siswa: string,
    wali_kelas_id: string,
    guru_pendamping_id?: string
}

interface Teacher {
  id: number;
  nama_guru: string;
}

interface Props {
  kelas: Kelas;
  teachers: Teacher[];
}

export default function Edit({kelas, teachers}: Props) {
    const {data, setData, put, processing, errors } = useForm({
        nama_kelas: kelas.nama_kelas,
        sub_kelas: kelas.sub_kelas,
        jumlah_siswa: kelas.jumlah_siswa,
        wali_kelas_id: kelas.wali_kelas_id,
        guru_pendamping_id: kelas.guru_pendamping_id || ''
    });

    const handleUpdate = (e: React.FormEvent) => {
        e.preventDefault();
        put(route('class-room.update', kelas.id))
    }

    useEffect(() => {
        if (Object.keys(errors).length > 0) {
            const firstError = Object.values(errors)[0];
            toast.error(firstError as string);
        }
    }, [errors]);

    const breadcrumbs: BreadcrumbItem[] = [
        {
            title: 'Data Kelas',
            href: '/class-room',
        },
        {
            title: 'Edit Kelas',
            href: `/class-room/${kelas.id}/edit`,
        },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Edit Kelas" />
            <div className='p-6 bg-[#f5f6fa] min-h-screen'>
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-[#2d3a8c] mb-2">Edit Data Kelas</h1>
                    <p className="text-[#5a5a89]">Perbarui informasi kelas {kelas.nama_kelas}-{kelas.sub_kelas}</p>
                </div>

                <div className="grid gap-6 lg:grid-cols-3">
                    {/* Info Section */}
                    <div className="lg:col-span-1">
                        <Card className="bg-white border-[#e6e9f5] shadow-lg overflow-hidden">
                            <CardContent className="p-0">
                                {/* Header */}
                                <div className="bg-gradient-to-r from-[#2d3a8c] to-[#4f5bd5] p-6 text-white text-center relative">
                                    <div className="absolute top-4 right-4">
                                        <School className="w-8 h-8 opacity-50" />
                                    </div>
                                    <div className="relative z-10">
                                        <div className="w-24 h-24 mx-auto mb-4 rounded-full bg-white/20 backdrop-blur-sm border-4 border-white/50 flex items-center justify-center">
                                            <School className="w-12 h-12 text-white" />
                                        </div>
                                        <h3 className="text-lg font-bold text-white">
                                            {data.nama_kelas ? `Kelas ${data.nama_kelas}` : 'Kelas'}
                                        </h3>
                                        <p className="text-white/80 text-sm mt-1">
                                            {data.sub_kelas ? `Sub Kelas ${data.sub_kelas}` : 'Sub Kelas'}
                                        </p>
                                    </div>
                                </div>

                                {/* Preview Info */}
                                <div className="p-6">
                                    <div className="space-y-3">
                                        <div className="flex items-center gap-3 text-sm text-[#5a5a89]">
                                            <Presentation className="w-4 h-4 text-[#4f5bd5]" />
                                            <span>Kelas {data.nama_kelas}</span>
                                        </div>
                                        {data.sub_kelas && (
                                            <div className="flex items-center gap-3 text-sm text-[#5a5a89]">
                                                <Presentation className="w-4 h-4 text-[#4f5bd5]" />
                                                <span>Sub Kelas {data.sub_kelas}</span>
                                            </div>
                                        )}
                                        <div className="flex items-center gap-3 text-sm text-[#5a5a89]">
                                            <Users className="w-4 h-4 text-[#4f5bd5]" />
                                            <span>{data.jumlah_siswa ?? 0} siswa</span>
                                        </div>
                                        {data.wali_kelas_id && (
                                            <div className="flex items-center gap-3 text-sm text-[#5a5a89]">
                                                <Crown className="w-4 h-4 text-[#4f5bd5]" />
                                                <span>{teachers.find(t => t.id === Number(data.wali_kelas_id))?.nama_guru || 'Guru tidak ditemukan'}</span>
                                            </div>
                                        )}
                                        {data.guru_pendamping_id && (
                                            <div className="flex items-center gap-3 text-sm text-[#5a5a89]">
                                                <Crown className="w-4 h-4 text-[#4f5bd5]" />
                                                <span>{teachers.find(t => t.id === Number(data.guru_pendamping_id))?.nama_guru || 'Guru pendamping tidak ditemukan'}</span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Form Section */}
                    <div className="lg:col-span-2">
                        <Card className="bg-white border-[#e6e9f5] shadow-lg">
                            <CardHeader className="border-b border-[#e6e9f5]">
                                <CardTitle className="text-xl font-bold text-[#2d3a8c]">
                                    Informasi Kelas
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="p-6">
                                <form onSubmit={handleUpdate} className="space-y-6">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div className="space-y-3">
                                            <Label htmlFor="nama_kelas" className="text-base font-semibold text-[#2d3a8c] flex items-center gap-2">
                                                Tingkat Kelas *
                                            </Label>
                                            <Select
                                                value={data.nama_kelas === 'A' || data.nama_kelas === 'B' ? data.nama_kelas : ''}
                                                onValueChange={(value) => setData('nama_kelas', value)}
                                            >
                                                <SelectTrigger id="nama_kelas" className="h-11 rounded-lg border-[#e6e9f5] focus:border-[#4f5bd5] focus:ring-[#4f5bd5] transition-all duration-300">
                                                    <SelectValue placeholder="Pilih Tingkat Kelas" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectGroup>
                                                        <SelectLabel>Tingkat Kelas</SelectLabel>
                                                        <SelectItem value="A">A</SelectItem>
                                                        <SelectItem value="B">B</SelectItem>
                                                    </SelectGroup>
                                                </SelectContent>
                                            </Select>
                                        </div>

                                        <div className="space-y-3">
                                            <Label htmlFor="sub_kelas" className="text-base font-semibold text-[#2d3a8c] flex items-center gap-2">
                                                Sub Kelas *
                                            </Label>
                                            <Input
                                                placeholder="Contoh: 1"
                                                value={data.sub_kelas}
                                                onChange={(e) => setData('sub_kelas', e.target.value)}
                                                className="h-11 rounded-lg border-[#e6e9f5] focus:border-[#4f5bd5] focus:ring-[#4f5bd5] transition-all duration-300"
                                            />
                                        </div>

                                        <div className="space-y-3">
                                            <Label htmlFor="wali_kelas_id" className="text-base font-semibold text-[#2d3a8c] flex items-center gap-2">
                                                Wali Kelas *
                                            </Label>
                                            <Select
                                                value={String(data.wali_kelas_id)}
                                                onValueChange={(value) => setData('wali_kelas_id', value)}
                                            >
                                                <SelectTrigger className="h-11 rounded-lg border-[#e6e9f5] focus:border-[#4f5bd5] focus:ring-[#4f5bd5] transition-all duration-300">
                                                    <SelectValue placeholder="Pilih Wali Kelas" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectGroup>
                                                        <SelectLabel>Daftar Guru</SelectLabel>
                                                        {teachers.map((teacher) => (
                                                            <SelectItem key={teacher.id} value={String(teacher.id)}>
                                                                {teacher.nama_guru}
                                                            </SelectItem>
                                                        ))}
                                                    </SelectGroup>
                                                </SelectContent>
                                            </Select>
                                        </div>

                                        <div className="space-y-3">
                                            <Label htmlFor="guru_pendamping_id" className="text-base font-semibold text-[#2d3a8c] flex items-center gap-2">
                                                Guru Pendamping
                                            </Label>
                                            <div className="flex gap-2">
                                                <Select
                                                    value={String(data.guru_pendamping_id)}
                                                    onValueChange={(value) => setData('guru_pendamping_id', value)}
                                                >
                                                    <SelectTrigger className="h-11 rounded-lg border-[#e6e9f5] focus:border-[#4f5bd5] focus:ring-[#4f5bd5] transition-all duration-300">
                                                        <SelectValue placeholder="Pilih Guru Pendamping (Opsional)" />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        <SelectGroup>
                                                            <SelectLabel>Daftar Guru</SelectLabel>
                                                            {teachers.map((teacher) => (
                                                                <SelectItem key={teacher.id} value={String(teacher.id)}>
                                                                    {teacher.nama_guru}
                                                                </SelectItem>
                                                            ))}
                                                        </SelectGroup>
                                                    </SelectContent>
                                                </Select>
                                                {data.guru_pendamping_id && (
                                                    <Button
                                                        type="button"
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={() => setData('guru_pendamping_id', '')}
                                                        className="px-3 py-2 border-[#e6e9f5] text-[#2d3a8c] hover:bg-[#e6e9f5] whitespace-nowrap"
                                                    >
                                                        Kosongkan
                                                    </Button>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="pt-6 flex justify-end gap-3">
                                        <Link
                                            href={route('class-room.index')}
                                        >
                                            <Button
                                                variant="outline"
                                                className="px-6 py-3 border-[#e6e9f5] text-[#2d3a8c] hover:bg-[#e6e9f5] font-semibold"
                                            >
                                                Batal
                                            </Button>
                                        </Link>
                                        <Button
                                            type="submit"
                                            disabled={processing}
                                            className="px-8 py-2 bg-[#2d3a8c] hover:bg-[#4f5bd5] text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-300"
                                        >
                                            {processing ? 'Menyimpan...' : 'Simpan Perubahan'}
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
