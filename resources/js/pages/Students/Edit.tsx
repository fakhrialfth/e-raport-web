import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { Pencil, UserRound, GraduationCap, Calendar, MapPin, Phone, Users, Home, User } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select } from '@radix-ui/react-select';

interface Student{
    id: number,
    foto?: string,
    foto_url?: string,
    nama_siswa: string,
    id_kelas: string,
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
    no_hp: string,
    pekerjaan_ayah: string,
    pekerjaan_ibu: string,
    alamat: string,
    desa: string,
    kecamatan: string,
    kabupaten: string,
    provinsi: string,
}

interface Kelas {
    id: number,
    nama_kelas: string,
    sub_kelas: string
}

interface Props {
    student: Student,
    kelas: Kelas[],
    errors: Record<string, string>;
    selected_kelas?: string;
}

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Identitas Siswa',
        href: '/students',
    },
    {
        title: 'Edit Siswa',
        href: `/students/edit`,
    },
];

export default function Edit({student, kelas, errors, selected_kelas} : Props) {
    const [image, setImage] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const currentKelas = selected_kelas || student.id_kelas || null;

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

    const {data, setData, processing} = useForm({
        foto: null as File | null,
        nama_siswa: student.nama_siswa,
        id_kelas: student.id_kelas,
        tinggi: student.tinggi,
        berat: student.berat,
        panggilan: student.panggilan,
        nisn: student.nisn,
        jenis_kelamin: student.jenis_kelamin,
        tempat_lahir: student.tempat_lahir,
        tanggal_lahir: student.tanggal_lahir,
        agama: student.agama,
        anak_ke: student.anak_ke,
        nama_ayah: student.nama_ayah,
        nama_ibu: student.nama_ibu,
        no_hp: student.no_hp,
        pekerjaan_ayah: student.pekerjaan_ayah,
        pekerjaan_ibu: student.pekerjaan_ibu,
        alamat: student.alamat,
        desa: student.desa,
        kecamatan: student.kecamatan,
        kabupaten: student.kabupaten,
        provinsi: student.provinsi,
    });

    const handleUpdate = (e: React.FormEvent) => {
        e.preventDefault();

        // Create FormData for file upload
        const formData = new FormData();

        // Add all form fields with fallbacks
        formData.append('nama_siswa', data.nama_siswa || '');
        formData.append('id_kelas', data.id_kelas || '');
        formData.append('tinggi', data.tinggi || '');
        formData.append('berat', data.berat || '');
        formData.append('panggilan', data.panggilan || '');
        formData.append('nisn', data.nisn || '');
        formData.append('jenis_kelamin', data.jenis_kelamin || '');
        formData.append('tempat_lahir', data.tempat_lahir || '');
        formData.append('tanggal_lahir', data.tanggal_lahir || '');
        formData.append('agama', data.agama || '');
        formData.append('anak_ke', String(data.anak_ke || ''));
        formData.append('nama_ayah', data.nama_ayah || '');
        formData.append('nama_ibu', data.nama_ibu || '');
        formData.append('no_hp', data.no_hp || '');
        formData.append('pekerjaan_ayah', data.pekerjaan_ayah || '');
        formData.append('pekerjaan_ibu', data.pekerjaan_ibu || '');
        formData.append('alamat', data.alamat || '');
        formData.append('desa', data.desa || '');
        formData.append('kecamatan', data.kecamatan || '');
        formData.append('kabupaten', data.kabupaten || '');
        formData.append('provinsi', data.provinsi || '');

        // Add file if exists
        if (data.foto instanceof File) {
            formData.append('foto', data.foto);
        }

        // Add method spoofing for PUT
        formData.append('_method', 'PUT');

        router.post(route('students.update', student.id), formData);
    }

    useEffect(() => {
        if (Object.keys(errors).length > 0) {
            const firstError = Object.values(errors)[0];
            toast.error(firstError as string);
        }
    }, [errors]);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Edit Siswa" />
            <div className='p-6 bg-[#f5f6fa] min-h-screen'>
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-[#2d3a8c] mb-2">Edit Data Siswa</h1>
                    <p className="text-[#5a5a89]">Perbarui informasi data siswa</p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Card Profile Preview */}
                    <div className="lg:col-span-1">
                        <Card className="bg-white border-[#e6e9f5] shadow-lg overflow-hidden">
                            <CardContent className="p-0">
                                {/* Profile Header */}
                                <div className="bg-gradient-to-r from-[#2d3a8c] to-[#4f5bd5] p-6 text-white text-center relative">
                                    <div className="relative z-10 cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                                        <div className="w-24 h-24 mx-auto mb-4 rounded-full bg-white/20 backdrop-blur-sm border-4 border-white/50 flex items-center justify-center overflow-hidden">
                                            {image || student.foto_url ? (
                                                <img src={image || student.foto_url} alt="Student" className="w-full h-full object-cover" />
                                            ) : (
                                                <UserRound className="w-16 h-16 text-white" />
                                            )}
                                        </div>
                                        <button
                                            type="button"
                                            className="absolute bottom-4 right-1/2 translate-x-1/2 bg-white text-[#2d3a8c] rounded-full p-2 shadow-lg hover:bg-gray-100 transition-all duration-300 cursor-pointer"
                                            // onClick={() => fileInputRef.current?.click()}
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

                                {/* Student Info Preview */}
                                <div className="p-6 space-y-4">
                                    <div className="text-center">
                                        <h2 className="text-xl font-bold text-[#2d3a8c]">
                                            {data.nama_siswa || 'Nama Siswa'}
                                        </h2>
                                        <p className="text-[#5a5a89] text-sm">NISN: {data.nisn || 'Belum diisi'}</p>
                                    </div>

                                    <div className="space-y-3">
                                        <div className="flex items-center gap-3 text-sm text-[#5a5a89]">
                                            <GraduationCap className="w-4 h-4 text-[#4f5bd5]" />
                                            <span>Kelas: {kelas.find(k => k.id === Number(data.id_kelas)) ?
                                                `${kelas.find(k => k.id === Number(data.id_kelas))?.nama_kelas}-${kelas.find(k => k.id === Number(data.id_kelas))?.sub_kelas}` :
                                                'Belum dipilih'}</span>
                                        </div>

                                        <div className="flex items-center gap-3 text-sm text-[#5a5a89]">
                                            <Users className="w-4 h-4 text-[#4f5bd5]" />
                                            <span>Panggilan: {data.panggilan || 'Belum diisi'}</span>
                                        </div>

                                        <div className="flex items-center gap-3 text-sm text-[#5a5a89]">
                                            <Calendar className="w-4 h-4 text-[#4f5bd5]" />
                                            <span>{data.tempat_lahir && data.tanggal_lahir ?
                                                `${data.tempat_lahir}, ${data.tanggal_lahir}` :
                                                'Tempat dan tanggal lahir belum lengkap'}</span>
                                        </div>

                                        {data.no_hp && (
                                            <div className="flex items-center gap-3 text-sm text-[#5a5a89]">
                                                <Phone className="w-4 h-4 text-[#4f5bd5]" />
                                                <span>{data.no_hp}</span>
                                            </div>
                                        )}

                                        {data.alamat && (
                                            <div className="flex items-center gap-3 text-sm text-[#5a5a89]">
                                                <Home className="w-4 h-4 text-[#4f5bd5]" />
                                                <span className="line-clamp-2">{data.alamat}</span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Form Input */}
                    <div className="lg:col-span-2">
                        <Card className="bg-white border-[#e6e9f5] shadow-lg">
                            <CardHeader className="border-b border-[#e6e9f5]">
                                <CardTitle className="text-xl font-bold text-[#2d3a8c]">
                                    Informasi Pribadi
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="p-6">
                                <form onSubmit={handleUpdate} className="space-y-6">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div className="space-y-2">
                                            <Label htmlFor="nama_siswa" className="text-base font-semibold text-[#2d3a8c] flex items-center gap-2">
                                                Nama Lengkap *
                                            </Label>
                                            <Input
                                                id="nama_siswa"
                                                placeholder="Nama lengkap siswa"
                                                value={data.nama_siswa}
                                                onChange={(e) => setData('nama_siswa', e.target.value)}
                                                className="h-11 rounded-lg border-[#e6e9f5] focus:border-[#4f5bd5] focus:ring-[#4f5bd5]"
                                            />
                                        </div>

                                        <div className="space-y-2">
                                            <Label htmlFor="panggilan" className="text-base font-semibold text-[#2d3a8c] flex items-center gap-2">
                                                Nama Panggilan
                                            </Label>
                                            <Input
                                                id="panggilan"
                                                placeholder="Nama panggilan"
                                                value={data.panggilan}
                                                onChange={(e) => setData('panggilan', e.target.value)}
                                                className="h-11 rounded-lg border-[#e6e9f5] focus:border-[#4f5bd5] focus:ring-[#4f5bd5]"
                                            />
                                        </div>

                                        <div className="space-y-2">
                                            <Label htmlFor="id_kelas" className="text-base font-semibold text-[#2d3a8c] flex items-center gap-2">
                                                Kelas *
                                            </Label>
                                            <Select
                                                value={String(data.id_kelas)}
                                                onValueChange={(value) => setData('id_kelas', value)}
                                            >
                                                <SelectTrigger className="h-11 rounded-lg border-[#e6e9f5] focus:border-[#4f5bd5] focus:ring-[#4f5bd5]">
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

                                        <div className="space-y-2">
                                            <Label htmlFor="nisn" className="text-base font-semibold text-[#2d3a8c] flex items-center gap-2">
                                                NISN *
                                            </Label>
                                            <Input
                                                id="nisn"
                                                placeholder="Nomor Induk Siswa Nasional"
                                                value={data.nisn}
                                                onChange={(e) => setData('nisn', e.target.value)}
                                                className="h-11 rounded-lg border-[#e6e9f5] focus:border-[#4f5bd5] focus:ring-[#4f5bd5]"
                                            />
                                        </div>

                                        <div className="space-y-2">
                                            <Label htmlFor="jenis_kelamin" className="text-base font-semibold text-[#2d3a8c] flex items-center gap-2">
                                                Jenis Kelamin
                                            </Label>
                                            <Select
                                                value={data.jenis_kelamin}
                                                onValueChange={(value) => setData('jenis_kelamin', value)}
                                            >
                                                <SelectTrigger className="h-11 rounded-lg border-[#e6e9f5] focus:border-[#4f5bd5] focus:ring-[#4f5bd5]">
                                                    <SelectValue placeholder="Pilih Jenis Kelamin" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectGroup>
                                                        <SelectLabel>Jenis Kelamin</SelectLabel>
                                                        <SelectItem value="Laki-laki">Laki-laki</SelectItem>
                                                        <SelectItem value="Perempuan">Perempuan</SelectItem>
                                                    </SelectGroup>
                                                </SelectContent>
                                            </Select>
                                        </div>

                                        <div className="space-y-2">
                                            <Label htmlFor="anak_ke" className="text-base font-semibold text-[#2d3a8c] flex items-center gap-2">
                                                Anak Ke
                                            </Label>
                                            <Input
                                                id="anak_ke"
                                                type="number"
                                                placeholder="Anak ke berapa"
                                                value={data.anak_ke}
                                                onChange={(e) => setData('anak_ke', Number(e.target.value))}
                                                className="h-11 rounded-lg border-[#e6e9f5] focus:border-[#4f5bd5] focus:ring-[#4f5bd5]"
                                            />
                                        </div>

                                        <div className="space-y-2">
                                            <Label htmlFor="tempat_lahir" className="text-base font-semibold text-[#2d3a8c] flex items-center gap-2">
                                                Tempat Lahir *
                                            </Label>
                                            <Input
                                                id="tempat_lahir"
                                                placeholder="Tempat lahir"
                                                value={data.tempat_lahir}
                                                onChange={(e) => setData('tempat_lahir', e.target.value)}
                                                className="h-11 rounded-lg border-[#e6e9f5] focus:border-[#4f5bd5] focus:ring-[#4f5bd5]"
                                            />
                                        </div>

                                        <div className="space-y-2">
                                            <Label htmlFor="tanggal_lahir" className="text-base font-semibold text-[#2d3a8c] flex items-center gap-2">
                                                Tanggal Lahir *
                                            </Label>
                                            <Input
                                                id="tanggal_lahir"
                                                placeholder='dd/mm/yyyy'
                                                value={data.tanggal_lahir}
                                                onChange={(e) => setData('tanggal_lahir', e.target.value)}
                                                className="h-11 rounded-lg border-[#e6e9f5] focus:border-[#4f5bd5] focus:ring-[#4f5bd5]"
                                            />
                                        </div>

                                        <div className="space-y-2">
                                            <Label htmlFor="agama" className="text-base font-semibold text-[#2d3a8c] flex items-center gap-2">
                                                Agama
                                            </Label>
                                            <Input
                                                id="agama"
                                                placeholder="Agama"
                                                value={data.agama}
                                                onChange={(e) => setData('agama', e.target.value)}
                                                className="h-11 rounded-lg border-[#e6e9f5] focus:border-[#4f5bd5] focus:ring-[#4f5bd5]"
                                            />
                                        </div>

                                        <div className="space-y-2">
                                            <Label htmlFor="tinggi" className="text-base font-semibold text-[#2d3a8c] flex items-center gap-2">
                                                Tinggi Badan (cm)
                                            </Label>
                                            <Input
                                                type='number'
                                                id="tinggi"
                                                placeholder="Tinggi badan dalam cm"
                                                value={data.tinggi}
                                                onChange={(e) => setData('tinggi', e.target.value)}
                                                className="h-11 rounded-lg border-[#e6e9f5] focus:border-[#4f5bd5] focus:ring-[#4f5bd5]"
                                            />
                                        </div>

                                        <div className="space-y-2">
                                            <Label htmlFor="berat" className="text-base font-semibold text-[#2d3a8c] flex items-center gap-2">
                                                Berat Badan (kg)
                                            </Label>
                                            <Input
                                                type='number'
                                                id="berat"
                                                placeholder="Berat badan dalam kg"
                                                value={data.berat}
                                                onChange={(e) => setData('berat', e.target.value)}
                                                className="h-11 rounded-lg border-[#e6e9f5] focus:border-[#4f5bd5] focus:ring-[#4f5bd5]"
                                            />
                                        </div>
                                    </div>

                                    {/* Orang Tua Section */}
                                    <div className="pt-6 border-t border-[#e6e9f5]">
                                        <h3 className="text-lg font-bold text-[#2d3a8c] mb-4 flex items-center gap-2">
                                            Informasi Orang Tua
                                        </h3>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                            <div className="space-y-2">
                                                <Label htmlFor="nama_ayah" className="text-base font-semibold text-[#2d3a8c]">
                                                    Nama Ayah
                                                </Label>
                                                <Input
                                                    id="nama_ayah"
                                                    placeholder="Nama ayah"
                                                    value={data.nama_ayah}
                                                    onChange={(e) => setData('nama_ayah', e.target.value)}
                                                    className="h-11 rounded-lg border-[#e6e9f5] focus:border-[#4f5bd5] focus:ring-[#4f5bd5]"
                                                />
                                            </div>

                                            <div className="space-y-2">
                                                <Label htmlFor="pekerjaan_ayah" className="text-base font-semibold text-[#2d3a8c]">
                                                    Pekerjaan Ayah
                                                </Label>
                                                <Input
                                                    id="pekerjaan_ayah"
                                                    placeholder="Pekerjaan ayah"
                                                    value={data.pekerjaan_ayah}
                                                    onChange={(e) => setData('pekerjaan_ayah', e.target.value)}
                                                    className="h-11 rounded-lg border-[#e6e9f5] focus:border-[#4f5bd5] focus:ring-[#4f5bd5]"
                                                />
                                            </div>

                                            <div className="space-y-2">
                                                <Label htmlFor="nama_ibu" className="text-base font-semibold text-[#2d3a8c]">
                                                    Nama Ibu
                                                </Label>
                                                <Input
                                                    id="nama_ibu"
                                                    placeholder="Nama ibu"
                                                    value={data.nama_ibu}
                                                    onChange={(e) => setData('nama_ibu', e.target.value)}
                                                    className="h-11 rounded-lg border-[#e6e9f5] focus:border-[#4f5bd5] focus:ring-[#4f5bd5]"
                                                />
                                            </div>

                                            <div className="space-y-2">
                                                <Label htmlFor="pekerjaan_ibu" className="text-base font-semibold text-[#2d3a8c]">
                                                    Pekerjaan Ibu
                                                </Label>
                                                <Input
                                                    id="pekerjaan_ibu"
                                                    placeholder="Pekerjaan ibu"
                                                    value={data.pekerjaan_ibu}
                                                    onChange={(e) => setData('pekerjaan_ibu', e.target.value)}
                                                    className="h-11 rounded-lg border-[#e6e9f5] focus:border-[#4f5bd5] focus:ring-[#4f5bd5]"
                                                />
                                            </div>

                                            <div className="space-y-2">
                                                <Label htmlFor="no_hp" className="text-base font-semibold text-[#2d3a8c] flex items-center gap-2">
                                                    Nomor HP
                                                </Label>
                                                <Input
                                                    id="no_hp"
                                                    placeholder="Nomor HP orang tua"
                                                    value={data.no_hp}
                                                    onChange={(e) => setData('no_hp', e.target.value)}
                                                    className="h-11 rounded-lg border-[#e6e9f5] focus:border-[#4f5bd5] focus:ring-[#4f5bd5]"
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    {/* Alamat Section */}
                                    <div className="pt-6 border-t border-[#e6e9f5]">
                                        <h3 className="text-lg font-bold text-[#2d3a8c] mb-4 flex items-center gap-2">
                                            Informasi Alamat
                                        </h3>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                            <div className="space-y-2 md:col-span-2">
                                                <Label htmlFor="alamat" className="text-base font-semibold text-[#2d3a8c] flex items-center gap-2">
                                                    Alamat
                                                </Label>
                                                <Textarea
                                                    id="alamat"
                                                    placeholder="Alamat lengkap"
                                                    value={data.alamat}
                                                    onChange={(e) => setData('alamat', e.target.value)}
                                                    className="rounded-lg border-[#e6e9f5] focus:border-[#4f5bd5] focus:ring-[#4f5bd5] min-h-[100px]"
                                                />
                                            </div>

                                            <div className="space-y-2">
                                                <Label htmlFor="desa" className="text-base font-semibold text-[#2d3a8c]">
                                                    Desa / Kelurahan
                                                </Label>
                                                <Input
                                                    id="desa"
                                                    placeholder="Desa atau kelurahan"
                                                    value={data.desa}
                                                    onChange={(e) => setData('desa', e.target.value)}
                                                    className="h-11 rounded-lg border-[#e6e9f5] focus:border-[#4f5bd5] focus:ring-[#4f5bd5]"
                                                />
                                            </div>

                                            <div className="space-y-2">
                                                <Label htmlFor="kecamatan" className="text-base font-semibold text-[#2d3a8c]">
                                                    Kecamatan
                                                </Label>
                                                <Input
                                                    id="kecamatan"
                                                    placeholder="Kecamatan"
                                                    value={data.kecamatan}
                                                    onChange={(e) => setData('kecamatan', e.target.value)}
                                                    className="h-11 rounded-lg border-[#e6e9f5] focus:border-[#4f5bd5] focus:ring-[#4f5bd5]"
                                                />
                                            </div>

                                            <div className="space-y-2">
                                                <Label htmlFor="kabupaten" className="text-base font-semibold text-[#2d3a8c]">
                                                    Kabupaten / Kota
                                                </Label>
                                                <Input
                                                    id="kabupaten"
                                                    placeholder="Kabupaten atau kota"
                                                    value={data.kabupaten}
                                                    onChange={(e) => setData('kabupaten', e.target.value)}
                                                    className="h-11 rounded-lg border-[#e6e9f5] focus:border-[#4f5bd5] focus:ring-[#4f5bd5]"
                                                />
                                            </div>

                                            <div className="space-y-2">
                                                <Label htmlFor="provinsi" className="text-base font-semibold text-[#2d3a8c]">
                                                    Provinsi
                                                </Label>
                                                <Input
                                                    id="provinsi"
                                                    placeholder="Provinsi"
                                                    value={data.provinsi}
                                                    onChange={(e) => setData('provinsi', e.target.value)}
                                                    className="h-11 rounded-lg border-[#e6e9f5] focus:border-[#4f5bd5] focus:ring-[#4f5bd5]"
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    <div className="pt-6 flex justify-end gap-3">
                                        <Link
                                            href={route('students.index', { id_kelas: currentKelas })}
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
                                            className="w-full md:w-auto px-8 py-3 bg-[#2d3a8c] hover:bg-[#4f5bd5] text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-300"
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
