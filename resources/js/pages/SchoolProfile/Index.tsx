import { PlaceholderPattern } from '@/components/ui/placeholder-pattern';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, useForm, usePage } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';
import { Pencil } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Identitas Sekolah',
        href: '/school-profile',
    },
];

interface SchoolProfile {
    id: number;
    logo: string;
    nama_sekolah: string;
    npsn: string;
    alamat_sekolah: string;
    desa: string;
    kecamatan: string;
    kabupaten: string;
    provinsi: string;
    tahun_ajaran: string;
    email?: string;
    nama_kepala_sekolah?: string;
}

interface PageProps {
    flash: {
        message?: string;
    };
    errors: Record<string, string>;
    schoolProfile?: SchoolProfile | null;
}

export default function SchoolProfile() {
    const [image, setImage] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const reader = new FileReader();
             reader.onload = (ev) => {
                const result = ev.target?.result as string;
                setImage(result);
                setData('logo', result);
            };
            reader.readAsDataURL(e.target.files[0]);
        }
    };

    // note: schoolProfile bisa juga disimpan di props atas
    const { schoolProfile, flash } = usePage().props as PageProps;

    const {data, setData, post, processing, errors } = useForm({
        logo: schoolProfile?.logo ?? '',
        nama_sekolah: schoolProfile?.nama_sekolah ?? '',
        npsn: schoolProfile?.npsn ?? '',
        email: schoolProfile?.email ?? '',
        nama_kepala_sekolah: schoolProfile?.nama_kepala_sekolah ?? '',
        alamat_sekolah: schoolProfile?.alamat_sekolah ?? '',
        desa: schoolProfile?.desa ?? '',
        kecamatan: schoolProfile?.kecamatan ?? '',
        kabupaten: schoolProfile?.kabupaten ?? '',
        provinsi: schoolProfile?.provinsi ?? '',
        tahun_ajaran: schoolProfile?.tahun_ajaran ?? '',
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('school-profile.store-or-update'));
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
            <div className='p-4'>
                <div className="w-full max-w-lg ml-0 bg-white rounded-2xl border border-[#e6e9f5] shadow p-8">
                    <div className="flex flex-col items-center mb-8 relative z-10">
                        <div className="w-28 h-28 rounded-full bg-[#f5f6fa] border-4 border-[#e6e9f5] flex items-center justify-center overflow-visible relative">
                            {image || schoolProfile?.logo ? (
                                <img src={image || schoolProfile?.logo} alt="School" className="w-full h-full object-cover rounded-full" />
                            ) : (
                                <span className="text-[#bdbdbd] text-5xl">🏫</span>
                            )}
                            <button
                                type="button"
                                className="absolute bottom-1 right-1 bg-white rounded-full p-1 shadow hover:bg-blue-50 border border-[#e6e9f5] z-20 cursor-pointer"
                                onClick={() => fileInputRef.current?.click()}
                                style={{ zIndex: 20 }}
                            >
                                <Pencil className="w-5 h-5" />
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
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <Label htmlFor="nama-sekolah">Nama Sekolah</Label>
                            <Input id="nama-sekolah" type="text" className="w-full" value={data.nama_sekolah} onChange={(e) => setData('nama_sekolah', e.target.value)}/>
                        </div>
                        <div>
                            <Label htmlFor="npsn">NPSN</Label>
                            <Input id="npsn" type="text" className="w-full" value={data.npsn} onChange={(e) => setData('npsn', e.target.value)}/>
                        </div>
                         <div>
                            <Label htmlFor="email">Email</Label>
                            <Input id="email" type="email" className="w-full" value={data.email} onChange={(e) => setData('email', e.target.value)}/>
                        </div>
                        <div>
                            <Label htmlFor="nama_kepala_sekolah">Nama Kepala Sekolah</Label>
                            <Input id="nama_kepala_sekolah" type="text" className="w-full" value={data.nama_kepala_sekolah} onChange={(e) => setData('nama_kepala_sekolah', e.target.value)}/>
                        </div>
                        <div>
                            <Label htmlFor="alamat-sekolah">Alamat Sekolah</Label>
                            <Input id="alamat-sekolah" type="text" className="w-full" value={data.alamat_sekolah} onChange={(e) => setData('alamat_sekolah', e.target.value)}/>
                        </div>
                        <div>
                            <Label htmlFor="desa">Desa / Kelurahan</Label>
                            <Input id="desa" type="text" className="w-full" value={data.desa} onChange={(e) => setData('desa', e.target.value)}/>
                        </div>
                        <div>
                            <Label htmlFor="kecamatan">Kecamatan</Label>
                            <Input id="kecamatan" type="text" className="w-full" value={data.kecamatan} onChange={(e) => setData('kecamatan', e.target.value)}/>
                        </div>
                        <div>
                            <Label htmlFor="kabupaten">Kabupaten</Label>
                            <Input id="kabupaten" type="text" className="w-full" value={data.kabupaten} onChange={(e) => setData('kabupaten', e.target.value)}/>
                        </div>
                        <div>
                            <Label htmlFor="provinsi">Provinsi</Label>
                            <Input id="provinsi" type="text" className="w-full" value={data.provinsi} onChange={(e) => setData('provinsi', e.target.value)}/>
                        </div>
                        <div>
                            <Label htmlFor="tahun_ajaran">Tahun Ajaran</Label>
                            <Input id="tahun_ajaran" type="text" className="w-full" value={data.tahun_ajaran} onChange={(e) => setData('tahun_ajaran', e.target.value)}/>
                        </div>
                        <div className="pt-4">
                            <Button type="submit" className="w-full font-semibold py-2">Simpan</Button>
                        </div>
                    </form>
                </div>
            </div>
            
        </AppLayout>
    );
}
