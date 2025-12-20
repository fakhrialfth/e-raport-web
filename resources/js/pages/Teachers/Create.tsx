import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, useForm, usePage, router } from '@inertiajs/react';
import { CircleAlert, Pencil, UserRound, Mail, Phone, MapPin, Calendar, Users, School, GraduationCap } from 'lucide-react';
import { use, useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Identitas Guru',
        href: '/teachers',
    },
    {
        title: 'Tambah Guru Baru',
        href: '/teachers/create',
    },
];

interface PageProps {
    flash: {
        message?: string;
    };
    errors: Record<string, string>;
}

export default function Create() {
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

    const pageProps = usePage().props as unknown;
    const { errors } = pageProps as PageProps;

    const {data, setData, processing } = useForm({
        foto: null as File | null,
        nama_guru: "",
        nip: "",
        nuptk: "",
        email: "",
        no_telp: "",
        alamat: "",
        tanggal_lahir: "",
        tempat_lahir: "",
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        // Validate and convert DD/MM/YYYY to YYYY-MM-DD for database storage
        let formattedDate = data.tanggal_lahir;
        if (data.tanggal_lahir) {
            // Remove any non-numeric characters except slash
            const cleanedDate = data.tanggal_lahir.replace(/[^\d/]/g, '');

            // Validate format
            if (cleanedDate.length !== 10 || cleanedDate.split('/').length !== 3) {
                toast.error('Format tanggal lahir harus DD/MM/YYYY (contoh: 12/02/1998)');
                return;
            }

            const parts = cleanedDate.split('/');
            const day = parseInt(parts[0]);
            const month = parseInt(parts[1]);
            const year = parseInt(parts[2]);

            // Validate day, month, year ranges
            if (day < 1 || day > 31 || month < 1 || month > 12 || year < 1900 || year > new Date().getFullYear()) {
                toast.error('Tanggal lahir tidak valid');
                return;
            }

            // Convert to YYYY-MM-DD
            formattedDate = `${year}-${month.toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`;
        }

        // Create FormData for file upload
        const formData = new FormData();
        if (data.foto) {
            formData.append('foto', data.foto);
        }
        formData.append('nama_guru', data.nama_guru);
        formData.append('nip', data.nip);
        formData.append('nuptk', data.nuptk);
        formData.append('email', data.email);
        formData.append('no_telp', data.no_telp);
        formData.append('alamat', data.alamat);
        formData.append('tanggal_lahir', formattedDate);
        formData.append('tempat_lahir', data.tempat_lahir);

        router.post(route('teachers.store'), formData);
    }

    useEffect(() => {

        // Show validation errors
        if (Object.keys(errors).length > 0) {
            const firstError = Object.values(errors)[0];
            toast.error(firstError as string);
        }
    }, [errors]);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Tambah Guru Baru" />
            <div className='p-6 bg-[#f5f6fa] min-h-screen'>
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-[#2d3a8c] mb-2">Tambah Guru Baru</h1>
                    <p className="text-[#5a5a89]">Tambahkan data guru dan tenaga pengajar baru ke sistem</p>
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
                                    <div className="relative z-10">
                                        <div className="w-24 h-24 mx-auto mb-4 rounded-full bg-white/20 backdrop-blur-sm border-4 border-white/50 flex items-center justify-center overflow-hidden">
                                            {image ? (
                                                <img src={image} alt="Teacher" className="w-full h-full object-cover" />
                                            ) : (
                                                <span className="text-4xl"><UserRound className="w-16 h-16" /></span>
                                            )}
                                        </div>
                                        <button
                                            type="button"
                                            className="absolute bottom-4 right-1/2 translate-x-1/2 bg-white text-[#2d3a8c] rounded-full p-2 shadow-lg hover:bg-gray-100 transition-all duration-300 cursor-pointer"
                                            onClick={() => fileInputRef.current?.click()}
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
                                <form onSubmit={handleSubmit} className="space-y-6">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div className="space-y-3 md:col-span-2">
                                            <Label htmlFor="nama_guru" className="text-base font-semibold text-[#2d3a8c] flex items-center gap-2">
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
                                                No. Telepon *
                                            </Label>
                                            <Input
                                                placeholder="08xxxxxxxxxx"
                                                value={data.no_telp}
                                                onChange={(e) => setData('no_telp', e.target.value)}
                                                className="h-11 rounded-lg border-[#e6e9f5] focus:border-[#4f5bd5] focus:ring-[#4f5bd5] transition-all duration-300"
                                            />
                                        </div>

                                        <div className="space-y-3">
                                            <Label htmlFor="tempat_lahir" className="text-base font-semibold text-[#2d3a8c] flex items-center gap-2">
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
                                                Tanggal Lahir
                                            </Label>
                                            <Input
                                                type="text"
                                                value={data.tanggal_lahir}
                                                onChange={(e) => {
                                                    let value = e.target.value;
                                                    // Auto-format as user types
                                                    value = value.replace(/[^\d/]/g, ''); // Only allow numbers and slash

                                                    // // Add slashes automatically
                                                    // if (value.length === 2 && !value.includes('/')) {
                                                    //     value = value + '/';
                                                    // } else if (value.length === 5 && value.split('/').length === 2) {
                                                    //     value = value + '/';
                                                    // }

                                                    // // Limit to 10 characters (dd/mm/yyyy)
                                                    // if (value.length > 10) {
                                                    //     value = value.substring(0, 10);
                                                    // }

                                                    setData('tanggal_lahir', value);
                                                }}
                                                maxLength={10}
                                                className="h-11 rounded-lg border-[#e6e9f5] focus:border-[#4f5bd5] focus:ring-[#4f5bd5] transition-all duration-300"
                                                placeholder="dd/mm/yyyy"
                                            />
                                        </div>

                                        <div className="space-y-3 md:col-span-2">
                                            <Label htmlFor="alamat" className="text-base font-semibold text-[#2d3a8c] flex items-center gap-2">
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
                                            {processing ? 'Menyimpan...' : 'Simpan Guru'}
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
