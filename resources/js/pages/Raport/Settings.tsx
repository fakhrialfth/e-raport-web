import React, { useState, useRef } from 'react';
import { Head, router, usePage } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { toast } from 'sonner';
import { Settings, Upload, Save, ArrowLeft, FileCheck, Calendar } from 'lucide-react';

interface RaportTemplateSetting {
    id?: number;
    logo_biodata_sekolah?: string;
    logo_kop_kiri?: string;
    logo_kop_kanan?: string;
    judul_kop_surat?: string;
    tanggal_penandatanganan?: string;
    menggunakan_template_background?: boolean;
}

interface PageProps {
    setting: RaportTemplateSetting | null;
    flash?: {
        success?: string;
        [key: string]: any;
    };
    [key: string]: any; // Add index signature for Inertia.js PageProps constraint
}

export default function RaportSettings() {
    const { setting, flash } = usePage<PageProps>().props;
    const [loading, setLoading] = useState(false);
    const logoBiodataFileRef = useRef<HTMLInputElement>(null);
    const logoKopKiriFileRef = useRef<HTMLInputElement>(null);
    const logoKopKananFileRef = useRef<HTMLInputElement>(null);

    const [formData, setFormData] = useState({
        logo_biodata_sekolah: null as File | null,
        logo_kop_kiri: null as File | null,
        logo_kop_kanan: null as File | null,
        judul_kop_surat: setting?.judul_kop_surat || '',
        tanggal_penandatanganan: setting?.tanggal_penandatanganan ? new Date(setting.tanggal_penandatanganan).toISOString().split('T')[0] : '',
        menggunakan_template_background: setting?.menggunakan_template_background || false,
    });

    const [previews, setPreviews] = useState({
        logo_biodata_sekolah: setting?.logo_biodata_sekolah || null,
        logo_kop_kiri: setting?.logo_kop_kiri || null,
        logo_kop_kanan: setting?.logo_kop_kanan || null,
    });

    React.useEffect(() => {
        if (flash?.success) {
            toast.success(flash.success);
        }
    }, [flash]);

    const handleFileChange = (fieldName: string, file: File) => {
        setFormData(prev => ({
            ...prev,
            [fieldName]: file
        }));

        // Create preview
        const reader = new FileReader();
        reader.onload = (e) => {
            setPreviews(prev => ({
                ...prev,
                [fieldName]: e.target?.result as string
            }));
        };
        reader.readAsDataURL(file);
    };

    const ImageUploadCard = ({
        title,
        description,
        icon: Icon,
        fileRef,
        preview,
        onFileSelect
    }: {
        title: string;
        description: string;
        icon: any;
        fileRef: React.RefObject<HTMLInputElement | null>;
        preview: string | null;
        onFileSelect: (file: File) => void;
    }) => (
        <Card className="bg-white border-[#e6e9f5] shadow-lg overflow-hidden">
            <CardContent className="p-0">
                <div className="bg-gradient-to-r from-[#2d3a8c] to-[#4f5bd5] p-6 text-white text-center relative">
                    <div className="absolute top-4 right-4">
                        <Icon className="w-8 h-8 opacity-50" />
                    </div>
                    <div className="relative z-10">
                        <div
                            onClick={() => fileRef.current?.click()}
                            className="cursor-pointer w-24 h-24 mx-auto mb-4 rounded-lg bg-white/20 backdrop-blur-sm border-4 border-white/50 flex items-center justify-center overflow-hidden"
                        >
                            {preview ? (
                                <img
                                    src={preview.startsWith('data:') ? preview : `/storage/${preview}`}
                                    alt={title}
                                    className="w-full h-full object-cover"
                                />
                            ) : (
                                <span className="text-3xl">📷</span>
                            )}
                        </div>
                        <button
                            type="button"
                            className="absolute bottom-1 left-1/2 translate-x-6 bg-white text-[#2d3a8c] rounded-full p-2 shadow-lg hover:bg-gray-100 transition-all duration-300 cursor-pointer"
                            onClick={(e) => {
                                e.stopPropagation();
                                fileRef.current?.click();
                            }}
                        >
                            <Upload className="w-4 h-4" />
                        </button>
                        <input
                            type="file"
                            accept="image/*"
                            ref={fileRef}
                            className="hidden"
                            onChange={(e) => {
                                if (e.target.files && e.target.files[0]) {
                                    onFileSelect(e.target.files[0]);
                                }
                            }}
                        />
                    </div>
                </div>
                <div className="p-6">
                    <div className="text-center">
                        <h3 className="text-lg font-semibold text-[#2d3a8c] mb-2">{title}</h3>
                        <p className="text-sm text-[#5a5a89]">{description}</p>
                    </div>
                </div>
            </CardContent>
        </Card>
    );

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        const data = new FormData();

        if (formData.logo_biodata_sekolah) {
            data.append('logo_biodata_sekolah', formData.logo_biodata_sekolah);
        }
        if (formData.logo_kop_kiri) {
            data.append('logo_kop_kiri', formData.logo_kop_kiri);
        }
        if (formData.logo_kop_kanan) {
            data.append('logo_kop_kanan', formData.logo_kop_kanan);
        }

        data.append('judul_kop_surat', formData.judul_kop_surat);
        data.append('tanggal_penandatanganan', formData.tanggal_penandatanganan);
        data.append('menggunakan_template_background', formData.menggunakan_template_background ? '1' : '0');

        router.post('/raport/settings', data, {
            forceFormData: true,
            onSuccess: (page) => {
                setLoading(false);
                const flashData = page.props as any;
                toast.success(flashData?.flash?.success || 'Pengaturan template raport berhasil disimpan!');
            },
            onError: (errors) => {
                setLoading(false);
                Object.values(errors).forEach((error) => {
                    toast.error(error as string);
                });
            }
        });
    };

    const handleInputChange = (fieldName: string, value: string | boolean) => {
        setFormData(prev => ({
            ...prev,
            [fieldName]: value
        }));
    };

    return (
        <AppLayout
            breadcrumbs={[
                { title: 'Cetak Raport', href: '/raport' },
                { title: 'Pengaturan Template', href: '/raport/settings' }
            ]}
        >
            <Head title="Pengaturan Template Rapor" />
            <div className='p-6 bg-[#f5f6fa] min-h-screen'>
                {/* Header */}
                <div className="mb-8 flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold text-[#2d3a8c] mb-2">Pengaturan Template Rapor</h1>
                        <p className="text-[#5a5a89]">Kustomisasi tampilan dan pengaturan template e-rapor</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Left Section - Image Uploads */}
                    <div className="lg:col-span-1 space-y-6">
                        <ImageUploadCard
                            title="Logo Biodata Sekolah"
                            description="Logo yang akan ditampilkan di bagian biodata sekolah"
                            icon={FileCheck}
                            fileRef={logoBiodataFileRef}
                            preview={previews.logo_biodata_sekolah}
                            onFileSelect={(file) => handleFileChange('logo_biodata_sekolah', file)}
                        />

                        <ImageUploadCard
                            title="Logo Kop Surat Kiri"
                            description="Logo yang akan ditampilkan di bagian kiri kop surat"
                            icon={FileCheck}
                            fileRef={logoKopKiriFileRef}
                            preview={previews.logo_kop_kiri}
                            onFileSelect={(file) => handleFileChange('logo_kop_kiri', file)}
                        />

                        <ImageUploadCard
                            title="Logo Kop Surat Kanan"
                            description="Logo yang akan ditampilkan di bagian kanan kop surat"
                            icon={FileCheck}
                            fileRef={logoKopKananFileRef}
                            preview={previews.logo_kop_kanan}
                            onFileSelect={(file) => handleFileChange('logo_kop_kanan', file)}
                        />
                    </div>

                    {/* Right Section - Form Settings */}
                    <div className="lg:col-span-2">
                        <Card className="bg-white border-[#e6e9f5] shadow-lg">
                            <CardContent className="p-6">
                                <form onSubmit={handleSubmit} className="space-y-6">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        {/* Judul Kop Surat */}
                                        <div className="space-y-2">
                                            <Label htmlFor="judul_kop_surat" className="text-base font-semibold text-[#2d3a8c]">
                                                Label Kop Surat
                                            </Label>
                                            <Input
                                                id="judul_kop_surat"
                                                type="text"
                                                value={formData.judul_kop_surat}
                                                onChange={(e) => handleInputChange('judul_kop_surat', e.target.value)}
                                                placeholder="Masukkan judul kop surat"
                                                className="h-11 rounded-lg border-[#e6e9f5] focus:border-[#4f5bd5] focus:ring-[#4f5bd5] transition-all duration-300"
                                            />
                                        </div>

                                        {/* Tanggal Penandatanganan */}
                                        <div className="space-y-2">
                                            <Label htmlFor="tanggal_penandatanganan" className="text-base font-semibold text-[#2d3a8c]">
                                                Tanggal Penandatanganan Rapor
                                            </Label>
                                            <div className="relative">
                                                <Input
                                                    id="tanggal_penandatanganan"
                                                    type="date"
                                                    value={formData.tanggal_penandatanganan}
                                                    onChange={(e) => handleInputChange('tanggal_penandatanganan', e.target.value)}
                                                    className="h-11 rounded-lg border-[#e6e9f5] focus:border-[#4f5bd5] focus:ring-[#4f5bd5] transition-all duration-300 pr-10 w-38"
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    {/* Template Background Checkbox */}
                                    <div className="flex items-center space-x-3 p-4 bg-[#f8f9fa] rounded-lg border border-[#e6e9f5]">
                                        <Checkbox
                                            id="menggunakan_template_background"
                                            checked={formData.menggunakan_template_background}
                                            onCheckedChange={(checked) => handleInputChange('menggunakan_template_background', checked)}
                                            className="w-5 h-5"
                                        />
                                        <div className="flex-1">
                                            <Label htmlFor="menggunakan_template_background" className="text-base font-semibold text-[#2d3a8c] cursor-pointer">
                                                Menggunakan Template Background
                                            </Label>
                                            <p className="text-sm text-[#5a5a89] mt-1">
                                                Aktifkan untuk menggunakan background template khusus pada raport
                                            </p>
                                        </div>
                                    </div>

                                    {/* Form Status */}
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                        <div className="bg-[#f0f8ff] p-4 rounded-lg border border-[#4f5bd5]/20">
                                            <div className="flex items-center gap-2 text-[#4f5bd5] font-semibold mb-2">
                                                <FileCheck className="w-5 h-5" />
                                                Logo
                                            </div>
                                            <p className="text-sm text-[#5a5a89]">
                                                {previews.logo_biodata_sekolah && previews.logo_kop_kiri && previews.logo_kop_kanan
                                                    ? "Semua logo sudah diupload"
                                                    : `${3 - (previews.logo_biodata_sekolah ? 1 : 0) - (previews.logo_kop_kiri ? 1 : 0) - (previews.logo_kop_kanan ? 1 : 0)} logo belum diupload`}
                                            </p>
                                        </div>

                                        <div className="bg-[#f0fff4] p-4 rounded-lg border border-[#10b981]/20">
                                            <div className="flex items-center gap-2 text-[#10b981] font-semibold mb-2">
                                                <Calendar className="w-5 h-5" />
                                                Tanggal
                                            </div>
                                            <p className="text-sm text-[#5a5a89]">
                                                {formData.tanggal_penandatanganan ? (() => {
                                                    const date = new Date(formData.tanggal_penandatanganan);
                                                    const hari = date.getDate();
                                                    const bulanIndo = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
                                                    const bulan = bulanIndo[date.getMonth()];
                                                    const tahun = date.getFullYear();
                                                    return `${hari} ${bulan} ${tahun}`;
                                                })() : "Belum diatur"}
                                            </p>
                                        </div>

                                        <div className="bg-[#fef3c7] p-4 rounded-lg border border-[#f59e0b]/20">
                                            <div className="flex items-center gap-2 text-[#f59e0b] font-semibold mb-2">
                                                <Settings className="w-5 h-5" />
                                                Template Background
                                            </div>
                                            <p className="text-sm text-[#5a5a89]">
                                                {formData.menggunakan_template_background ? "Aktif" : "Tidak Aktif"}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Submit Button */}
                                    <div className="pt-6 flex gap-2 justify-end">
                                        <Button
                                            type="button"
                                            onClick={() => router.get('/raport')}
                                            variant="outline"
                                            className="flex items-center gap-2"
                                        >
                                            <ArrowLeft className="w-4 h-4" />
                                            Kembali
                                        </Button>
                                        <Button
                                            type="submit"
                                            disabled={loading}
                                            className="px-8 py-3 bg-[#2d3a8c] hover:bg-[#4f5bd5] text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-300 flex items-center gap-2"
                                        >
                                            <Save className="w-4 h-4" />
                                            {loading ? 'Menyimpan...' : 'Simpan'}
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