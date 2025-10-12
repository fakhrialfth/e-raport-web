import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, useForm, router } from '@inertiajs/react';
import { Select } from '@radix-ui/react-select';
import { CircleAlert, Pencil, UserRound, Mail, Phone, MapPin, Calendar, Users, School, GraduationCap } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface Teacher{
    id: number,
    foto?: string,
    foto_url?: string,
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

interface Props {
    teacher: Teacher
}

export default function Edit({teacher} : Props) {
    const [image, setImage] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            const reader = new FileReader();
                reader.onload = (ev) => {
                const result = ev.target?.result as string;
                setImage(result);
            };
            reader.readAsDataURL(file);

            // Set the file in form data
            setData('foto', file);
        }
    };

    const {data, setData, put, processing, errors} = useForm({
        foto: null as File | null,
        nama_guru: teacher.nama_guru,
        nip: teacher.nip,
        nuptk: teacher.nuptk,
        email: teacher.email,
        no_telp: teacher.no_telp,
        alamat: teacher.alamat,
        mapel: teacher.mapel,
        tanggal_lahir: teacher.tanggal_lahir,
        tempat_lahir: teacher.tempat_lahir,
        jenis_kelamin: teacher.jenis_kelamin,
        agama: teacher.agama,
        status_perkawinan: teacher.status_perkawinan,
        pendidikan_terakhir: teacher.pendidikan_terakhir,
    });

    const handleUpdate = (e: React.FormEvent) => {
        e.preventDefault();

        // Create FormData for file upload
        const formData = new FormData();

        // Add all form fields
        formData.append('nama_guru', data.nama_guru || '');
        formData.append('nip', data.nip || '');
        formData.append('nuptk', data.nuptk || '');
        formData.append('email', data.email || '');
        formData.append('no_telp', data.no_telp || '');
        formData.append('alamat', data.alamat || '');
        formData.append('mapel', data.mapel || '');
        formData.append('tanggal_lahir', data.tanggal_lahir || '');
        formData.append('tempat_lahir', data.tempat_lahir || '');
        formData.append('jenis_kelamin', data.jenis_kelamin || '');
        formData.append('agama', data.agama || '');
        formData.append('status_perkawinan', data.status_perkawinan || '');
        formData.append('pendidikan_terakhir', data.pendidikan_terakhir || '');

        // Add file if exists
        if (data.foto instanceof File) {
            formData.append('foto', data.foto);
        }

        // Add method spoofing for PUT
        formData.append('_method', 'PUT');

        // Use router.post for FormData submission
        router.post(route('teachers.update', teacher.id), formData);
    }

    useEffect(() => {
        if (Object.keys(errors).length > 0) {
            const firstError = Object.values(errors)[0];
            toast.error(firstError as string);
        }
    }, [errors]);

    console.log("teacget", teacher);
    

    return (
        <AppLayout breadcrumbs={[{title: 'Edit Guru', href: `/teachers/${teacher.id}/edit`}]}>
            <Head title="Edit Guru" />
            <div className='p-6 bg-[#f5f6fa] min-h-screen'>
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-[#2d3a8c] mb-2">Edit Data Guru</h1>
                    <p className="text-[#5a5a89]">Perbarui informasi data guru {teacher.nama_guru}</p>
                </div>

                <div className="grid gap-6 lg:grid-cols-3">
                    {/* Profile Section */}
                    <div className="lg:col-span-1">
                        <Card className="bg-white border-[#e6e9f5] shadow-lg overflow-hidden">
                            <CardContent className="p-0">
                                {/* Profile Header */}
                                <div className="bg-gradient-to-r from-[#2d3a8c] to-[#4f5bd5] p-6 text-white text-center relative">
                                    <div className="absolute top-4 right-4">
                                        <GraduationCap className="w-8 h-8 opacity-50" />
                                    </div>
                                    <div className="relative z-10 cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                                        <div className="w-24 h-24 mx-auto mb-4 rounded-full bg-white/20 backdrop-blur-sm border-4 border-white/50 flex items-center justify-center overflow-hidden">
                                            {image || teacher.foto_url ? (
                                                <img src={image || teacher.foto_url} alt="Teacher" className="w-full h-full object-cover" />
                                            ) : (
                                                <span className="text-4xl"><UserRound className="w-16 h-16" /></span>
                                            )}
                                        </div>
                                        <button
                                            type="button"
                                            className="absolute bottom-4 right-1/2 translate-x-1/2 bg-white text-[#2d3a8c] rounded-full p-2 shadow-lg hover:bg-gray-100 transition-all duration-300 cursor-pointer"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                fileInputRef.current?.click();
                                            }}
                                        >
                                            <Pencil className="w-4 h-4" />
                                        </button>
                                        <input
                                            type="file"
                                            accept="image/*"
                                            ref={fileInputRef}
                                            className="hidden"
                                            onChange={handleImageChange}
                                        />
                                    </div>
                                </div>

                                {/* Preview Info */}
                                <div className="p-6">
                                    <h3 className="text-lg font-bold text-[#2d3a8c] mb-4">
                                        {data.nama_guru || 'Nama Guru'}
                                    </h3>
                                    <div className="space-y-3">
                                        {data.email && (
                                            <div className="flex items-center gap-3 text-sm text-[#5a5a89]">
                                                <Mail className="w-4 h-4 text-[#4f5bd5]" />
                                                <span>{data.email}</span>
                                            </div>
                                        )}
                                        {data.no_telp && (
                                            <div className="flex items-center gap-3 text-sm text-[#5a5a89]">
                                                <Phone className="w-4 h-4 text-[#4f5bd5]" />
                                                <span>{data.no_telp}</span>
                                            </div>
                                        )}
                                        {data.alamat && (
                                            <div className="flex items-center gap-3 text-sm text-[#5a5a89]">
                                                <MapPin className="w-4 h-4 text-[#4f5bd5]" />
                                                <span className="line-clamp-2">{data.alamat}</span>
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
                                    Informasi Guru
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="p-6">
                                <form onSubmit={handleUpdate} className="space-y-6">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div className="space-y-3 md:col-span-2">
                                            <Label htmlFor="nama_guru" className="text-base font-semibold text-[#2d3a8c] flex items-center gap-2">
                                                <UserRound className="w-4 h-4" />
                                                Nama Lengkap *
                                            </Label>
                                            <Input
                                                placeholder="Masukkan nama lengkap guru"
                                                value={data.nama_guru}
                                                onChange={(e) => setData('nama_guru', e.target.value)}
                                                className="h-11 rounded-lg border-[#e6e9f5] focus:border-[#4f5bd5] focus:ring-[#4f5bd5] transition-all duration-300"
                                            />
                                        </div>

                                        <div className="space-y-3">
                                            <Label htmlFor="nip" className="text-base font-semibold text-[#2d3a8c] flex items-center gap-2">
                                                <School className="w-4 h-4" />
                                                NIP
                                            </Label>
                                            <Input
                                                placeholder="Masukkan NIP"
                                                value={data.nip}
                                                onChange={(e) => setData('nip', e.target.value)}
                                                className="h-11 rounded-lg border-[#e6e9f5] focus:border-[#4f5bd5] focus:ring-[#4f5bd5] transition-all duration-300"
                                            />
                                        </div>

                                        <div className="space-y-3">
                                            <Label htmlFor="nuptk" className="text-base font-semibold text-[#2d3a8c] flex items-center gap-2">
                                                <Users className="w-4 h-4" />
                                                NUPTK
                                            </Label>
                                            <Input
                                                placeholder="Masukkan NUPTK"
                                                value={data.nuptk}
                                                onChange={(e) => setData('nuptk', e.target.value)}
                                                className="h-11 rounded-lg border-[#e6e9f5] focus:border-[#4f5bd5] focus:ring-[#4f5bd5] transition-all duration-300"
                                            />
                                        </div>

                                        <div className="space-y-3">
                                            <Label htmlFor="email" className="text-base font-semibold text-[#2d3a8c] flex items-center gap-2">
                                                <Mail className="w-4 h-4" />
                                                Email *
                                            </Label>
                                            <Input
                                                type="email"
                                                placeholder="email@example.com"
                                                value={data.email}
                                                onChange={(e) => setData('email', e.target.value)}
                                                className="h-11 rounded-lg border-[#e6e9f5] focus:border-[#4f5bd5] focus:ring-[#4f5bd5] transition-all duration-300"
                                            />
                                        </div>

                                        <div className="space-y-3">
                                            <Label htmlFor="no_telp" className="text-base font-semibold text-[#2d3a8c] flex items-center gap-2">
                                                <Phone className="w-4 h-4" />
                                                No. Telepon *
                                            </Label>
                                            <Input
                                                placeholder="08xx-xxxx-xxxx"
                                                value={data.no_telp}
                                                onChange={(e) => setData('no_telp', e.target.value)}
                                                className="h-11 rounded-lg border-[#e6e9f5] focus:border-[#4f5bd5] focus:ring-[#4f5bd5] transition-all duration-300"
                                            />
                                        </div>

                                        <div className="space-y-3">
                                            <Label htmlFor="tempat_lahir" className="text-base font-semibold text-[#2d3a8c] flex items-center gap-2">
                                                <MapPin className="w-4 h-4" />
                                                Tempat Lahir
                                            </Label>
                                            <Input
                                                placeholder="Masukkan tempat lahir"
                                                value={data.tempat_lahir}
                                                onChange={(e) => setData('tempat_lahir', e.target.value)}
                                                className="h-11 rounded-lg border-[#e6e9f5] focus:border-[#4f5bd5] focus:ring-[#4f5bd5] transition-all duration-300"
                                            />
                                        </div>

                                        <div className="space-y-3">
                                            <Label htmlFor="tanggal_lahir" className="text-base font-semibold text-[#2d3a8c] flex items-center gap-2">
                                                <Calendar className="w-4 h-4" />
                                                Tanggal Lahir
                                            </Label>
                                            <Input
                                                type="date"
                                                value={data.tanggal_lahir}
                                                onChange={(e) => setData('tanggal_lahir', e.target.value)}
                                                className="h-11 rounded-lg border-[#e6e9f5] focus:border-[#4f5bd5] focus:ring-[#4f5bd5] transition-all duration-300"
                                            />
                                        </div>

                                        <div className="space-y-3 md:col-span-2">
                                            <Label htmlFor="alamat" className="text-base font-semibold text-[#2d3a8c] flex items-center gap-2">
                                                <MapPin className="w-4 h-4" />
                                                Alamat Lengkap
                                            </Label>
                                            <Textarea
                                                placeholder="Masukkan alamat lengkap guru"
                                                value={data.alamat}
                                                onChange={(e) => setData('alamat', e.target.value)}
                                                className="min-h-[100px] rounded-lg border-[#e6e9f5] focus:border-[#4f5bd5] focus:ring-[#4f5bd5] transition-all duration-300"
                                            />
                                        </div>
                                    </div>

                                    <div className="pt-6 flex justify-end gap-3">
                                        <Link
                                            href={route('teachers.index')}
                                            className="px-6 py-2 border-[#e6e9f5] text-[#5a5a89] bg-gray-200 hover:bg-[#f5f6fa] rounded-lg font-semibold transition-all duration-300"
                                        >
                                            Batal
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
