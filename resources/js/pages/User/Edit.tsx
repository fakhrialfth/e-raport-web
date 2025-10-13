import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, useForm } from '@inertiajs/react';
import { UserRound, Mail, Shield, Key } from 'lucide-react';
import { useEffect } from 'react';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface Guru {
    id: number,
    name: string,
    email: string,
    role: string,
    created_at: string,
}

interface Props {
    guru: Guru;
}

export default function Edit({guru}: Props) {
    const {data, setData, put, processing, errors } = useForm({
        name: guru.name,
        email: guru.email,
        password: "",
        password_confirmation: "",
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        put(route('user-management.update', guru.id));
    }

    useEffect(() => {
        if (Object.keys(errors).length > 0) {
            const firstError = Object.values(errors)[0];
            toast.error(firstError as string);
        }
    }, [errors]);

    return (
        <AppLayout breadcrumbs={[{title: 'Edit Akun Guru', href: `/user-management/${guru.id}/edit`}]}>
            <Head title="Edit Akun Guru" />
            <div className='p-6 bg-[#f5f6fa] min-h-screen'>
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-[#2d3a8c] mb-2">Edit Akun Guru</h1>
                    <p className="text-[#5a5a89]">Perbarui informasi akun guru {guru.name}</p>
                </div>

                <div className="grid gap-6 lg:grid-cols-3">
                    {/* Profile Section */}
                    <div className="lg:col-span-1">
                        <Card className="bg-white border-[#e6e9f5] shadow-lg overflow-hidden">
                            <CardContent className="p-0">
                                {/* Profile Header */}
                                <div className="bg-gradient-to-r from-[#2d3a8c] to-[#4f5bd5] p-6 text-white text-center relative">
                                    <div className="absolute top-4 right-4">
                                        <Shield className="w-8 h-8 opacity-50" />
                                    </div>
                                    <div className="relative z-10">
                                        <div className="w-24 h-24 mx-auto mb-4 rounded-full bg-white/20 backdrop-blur-sm border-4 border-white/50 flex items-center justify-center">
                                            <UserRound className="w-16 h-16 text-white" />
                                        </div>
                                        <h3 className="text-lg font-bold text-white">
                                            {data.name || 'Nama Guru'}
                                        </h3>
                                        <p className="text-white/80 text-sm mt-1">
                                            Akun Guru
                                        </p>
                                    </div>
                                </div>

                                {/* Preview Info */}
                                <div className="p-6">
                                    <div className="space-y-3">
                                        {data.email && (
                                            <div className="flex items-center gap-3 text-sm text-[#5a5a89]">
                                                <Mail className="w-4 h-4 text-[#4f5bd5]" />
                                                <span>{data.email}</span>
                                            </div>
                                        )}
                                        <div className="flex items-center gap-3 text-sm text-[#5a5a89]">
                                            <Key className="w-4 h-4 text-[#4f5bd5]" />
                                            <span>Role: {guru.role}</span>
                                        </div>
                                        <div className="flex items-center gap-3 text-sm text-[#5a5a89]">
                                            <Shield className="w-4 h-4 text-[#4f5bd5]" />
                                            <span>Dibuat: {new Date(guru.created_at).toLocaleDateString('id-ID')}</span>
                                        </div>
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
                                    Informasi Akun
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="p-6">
                                <form onSubmit={handleSubmit} className="space-y-6">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div className="space-y-3 md:col-span-2">
                                            <Label htmlFor="name" className="text-base font-semibold text-[#2d3a8c] flex items-center gap-2">
                                                Nama Lengkap *
                                            </Label>
                                            <Input
                                                placeholder="Masukkan nama lengkap guru"
                                                value={data.name}
                                                onChange={(e) => setData('name', e.target.value)}
                                                className="h-11 rounded-lg border-[#e6e9f5] focus:border-[#4f5bd5] focus:ring-[#4f5bd5] transition-all duration-300"
                                                required
                                            />
                                        </div>

                                        <div className="space-y-3 md:col-span-2">
                                            <Label htmlFor="email" className="text-base font-semibold text-[#2d3a8c] flex items-center gap-2">
                                                Email *
                                            </Label>
                                            <Input
                                                type="email"
                                                placeholder="email@example.com"
                                                value={data.email}
                                                onChange={(e) => setData('email', e.target.value)}
                                                className="h-11 rounded-lg border-[#e6e9f5] focus:border-[#4f5bd5] focus:ring-[#4f5bd5] transition-all duration-300"
                                                required
                                            />
                                        </div>

                                        <div className="space-y-3">
                                            <Label htmlFor="password" className="text-base font-semibold text-[#2d3a8c] flex items-center gap-2">
                                                Password Baru
                                            </Label>
                                            <Input
                                                type="password"
                                                placeholder="Kosongkan jika tidak ingin mengubah"
                                                value={data.password}
                                                onChange={(e) => setData('password', e.target.value)}
                                                className="h-11 rounded-lg border-[#e6e9f5] focus:border-[#4f5bd5] focus:ring-[#4f5bd5] transition-all duration-300"
                                            />
                                        </div>

                                        <div className="space-y-3">
                                            <Label htmlFor="password_confirmation" className="text-base font-semibold text-[#2d3a8c] flex items-center gap-2">
                                                Konfirmasi Password Baru
                                            </Label>
                                            <Input
                                                type="password"
                                                placeholder="Ulangi password baru"
                                                value={data.password_confirmation}
                                                onChange={(e) => setData('password_confirmation', e.target.value)}
                                                className="h-11 rounded-lg border-[#e6e9f5] focus:border-[#4f5bd5] focus:ring-[#4f5bd5] transition-all duration-300"
                                            />
                                        </div>
                                    </div>

                                    <div className="bg-[#f8f9fa] rounded-lg p-4 border border-[#e6e9f5]">
                                        <h4 className="font-semibold text-[#2d3a8c] mb-2 flex items-center gap-2">
                                            <Shield className="w-4 h-4" />
                                            Informasi Role
                                        </h4>
                                        <p className="text-sm text-[#5a5a89] mb-2">
                                            Akun ini memiliki role <span className="font-semibold text-[#4f5bd5]">{guru.role}</span>.
                                        </p>
                                        <div className="text-xs text-[#5a5a89] space-y-1">
                                            <p>Role ini memiliki akses terbatas di sistem, yaitu:</p>
                                            <p>• Dashboard</p>
                                            <p>• Input CP</p>
                                            <p>• Input Nilai Siswa</p>
                                            <p>• Data Kehadiran</p>
                                            <p>• Cetak Raport</p>
                                        </div>
                                    </div>

                                    <div className="pt-6 flex justify-end gap-3">
                                        <Link href={route('user-management.index')}>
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