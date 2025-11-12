import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, router, usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, FileCheck, BookOpenCheck, Camera, Image, Upload, X, Plus, Users, GraduationCap, Calendar, User, Presentation, FileText, Save, MessageSquare } from 'lucide-react';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Input Nilai Siswa',
        href: '/nilai-siswa',
    },
    {
        title: 'Input Nilai',
        href: '/nilai-siswa/input',
    },
];

// Utility function untuk mendapatkan CSRF token yang lebih robust
const getCSRFToken = async (): Promise<string> => {
    // 1. Coba dari meta tag terlebih dahulu
    let csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');

    // 2. Jika meta tag kosong, refresh token dari server
    if (!csrfToken || csrfToken.trim() === '') {
        try {
            // Panggil endpoint CSRF refresh
            const response = await fetch('/csrf-token', {
                method: 'GET',
                headers: {
                    'Accept': 'application/json',
                    'Cache-Control': 'no-cache',
                },
            });

            if (response.ok) {
                const data = await response.json();
                csrfToken = data.token;

                // Update meta tag dengan token baru
                const metaTag = document.querySelector('meta[name="csrf-token"]') as HTMLMetaElement;
                if (metaTag && csrfToken) {
                    metaTag.setAttribute('content', csrfToken);
                }
            }
        } catch (error) {
            console.error('Failed to refresh CSRF token:', error);
        }
    }

    // 3. Coba dari window object (fallback)
    if (!csrfToken && (window as any).Laravel?.csrfToken) {
        csrfToken = (window as any).Laravel.csrfToken;
    }

    // 4. Coba dari cookie XSRF-TOKEN (fallback)
    if (!csrfToken) {
        const cookies = document.cookie.split(';');
        for (const cookie of cookies) {
            const [name, value] = cookie.trim().split('=');
            if (name === 'XSRF-TOKEN') {
                csrfToken = decodeURIComponent(value);
                break;
            }
        }
    }

    if (!csrfToken) {
        throw new Error('CSRF token not found. Please refresh the page.');
    }

    return csrfToken;
};

interface SubCapaian {
    id: number;
    nama_sub_capaian: string;
    capaian_pembelajaran_id: number;
}

interface Capaian {
    id: number;
    nama_capaian: string;
    sub_capaian_pembelajaran: SubCapaian[];
}

interface Student {
    id: number;
    nama_siswa: string;
    class_room?: {
        id: number;
        nama_kelas: string;
        sub_kelas: string;
    };
}

interface Semester {
    id: number;
    nama_semester: string;
}

interface Kelas {
    id: number;
    nama_kelas: string;
    sub_kelas: string;
}

interface NilaiSiswa {
    id: number;
    student_id: number;
    sub_capaian_id: number;
    status_capaian: 'tercapai' | 'perlu_ditingkatkan_guru' | 'perlu_ditingkatkan_orangtua';
}

interface FotoKegiatan {
    id: number;
    siswa_id: number;
    nama_capaian_id: number;
    path: string;
    foto_url?: string;
}

interface CatatanSiswa {
    id: number;
    student_id: number;
    semester_id: number;
    kelas_id: number;
    catatan: string | null;
    guru_id: number | null;
    teacher?: {
        id: number;
        nama_guru: string;
    };
}

interface PageProps {
    flash: {
        message?: string;
        error?: string;
        warning?: string;
    },
    student: Student;
    capaians: Capaian[];
    semester: Semester;
    kelas: Kelas;
    nilai_siswa: NilaiSiswa[];
    foto_kegiatan: FotoKegiatan[];
    catatan_siswa?: CatatanSiswa | null;
}

export default function Input({ student, capaians, semester, kelas, nilai_siswa, foto_kegiatan, catatan_siswa }: PageProps) {
    const { flash } = usePage().props as any;
    const [saving, setSaving] = useState(false);
    const [selectedCapaian, setSelectedCapaian] = useState<string>('');
    const [nilaiState, setNilaiState] = useState<Map<string, 'tercapai' | 'perlu_ditingkatkan_guru' | 'perlu_ditingkatkan_orangtua'>>(new Map());
    const [photoState, setPhotoState] = useState<Map<string, File[]>>(new Map());
    const [existingPhotos, setExistingPhotos] = useState<Map<string, FotoKegiatan[]>>(new Map());
    const [uploadingPhotos, setUploadingPhotos] = useState<Set<string>>(new Set());
    const [catatanState, setCatatanState] = useState<string>(catatan_siswa?.catatan || '');
    const [savingCatatan, setSavingCatatan] = useState(false);

    // Initialize nilai state from existing data
    useEffect(() => {
        const map = new Map<string, 'tercapai' | 'perlu_ditingkatkan_guru' | 'perlu_ditingkatkan_orangtua'>();
        nilai_siswa.forEach(nilai => {
            const key = `${student.id}-${nilai.sub_capaian_id}`;
            map.set(key, nilai.status_capaian);
        });
        setNilaiState(map);
    }, [nilai_siswa, student.id]);

    // Initialize existing photos
    useEffect(() => {
        const photosMap = new Map<string, FotoKegiatan[]>();
        foto_kegiatan.forEach(foto => {
            const key = `${foto.siswa_id}-${foto.nama_capaian_id}`;
            if (!photosMap.has(key)) {
                photosMap.set(key, []);
            }
            photosMap.get(key)!.push(foto);
        });
        setExistingPhotos(photosMap);
    }, [foto_kegiatan]);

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
    }, [flash]);

    const handleCheckboxChange = (studentId: number, subCapaianId: number, status: 'tercapai' | 'perlu_ditingkatkan_guru' | 'perlu_ditingkatkan_orangtua', checked: boolean) => {
        const key = `${studentId}-${subCapaianId}`;
        setNilaiState(prev => {
            const newMap = new Map(prev);
            if (checked) {
                // If checkbox is checked, set the status
                newMap.set(key, status);
            } else {
                // If checkbox is unchecked, remove from state
                newMap.delete(key);
            }
            return newMap;
        });
    };


    const isCheckboxChecked = (studentId: number, subCapaianId: number, status: 'tercapai' | 'perlu_ditingkatkan_guru' | 'perlu_ditingkatkan_orangtua') => {
        const key = `${studentId}-${subCapaianId}`;
        return nilaiState.get(key) === status;
    };

    // Photo management functions
    const handlePhotoSelect = (studentId: number, capaianId: number, files: FileList | null) => {
        if (!files) return;

        const key = `${studentId}-${capaianId}`;
        const currentPhotos = photoState.get(key) || [];
        const newPhotos = Array.from(files).slice(0, 3 - currentPhotos.length); // Max 3 photos

        if (newPhotos.length === 0) {
            toast.error('Maksimal 3 foto per capaian pembelajaran');
            return;
        }

        // Validate files
        const validFiles = newPhotos.filter(file => {
            const isValidType = ['image/jpeg', 'image/png', 'image/jpg'].includes(file.type);
            const isValidSize = file.size <= 2 * 1024 * 1024; // 2MB

            if (!isValidType) {
                toast.error(`File ${file.name} harus berformat JPEG, PNG, atau JPG`);
                return false;
            }

            if (!isValidSize) {
                toast.error(`File ${file.name} maksimal 2MB`);
                return false;
            }

            return true;
        });

        setPhotoState(prev => {
            const newMap = new Map(prev);
            newMap.set(key, [...currentPhotos, ...validFiles]);
            return newMap;
        });
    };

    const handleRemovePhoto = (studentId: number, capaianId: number, index: number) => {
        const key = `${studentId}-${capaianId}`;
        setPhotoState(prev => {
            const newMap = new Map(prev);
            const photos = newMap.get(key) || [];
            const newPhotos = photos.filter((_, i) => i !== index);
            if (newPhotos.length === 0) {
                newMap.delete(key);
            } else {
                newMap.set(key, newPhotos);
            }
            return newMap;
        });
    };

    const handleDeleteExistingPhoto = async (photoId: number, studentId: number, capaianId: number) => {
        try {
            const csrfToken = await getCSRFToken();
            const response = await fetch(`/foto-kegiatan-siswa/${photoId}`, {
                method: 'DELETE',
                headers: {
                    'X-CSRF-TOKEN': csrfToken,
                    'Accept': 'application/json',
                }
            });

            if (response.ok) {
                const key = `${studentId}-${capaianId}`;
                setExistingPhotos(prev => {
                    const newMap = new Map(prev);
                    const photos = newMap.get(key) || [];
                    const newPhotos = photos.filter(p => p.id !== photoId);
                    if (newPhotos.length === 0) {
                        newMap.delete(key);
                    } else {
                        newMap.set(key, newPhotos);
                    }
                    return newMap;
                });
                toast.success('Foto berhasil dihapus');
            } else {
                toast.error('Gagal menghapus foto');
            }
        } catch (error) {
            toast.error('Terjadi kesalahan saat menghapus foto');
        }
    };

    const handleUploadPhotos = async (studentId: number, capaianId: number) => {
        const key = `${studentId}-${capaianId}`;
        const photos = photoState.get(key) || [];

        if (photos.length === 0) return;

        setUploadingPhotos(prev => new Set(prev).add(key));

        try {
            const formData = new FormData();
            photos.forEach(photo => {
                formData.append('photos[]', photo);
            });
            formData.append('siswa_id', studentId.toString());
            formData.append('nama_capaian_id', capaianId.toString());

            const csrfToken = await getCSRFToken();
      const response = await fetch('/foto-kegiatan-siswa/upload', {
                method: 'POST',
                headers: {
                    'X-CSRF-TOKEN': csrfToken,
                    'Accept': 'application/json',
                },
                body: formData
            });

            if (response.ok) {
                const result = await response.json();

                // Update existing photos
                setExistingPhotos(prev => {
                    const newMap = new Map(prev);
                    const currentPhotos = newMap.get(key) || [];
                    newMap.set(key, [...currentPhotos, ...result.photos]);
                    return newMap;
                });

                // Clear uploaded photos from state
                setPhotoState(prev => {
                    const newMap = new Map(prev);
                    newMap.delete(key);
                    return newMap;
                });

                toast.success('Foto berhasil diupload');
            } else {
                const error = await response.json();
                toast.error(error.message || 'Gagal upload foto');
            }
        } catch (error) {
            toast.error('Terjadi kesalahan saat upload foto');
        } finally {
            setUploadingPhotos(prev => {
                const newSet = new Set(prev);
                newSet.delete(key);
                return newSet;
            });
        }
    };

    const handleSaveNilai = async () => {
        setSaving(true);

        try {
            // Dapatkan CSRF token dengan function yang lebih robust
            const csrfToken = await getCSRFToken();

            const nilaiData: Array<{
                student_id: number;
                sub_capaian_id: number;
                status_capaian: 'tercapai' | 'perlu_ditingkatkan_guru' | 'perlu_ditingkatkan_orangtua';
            }> = [];

            // Only add checked items (items that exist in nilaiState)
            nilaiState.forEach((status, key) => {
                const [studentId, subCapaianId] = key.split('-').map(Number);
                nilaiData.push({
                    student_id: studentId,
                    sub_capaian_id: subCapaianId,
                    status_capaian: status
                });
            });

            const response = await fetch('/nilai-siswa/bulk-store', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': csrfToken,
                    'Accept': 'application/json',
                },
                body: JSON.stringify({
                    semester_id: semester.id,
                    kelas_id: kelas.id,
                    nilai: nilaiData
                })
            });

            let result;
            if (!response.ok) {
                // Handle error responses
                const contentType = response.headers.get('content-type');

                // Special handling for CSRF token mismatch
                if (response.status === 419 || response.status === 403) {
                    const errorText = await response.text();
                    if (errorText.includes('CSRF token mismatch') || errorText.includes('page expired')) {
                        toast.error('Session telah expired. Mohon refresh halaman dan coba lagi.', {
                            duration: 5000,
                            action: {
                                label: 'Refresh',
                                onClick: () => window.location.reload()
                            }
                        });
                        return;
                    }
                }

                if (contentType && contentType.includes('application/json')) {
                    result = await response.json();
                    const errorMessage = result.message || result.error || `HTTP ${response.status}: ${response.statusText}`;
                    toast.error(errorMessage);
                } else {
                    const errorText = await response.text();
                    toast.error(`HTTP ${response.status}: ${response.statusText}`);
                }
            } else {
                // Handle success responses
                try {
                    result = await response.json();
                    toast.success(result.message);
                    router.reload({ only: ['nilai_siswa'] });
                } catch (e) {
                    const errorText = await response.text();
                    toast.error('Server returned invalid JSON response');
                }
            }
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'Terjadi kesalahan saat menyimpan nilai';
            toast.error(errorMessage);
        } finally {
            setSaving(false);
        }
    };

    const handleBack = () => {
        router.get('/nilai-siswa', {
            semester_id: semester.id,
            kelas_id: kelas.id
        });
    };

    const handleSaveCatatan = async () => {
        setSavingCatatan(true);

        try {
            // Dapatkan CSRF token dengan function yang lebih robust
            const csrfToken = await getCSRFToken();

            const response = await fetch('/catatan-siswa/store-or-update', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': csrfToken,
                    'Accept': 'application/json',
                },
                body: JSON.stringify({
                    student_id: student.id,
                    semester_id: semester.id,
                    kelas_id: kelas.id,
                    catatan: catatanState || null
                })
            });

            if (!response.ok) {
            // Special handling for CSRF token mismatch
            if (response.status === 419 || response.status === 403) {
                const errorText = await response.text();
                if (errorText.includes('CSRF token mismatch') || errorText.includes('page expired')) {
                    toast.error('Session telah expired. Mohon refresh halaman dan coba lagi.', {
                        duration: 5000,
                        action: {
                            label: 'Refresh',
                            onClick: () => window.location.reload()
                        }
                    });
                    return;
                }
            }
        }

        const result = await response.json();

        if (response.ok && result.success) {
            toast.success(result.message);
        } else {
            toast.error(result.message || 'Gagal menyimpan catatan');
        }
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'Terjadi kesalahan saat menyimpan catatan';
            toast.error(errorMessage);
        } finally {
            setSavingCatatan(false);
        }
    };

    const getSelectedCapaian = () => {
        if (!selectedCapaian) return null;
        return capaians.find(c => String(c.id) === selectedCapaian);
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Input Nilai" />
            <div className='p-6 bg-[#f5f6fa] min-h-screen'>
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-[#2d3a8c] mb-2">Input Nilai Siswa</h1>
                    <p className="text-[#5a5a89]">Input nilai capaian pembelajaran siswa</p>
                </div>

                {/* Card Informasi */}
                <Card className="bg-white border-[#e6e9f5] shadow-lg rounded-lg p-6 mb-6">
                    <CardContent className='px-2'>
                        <div className="flex gap-16">
                            <div className="flex items-center space-x-3 col-span-2">
                                <div>
                                    <p className="text-sm text-[#5a5a89]">Nama Siswa</p>
                                    <p className="font-semibold text-[#2d3a8c]">{student.nama_siswa}</p>
                                </div>
                            </div>
                            <div className="flex items-center space-x-3">
                                <div>
                                    <p className="text-sm text-[#5a5a89]">Kelas</p>
                                    <p className="font-semibold text-[#2d3a8c]">{kelas.nama_kelas}-{kelas.sub_kelas}</p>
                                </div>
                            </div>
                            <div className="flex items-center space-x-3">
                                <div>
                                    <p className="text-sm text-[#5a5a89]">Semester</p>
                                    <p className="font-semibold text-[#2d3a8c]">{semester.nama_semester}</p>
                                </div>
                            </div>
                        </div>

                        {/* Capaian Pembelajaran Selector */}
                        <div className=" pt-4 ">
                            <div className="flex items-center space-x-3">
                                <div className="flex-1">
                                    <Label htmlFor="capaian-select" className="text-sm text-[#5a5a89] font-medium">Capaian Pembelajaran</Label>
                                    <Select
                                        value={selectedCapaian}
                                        onValueChange={setSelectedCapaian}
                                    >
                                        <SelectTrigger className="w-full mt-1 h-11 border-[#e6e9f5] focus:border-[#4f5bd5] focus:ring-[#4f5bd5]">
                                            <SelectValue placeholder="Pilih Capaian Pembelajaran" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectGroup>
                                                <SelectLabel>Pilih Capaian Pembelajaran</SelectLabel>
                                                {capaians.map((capaian) => (
                                                    <SelectItem key={capaian.id} value={String(capaian.id)}>
                                                        {capaian.nama_capaian}
                                                    </SelectItem>
                                                ))}
                                            </SelectGroup>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex gap-4 mt-6 pt-4 border-t border-[#e6e9f5]">
                            <Button
                                onClick={handleBack}
                                variant="outline"
                                className="px-6 py-2 border-[#e6e9f5] text-[#2d3a8c] hover:bg-[#f5f6fa] hover:text-[#2d3a8c] font-medium flex items-center gap-2"
                            >
                                <ArrowLeft className="w-4 h-4" />
                                Kembali
                            </Button>
                            <Button
                                onClick={handleSaveNilai}
                                disabled={saving}
                                className="px-8 py-2 bg-[#2d3a8c] hover:bg-[#4f5bd5] text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-300 flex items-center gap-2"
                            >
                                <FileCheck className="w-4 h-4" />
                                {saving ? 'Menyimpan...' : 'Simpan Nilai'}
                            </Button>
                        </div>
                    </CardContent>
                </Card>

                {/* Table Input Nilai */}
                <Card className="bg-white border-[#e6e9f5] shadow-lg rounded-lg overflow-hidden">
                    <div className='overflow-x-auto'>
                        <Table className='table-fixed w-full'>
                            <TableHeader className="bg-gradient-to-r from-[#2d3a8c] to-[#4f5bd5]">
                                <TableRow className="hover:bg-transparent">
                                    <TableHead className='text-white font-bold border-r border-white/20 items-center gap-2 w-70'>
                                        Sudah Tercapai
                                    </TableHead>
                                    <TableHead className='text-white font-bold border-r border-white/20 items-center gap-2 whitespace-normal w-70'>
                                        Perlu ditingkatkan Guru
                                    </TableHead>
                                    <TableHead className='text-white font-bold border-r border-white/20 items-center gap-2 whitespace-normal w-70'>
                                        Perlu ditingkatkan Orang Tua
                                    </TableHead>
                                    <TableHead className='text-white font-bold gap-2 w-40 text-center'>
                                        Foto Kegiatan
                                    </TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {!selectedCapaian ? (
                                    <TableRow>
                                        <TableCell colSpan={4} className="text-center py-16">
                                            <div className="flex flex-col items-center space-y-4">
                                                <div className="w-16 h-16 bg-[#e6e9f5] rounded-full flex items-center justify-center">
                                                    <BookOpenCheck className="w-8 h-8 text-[#4f5bd5]" />
                                                </div>
                                                <div>
                                                    <div className="text-[#2d3a8c] font-semibold text-lg mb-1">
                                                        Pilih nama capaian pembelajaran terlebih dahulu
                                                    </div>
                                                    <div className="text-[#5a5a89] text-sm">
                                                        Untuk mulai input nilai sub capaian pembelajaran
                                                    </div>
                                                </div>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    (() => {
                                        const selectedCapaianData = getSelectedCapaian();
                                        if (!selectedCapaianData) return null;

                                        return (
                                            <TableRow>
                                                {/* Show kolom capaian sudah tercapai with checkboxes */}
                                                <TableCell className="border-r border-[#e6e9f5] align-top">
                                                    <div className="space-y-2 pr-2">
                                                        {selectedCapaianData.sub_capaian_pembelajaran.map((sub) => {
                                                            const key = `${student.id}-${sub.id}`;
                                                            const currentState = nilaiState.get(key);
                                                            const isTercapai = currentState === 'tercapai';
                                                            return (
                                                                <div
                                                                    key={sub.id}
                                                                    className={`flex items-start space-x-2 p-2 rounded-lg border w-full transition-colors ${
                                                                        isTercapai
                                                                            ? 'bg-green-100 border-green-200'
                                                                            : 'bg-[#f5f6fa] border-[#e6e9f5]'
                                                                    }`}
                                                                >
                                                                    <Checkbox
                                                                        checked={isCheckboxChecked(student.id, sub.id, 'tercapai')}
                                                                        onCheckedChange={(checked) =>
                                                                            handleCheckboxChange(student.id, sub.id, 'tercapai', checked as boolean)
                                                                        }
                                                                        className={`h-4 w-4 mt-0.5 flex-shrink-0 ${
                                                                            isTercapai
                                                                                ? 'border-green-600 bg-green-600 data-[state=checked]:bg-green-600'
                                                                                : 'border-[#4f5bd5] hover:border-[#4f5bd5]'
                                                                        }`}
                                                                    />
                                                                    <div className="flex-1 min-w-0 overflow-hidden">
                                                                        <span className="text-sm text-gray-700 font-medium block break-words whitespace-normal leading-relaxed transition-colors">
                                                                            {sub.nama_sub_capaian}
                                                                        </span>
                                                                    </div>
                                                                </div>
                                                            );
                                                        })}
                                                    </div>
                                                </TableCell>

                                            {/* Show kolom capaian yang perlu ditingkatkan guru with checkboxes */}
                                            <TableCell className="border-r border-[#e6e9f5] align-top">
                                                <div className="space-y-2 pr-2">
                                                    {selectedCapaianData.sub_capaian_pembelajaran.map((sub) => {
                                                        const key = `${student.id}-${sub.id}`;
                                                        const currentState = nilaiState.get(key);
                                                        const isPerluDitingkatkanGuru = currentState === 'perlu_ditingkatkan_guru';
                                                        return (
                                                            <div
                                                                key={sub.id}
                                                                className={`flex items-start space-x-2 p-2 rounded-lg border w-full transition-colors ${
                                                                    isPerluDitingkatkanGuru
                                                                        ? 'bg-orange-100 border-orange-200'
                                                                        : 'bg-[#f5f6fa] border-[#e6e9f5]'
                                                                }`}
                                                            >
                                                                <Checkbox
                                                                    checked={isCheckboxChecked(student.id, sub.id, 'perlu_ditingkatkan_guru')}
                                                                    onCheckedChange={(checked) =>
                                                                        handleCheckboxChange(student.id, sub.id, 'perlu_ditingkatkan_guru', checked as boolean)
                                                                    }
                                                                    className={`h-4 w-4 mt-0.5 flex-shrink-0 ${
                                                                        isPerluDitingkatkanGuru
                                                                            ? 'border-orange-600 bg-orange-600 data-[state=checked]:bg-orange-600'
                                                                            : 'border-[#4f5bd5] hover:border-[#4f5bd5]'
                                                                    }`}
                                                                />
                                                                <div className="flex-1 min-w-0 overflow-hidden">
                                                                    <span className="text-sm text-gray-700 font-medium block break-words whitespace-normal leading-relaxed transition-colors">
                                                                        {sub.nama_sub_capaian}
                                                                    </span>
                                                                </div>
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                            </TableCell>

                                            {/* Show kolom capaian yang perlu ditingkatkan orangtua with checkboxes */}
                                            <TableCell className="border-r border-[#e6e9f5] align-top">
                                                <div className="space-y-2 pr-2">
                                                    {selectedCapaianData.sub_capaian_pembelajaran.map((sub) => {
                                                        const key = `${student.id}-${sub.id}`;
                                                        const currentState = nilaiState.get(key);
                                                        const isPerluDitingkatkanOrangTua = currentState === 'perlu_ditingkatkan_orangtua';
                                                        return (
                                                            <div
                                                                key={sub.id}
                                                                className={`flex items-start space-x-2 p-2 rounded-lg border w-full transition-colors ${
                                                                    isPerluDitingkatkanOrangTua
                                                                        ? 'bg-purple-100 border-purple-200'
                                                                        : 'bg-[#f5f6fa] border-[#e6e9f5]'
                                                                }`}
                                                            >
                                                                <Checkbox
                                                                    checked={isCheckboxChecked(student.id, sub.id, 'perlu_ditingkatkan_orangtua')}
                                                                    onCheckedChange={(checked) =>
                                                                        handleCheckboxChange(student.id, sub.id, 'perlu_ditingkatkan_orangtua', checked as boolean)
                                                                    }
                                                                    className={`h-4 w-4 mt-0.5 flex-shrink-0 ${
                                                                        isPerluDitingkatkanOrangTua
                                                                            ? 'border-purple-600 bg-purple-600 data-[state=checked]:bg-purple-600'
                                                                            : 'border-[#4f5bd5] hover:border-[#4f5bd5]'
                                                                    }`}
                                                                />
                                                                <div className="flex-1 min-w-0 overflow-hidden">
                                                                    <span className="text-sm text-gray-700 font-medium block break-words whitespace-normal leading-relaxed transition-colors">
                                                                        {sub.nama_sub_capaian}
                                                                    </span>
                                                                </div>
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                            </TableCell>

                                            {/* Foto Kegiatan Column */}
                                            <TableCell className="align-top">
                                                <div className="space-y-2 p-2">
                                                    {/* Existing photos */}
                                                    {(() => {
                                                        const key = `${student.id}-${selectedCapaianData.id}`;
                                                        const photos = existingPhotos.get(key) || [];
                                                        return photos.map((photo, photoIndex) => (
                                                            <div key={photo.id} className="relative group justify-center flex">
                                                                <img
                                                                    src={photo.foto_url}
                                                                    alt={`Foto kegiatan ${photoIndex + 1}`}
                                                                    className="w-16 h-16 object-cover rounded-lg border border-[#e6e9f5]"
                                                                />
                                                                <button
                                                                    onClick={() => handleDeleteExistingPhoto(photo.id, student.id, selectedCapaianData.id)}
                                                                    className="absolute -top-1 right-6 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                                                                    title="Hapus foto"
                                                                >
                                                                    <X className="w-3 h-3" />
                                                                </button>
                                                            </div>
                                                        ));
                                                    })()}

                                                    {/* New photos to upload */}
                                                    {(() => {
                                                        const key = `${student.id}-${selectedCapaianData.id}`;
                                                        const newPhotos = photoState.get(key) || [];
                                                        return newPhotos.map((photo, photoIndex) => (
                                                            <div key={photoIndex} className="relative group flex justify-center">
                                                                <img
                                                                    src={URL.createObjectURL(photo)}
                                                                    alt={`Foto baru ${photoIndex + 1}`}
                                                                    className="w-16 h-16 object-cover rounded-lg border border-blue-300"
                                                                />
                                                                <button
                                                                    onClick={() => handleRemovePhoto(student.id, selectedCapaianData.id, photoIndex)}
                                                                    className="absolute -top-1 right-6 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                                                                    title="Hapus foto"
                                                                >
                                                                    <X className="w-3 h-3" />
                                                                </button>
                                                            </div>
                                                        ));
                                                    })()}

                                                    {/* Upload button */}
                                                    {(() => {
                                                        const key = `${student.id}-${selectedCapaianData.id}`;
                                                        const currentPhotos = (existingPhotos.get(key) || []).length;
                                                        const newPhotos = photoState.get(key) || [];
                                                        const canUploadMore = currentPhotos + newPhotos.length < 3;

                                                        return (
                                                            <div className="flex gap-2 justify-center">
                                                                {canUploadMore && (
                                                                    <div className="relative">
                                                                        <input
                                                                            type="file"
                                                                            multiple
                                                                            accept="image/jpeg,image/png,image/jpg"
                                                                            onChange={(e) => handlePhotoSelect(student.id, selectedCapaianData.id, e.target.files)}
                                                                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                                                            disabled={uploadingPhotos.has(key)}
                                                                        />
                                                                        <Button
                                                                            size="sm"
                                                                            variant="outline"
                                                                            className="bg-[#f5f6fa] border-[#e6e9f5] hover:bg-[#4f5bd5] hover:text-white transition-colors"
                                                                            disabled={uploadingPhotos.has(key)}
                                                                        >
                                                                            <Plus className="w-4 h-4" />
                                                                        </Button>
                                                                    </div>
                                                                )}

                                                                {newPhotos.length > 0 && (
                                                                    <Button
                                                                        size="sm"
                                                                        onClick={() => handleUploadPhotos(student.id, selectedCapaianData.id)}
                                                                        disabled={uploadingPhotos.has(key)}
                                                                        className="bg-[#2d3a8c] hover:bg-[#4f5bd5] text-white"
                                                                    >
                                                                        {uploadingPhotos.has(key) ? (
                                                                            <div className="w-4 h-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                                                                        ) : (
                                                                            <Upload className="w-4 h-4" />
                                                                        )}
                                                                    </Button>
                                                                )}
                                                            </div>
                                                        );
                                                    })()}

                                                    {/* Photo count */}
                                                    <div className="text-xs text-gray-500 flex justify-center">
                                                        {(() => {
                                                            const key = `${student.id}-${selectedCapaianData.id}`;
                                                            const currentPhotos = (existingPhotos.get(key) || []).length;
                                                            const newPhotos = photoState.get(key) || [];
                                                            return `${currentPhotos + newPhotos.length}/3 foto`;
                                                        })()}
                                                    </div>
                                                </div>
                                            </TableCell>
                                            </TableRow>
                                        );
                                    })()
                                )}
                            </TableBody>
                        </Table>
                    </div>
                </Card>

                {/* Card Catatan Siswa */}
                <Card className="bg-white border-[#e6e9f5] shadow-lg rounded-lg overflow-hidden mt-6">
                    <CardContent className="">
                        <div className="space-y-4">
                            <div>
                                <Label htmlFor="catatan" className="text-sm font-bold text-[#2d3a8c] mb-2 block">
                                    Catatan Perkembangan Siswa
                                </Label>
                                <textarea
                                    id="catatan"
                                    value={catatanState}
                                    onChange={(e) => setCatatanState(e.target.value)}
                                    placeholder="Masukkan catatan mengenai perkembangan siswa secara garis besar..."
                                    className="w-full min-h-[120px] p-3 border border-[#e6e9f5] rounded-lg focus:ring-2 focus:ring-[#4f5bd5] focus:border-[#4f5bd5] resize-none text-sm"
                                    maxLength={2000}
                                />
                                <div className="flex justify-between items-center mt-2">
                                    <p className="text-xs text-[#5a5a89]">
                                        {catatanState.length}/2000 karakter
                                    </p>
                                </div>
                            </div>

                            <div className="flex justify-end">
                                <Button
                                    onClick={handleSaveCatatan}
                                    disabled={savingCatatan}
                                    className="px-6 py-2 bg-[#2d3a8c] hover:bg-[#4f5bd5] text-white font-medium shadow-md hover:shadow-lg transition-all duration-300 flex items-center gap-2"
                                >
                                    {savingCatatan ? (
                                        <>
                                            <div className="w-4 h-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                                            Menyimpan...
                                        </>
                                    ) : (
                                        <>
                                            <Save className="w-4 h-4" />
                                            Simpan Catatan
                                        </>
                                    )}
                                </Button>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}