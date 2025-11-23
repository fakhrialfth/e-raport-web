import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, useForm, usePage, router } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';
import { Pencil, Building2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Identitas Sekolah',
        href: '/school-profile',
    },
];

interface SchoolProfile {
    id: number;
    logo?: string;
    logo_url?: string;
    nama_sekolah: string;
    npsn: string;
    alamat_sekolah: string;
    desa: string;
    kecamatan: string;
    kabupaten: string;
    provinsi: string;
    kode_pos?: string;
    tahun_ajaran: string;
    email?: string;
    nama_kepala_sekolah?: string;
    nip?: string;
    nuptk?: string;
}

interface PageProps {
    flash: {
        message?: string;
        schoolProfile?: SchoolProfile;
    };
    errors: Record<string, string>;
    schoolProfile?: SchoolProfile | null;
}

export default function SchoolProfile() {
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
            setData('logo', file);
        }
    };

    // note: schoolProfile bisa juga disimpan di props atas
    const pageProps = usePage().props as unknown;
    const { schoolProfile, flash, errors } = pageProps as PageProps;

    // Use updated data from flash if available, otherwise use the regular schoolProfile
    const currentSchoolProfile = flash.schoolProfile || schoolProfile;

    const {data, setData, processing } = useForm({
        logo: null as File | null,
        nama_sekolah: currentSchoolProfile?.nama_sekolah ?? '',
        npsn: currentSchoolProfile?.npsn ?? '',
        email: currentSchoolProfile?.email ?? '',
        nama_kepala_sekolah: currentSchoolProfile?.nama_kepala_sekolah ?? '',
        nip: currentSchoolProfile?.nip ?? '',
        nuptk: currentSchoolProfile?.nuptk ?? '',
        alamat_sekolah: currentSchoolProfile?.alamat_sekolah ?? '',
        desa: currentSchoolProfile?.desa ?? '',
        kecamatan: currentSchoolProfile?.kecamatan ?? '',
        kabupaten: currentSchoolProfile?.kabupaten ?? '',
        provinsi: currentSchoolProfile?.provinsi ?? '',
        kode_pos: currentSchoolProfile?.kode_pos ?? '',
        tahun_ajaran: currentSchoolProfile?.tahun_ajaran ?? '',
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        // Create FormData for file upload
        const formData = new FormData();

        // Add all form fields
        formData.append('nama_sekolah', data.nama_sekolah);
        formData.append('npsn', data.npsn);
        formData.append('email', data.email);
        formData.append('nama_kepala_sekolah', data.nama_kepala_sekolah);
        formData.append('nip', data.nip);
        formData.append('nuptk', data.nuptk);
        formData.append('alamat_sekolah', data.alamat_sekolah);
        formData.append('desa', data.desa);
        formData.append('kecamatan', data.kecamatan);
        formData.append('kabupaten', data.kabupaten);
        formData.append('provinsi', data.provinsi);
        formData.append('kode_pos', data.kode_pos);
        formData.append('tahun_ajaran', data.tahun_ajaran);

        // Add file if exists
        if (data.logo instanceof File) {
            formData.append('logo', data.logo);
        }

        router.post(route('school-profile.store-or-update'), formData);
        // window.location.reload();
    }

    useEffect(() => {
        if (Object.keys(errors).length > 0) {
            const firstError = Object.values(errors)[0];
            toast.error(firstError as string);
        }
    }, [errors]);

    useEffect(() => {
        if (flash.message) {
            toast.success(flash.message as string);
        }
    }, [flash]);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Identitas Sekolah" />
            <div className='p-6 bg-[#f5f6fa] min-h-screen'>
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-[#2d3a8c] mb-2">Identitas Sekolah</h1>
                    <p className="text-[#5a5a89]">Kelola informasi dan data profil sekolah Anda</p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Card Profile Sekolah */}
                    <div className="lg:col-span-1">
                        <Card className="bg-white border-[#e6e9f5] shadow-lg overflow-hidden">
                            <CardContent className="p-0">
                                {/* Profile Header */}
                                <div className="bg-gradient-to-r from-[#2d3a8c] to-[#4f5bd5] p-6 text-white text-center relative">
                                    <div className="absolute top-4 right-4">
                                        <Building2 className="w-8 h-8 opacity-50" />
                                    </div>
                                    <div className="relative z-10">
                                        <div onClick={() => fileInputRef.current?.click()} className="cursor-pointer w-24 h-24 mx-auto mb-4 rounded-full bg-white/20 backdrop-blur-sm border-4 border-white/50 flex items-center justify-center overflow-hidden">
                                            {image || currentSchoolProfile?.logo_url ? (
                                                <img src={image || currentSchoolProfile?.logo_url} alt="School" className="w-full h-full object-cover" />
                                            ) : (
                                                <span className="text-4xl">🏫</span>
                                            )}
                                        </div>
                                        <button
                                            type="button"
                                            className="absolute bottom-1 left-1/2 translate-x-6 bg-white text-[#2d3a8c] rounded-full p-2 shadow-lg hover:bg-gray-100 transition-all duration-300 cursor-pointer"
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

                                {/* School Info Preview */}
                                <div className="p-6 space-y-4">
                                    <div className="text-center">
                                        <h2 className="text-xl font-bold text-[#2d3a8c]">
                                            {data.nama_sekolah || 'Nama Sekolah'}
                                        </h2>
                                        <p className="text-[#5a5a89] text-sm">NPSN: {data.npsn || 'Belum diisi'}</p>
                                    </div>

                                    {data.email && (
                                        <div className="flex items-center gap-3 text-sm text-[#5a5a89]">
                                            <span>{data.email}</span>
                                        </div>
                                    )}

                                    {data.tahun_ajaran && (
                                        <div className="flex items-center gap-3 text-sm text-[#5a5a89]">
                                            <span>Tahun Ajaran {data.tahun_ajaran}</span>
                                        </div>
                                    )}

                                    {data.nama_kepala_sekolah && (
                                        <div className="flex items-center gap-3 text-sm text-[#5a5a89]">
                                            <span>Kepala Sekolah: {data.nama_kepala_sekolah}</span>
                                        </div>
                                    )}
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Form Input */}
                    <div className="lg:col-span-2">
                        <Card className="bg-white border-[#e6e9f5] shadow-lg">
                            <CardHeader className="border-b border-[#e6e9f5]">
                                <CardTitle className="text-xl font-bold text-[#2d3a8c]">
                                    Informasi Sekolah
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="p-6">
                                <form onSubmit={handleSubmit} className="space-y-6">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div className="space-y-2">
                                            <Label htmlFor="nama-sekolah" className="text-base font-semibold text-[#2d3a8c] flex items-center gap-2">
                                                Nama Sekolah
                                            </Label>
                                            <Input
                                                id="nama-sekolah"
                                                type="text"
                                                className="h-11 rounded-lg border-[#e6e9f5] focus:border-[#4f5bd5] focus:ring-[#4f5bd5] transition-all duration-300"
                                                value={data.nama_sekolah}
                                                onChange={(e) => setData('nama_sekolah', e.target.value)}
                                                placeholder="Masukkan nama sekolah"
                                            />
                                        </div>

                                        <div className="space-y-2">
                                            <Label htmlFor="npsn" className="text-base font-semibold text-[#2d3a8c] flex items-center gap-2">
                                                NPSN
                                            </Label>
                                            <Input
                                                id="npsn"
                                                type="text"
                                                className="h-11 rounded-lg border-[#e6e9f5] focus:border-[#4f5bd5] focus:ring-[#4f5bd5] transition-all duration-300"
                                                value={data.npsn}
                                                onChange={(e) => setData('npsn', e.target.value)}
                                                placeholder="Masukkan NPSN"
                                            />
                                        </div>

                                        <div className="space-y-2">
                                            <Label htmlFor="email" className="text-base font-semibold text-[#2d3a8c] flex items-center gap-2">
                                                Email
                                            </Label>
                                            <Input
                                                id="email"
                                                type="email"
                                                className="h-11 rounded-lg border-[#e6e9f5] focus:border-[#4f5bd5] focus:ring-[#4f5bd5] transition-all duration-300"
                                                value={data.email}
                                                onChange={(e) => setData('email', e.target.value)}
                                                placeholder="email@sekolah.sch.id"
                                            />
                                        </div>

                                        <div className="space-y-2">
                                            <Label htmlFor="nama_kepala_sekolah" className="text-base font-semibold text-[#2d3a8c] flex items-center gap-2">
                                                Nama Kepala Sekolah
                                            </Label>
                                            <Input
                                                id="nama_kepala_sekolah"
                                                type="text"
                                                className="h-11 rounded-lg border-[#e6e9f5] focus:border-[#4f5bd5] focus:ring-[#4f5bd5] transition-all duration-300"
                                                value={data.nama_kepala_sekolah}
                                                onChange={(e) => setData('nama_kepala_sekolah', e.target.value)}
                                                placeholder="Masukkan nama kepala sekolah"
                                            />
                                        </div>

                                        <div className="space-y-2">
                                            <Label htmlFor="nip" className="text-base font-semibold text-[#2d3a8c] flex items-center gap-2">
                                                NIP Kepala Sekolah
                                            </Label>
                                            <Input
                                                id="nip"
                                                type="text"
                                                className="h-11 rounded-lg border-[#e6e9f5] focus:border-[#4f5bd5] focus:ring-[#4f5bd5] transition-all duration-300"
                                                value={data.nip}
                                                onChange={(e) => setData('nip', e.target.value)}
                                                placeholder="Masukkan NIP"
                                            />
                                        </div>

                                        <div className="space-y-2">
                                            <Label htmlFor="nuptk" className="text-base font-semibold text-[#2d3a8c] flex items-center gap-2">
                                                NUPTK Kepala Sekolah
                                            </Label>
                                            <Input
                                                id="nuptk"
                                                type="text"
                                                className="h-11 rounded-lg border-[#e6e9f5] focus:border-[#4f5bd5] focus:ring-[#4f5bd5] transition-all duration-300"
                                                value={data.nuptk}
                                                onChange={(e) => setData('nuptk', e.target.value)}
                                                placeholder="Masukkan NUPTK"
                                            />
                                        </div>

                                        <div className="space-y-2 md:col-span-2">
                                            <Label htmlFor="alamat-sekolah" className="text-base font-semibold text-[#2d3a8c] flex items-center gap-2">
                                                Alamat Sekolah
                                            </Label>
                                            <Input
                                                id="alamat-sekolah"
                                                type="text"
                                                className="h-11 rounded-lg border-[#e6e9f5] focus:border-[#4f5bd5] focus:ring-[#4f5bd5] transition-all duration-300"
                                                value={data.alamat_sekolah}
                                                onChange={(e) => setData('alamat_sekolah', e.target.value)}
                                                placeholder="Masukan alamat"
                                            />
                                        </div>

                                        <div className="space-y-2">
                                            <Label htmlFor="desa" className="text-base font-semibold text-[#2d3a8c] flex items-center gap-2">
                                                Desa / Kelurahan
                                            </Label>
                                            <Input
                                                id="desa"
                                                type="text"
                                                className="h-11 rounded-lg border-[#e6e9f5] focus:border-[#4f5bd5] focus:ring-[#4f5bd5] transition-all duration-300"
                                                value={data.desa}
                                                onChange={(e) => setData('desa', e.target.value)}
                                                placeholder="Masukkan desa/kelurahan"
                                            />
                                        </div>

                                        <div className="space-y-2">
                                            <Label htmlFor="kecamatan" className="text-base font-semibold text-[#2d3a8c] flex items-center gap-2">
                                                Kecamatan
                                            </Label>
                                            <Input
                                                id="kecamatan"
                                                type="text"
                                                className="h-11 rounded-lg border-[#e6e9f5] focus:border-[#4f5bd5] focus:ring-[#4f5bd5] transition-all duration-300"
                                                value={data.kecamatan}
                                                onChange={(e) => setData('kecamatan', e.target.value)}
                                                placeholder="Masukkan kecamatan"
                                            />
                                        </div>

                                        <div className="space-y-2">
                                            <Label htmlFor="kabupaten" className="text-base font-semibold text-[#2d3a8c] flex items-center gap-2">
                                                Kabupaten
                                            </Label>
                                            <Input
                                                id="kabupaten"
                                                type="text"
                                                className="h-11 rounded-lg border-[#e6e9f5] focus:border-[#4f5bd5] focus:ring-[#4f5bd5] transition-all duration-300"
                                                value={data.kabupaten}
                                                onChange={(e) => setData('kabupaten', e.target.value)}
                                                placeholder="Masukkan kabupaten"
                                            />
                                        </div>

                                        <div className="space-y-2">
                                            <Label htmlFor="provinsi" className="text-base font-semibold text-[#2d3a8c] flex items-center gap-2">
                                                Provinsi
                                            </Label>
                                            <Input
                                                id="provinsi"
                                                type="text"
                                                className="h-11 rounded-lg border-[#e6e9f5] focus:border-[#4f5bd5] focus:ring-[#4f5bd5] transition-all duration-300"
                                                value={data.provinsi}
                                                onChange={(e) => setData('provinsi', e.target.value)}
                                                placeholder="Masukkan provinsi"
                                            />
                                        </div>

                                        <div className="space-y-2">
                                            <Label htmlFor="kode_pos" className="text-base font-semibold text-[#2d3a8c] flex items-center gap-2">
                                                Kode Pos
                                            </Label>
                                            <Input
                                                id="kode_pos"
                                                type="text"
                                                className="h-11 rounded-lg border-[#e6e9f5] focus:border-[#4f5bd5] focus:ring-[#4f5bd5] transition-all duration-300"
                                                value={data.kode_pos}
                                                onChange={(e) => setData('kode_pos', e.target.value)}
                                                placeholder="Masukkan kode pos"
                                                maxLength={5}
                                            />
                                        </div>

                                        <div className="space-y-2">
                                            <Label htmlFor="tahun_ajaran" className="text-base font-semibold text-[#2d3a8c] flex items-center gap-2">
                                                Tahun Ajaran
                                            </Label>
                                            <Input
                                                id="tahun_ajaran"
                                                type="text"
                                                className="h-11 rounded-lg border-[#e6e9f5] focus:border-[#4f5bd5] focus:ring-[#4f5bd5] transition-all duration-300"
                                                value={data.tahun_ajaran}
                                                onChange={(e) => setData('tahun_ajaran', e.target.value)}
                                                placeholder="2024/2025"
                                            />
                                        </div>
                                    </div>

                                    <div className="pt-6 flex justify-end">
                                        <Button
                                            type="submit"
                                            className="w-full md:w-auto px-8 py-2 bg-[#2d3a8c] hover:bg-[#4f5bd5] text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-300"
                                            disabled={processing}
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
