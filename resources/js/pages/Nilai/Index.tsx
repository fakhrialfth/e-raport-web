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
import { Calendar, GraduationCap, Users, FileCheck, AlertCircle, BookOpen, CheckCircle, UserCheck, Home, BookOpenCheck, Camera, Image, Upload, X, Plus } from 'lucide-react';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Input Nilai Siswa',
        href: '/nilai-siswa',
    },
];

interface Student {
    id: number;
    nama_siswa: string;
    class_room?: {
        id: number;
        nama_kelas: string;
        sub_kelas: string;
    };
}

interface SubCapaian {
    id: number;
    nama_sub_capaian: string;
    capaian_pembelajaran_id: number;
    capaianPembelajaran?: {
        id: number;
        nama_capaian: string;
    };
}

interface NilaiSiswa {
    id: number;
    student_id: number;
    sub_capaian_id: number;
    status_capaian: 'tercapai' | 'perlu_ditingkatkan_guru' | 'perlu_ditingkatkan_orangtua';
    student?: Student;
    subCapaian?: SubCapaian;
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

interface GroupedCapaian {
    id: number;
    nama_capaian: string;
    sub_capaians: SubCapaian[];
}

interface FotoKegiatan {
    id: number;
    siswa_id: number;
    nama_capaian_id: number;
    path: string;
    foto_url?: string;
}

interface PageProps {
    flash: {
        message?: string;
        error?: string;
        warning?: string;
    },
    students: Student[];
    sub_capaians: SubCapaian[];
    grouped_capaians: GroupedCapaian[];
    nilai_siswa: NilaiSiswa[];
    foto_kegiatan: FotoKegiatan[];
    kelas_id?: number;
    semester_id?: number;
    semesters: Semester[];
    kelas: Kelas[];
    }

export default function Index({ students, sub_capaians, grouped_capaians, nilai_siswa, foto_kegiatan, kelas_id, semester_id, semesters, kelas }: PageProps) {
    const { flash } = usePage().props as any;
    const [selectedSemester, setSelectedSemester] = useState<string>(semester_id ? String(semester_id) : '');
    const [selectedKelas, setSelectedKelas] = useState<string>(kelas_id ? String(kelas_id) : '');
    const [saving, setSaving] = useState(false);
    const [nilaiState, setNilaiState] = useState<Map<string, 'tercapai' | 'perlu_ditingkatkan_guru' | 'perlu_ditingkatkan_orangtua'>>(new Map());
    const [photoState, setPhotoState] = useState<Map<string, File[]>>(new Map());
    const [existingPhotos, setExistingPhotos] = useState<Map<string, FotoKegiatan[]>>(new Map());
    const [uploadingPhotos, setUploadingPhotos] = useState<Set<string>>(new Set());

    // Initialize nilai state from existing data
    useEffect(() => {
        const map = new Map<string, 'tercapai' | 'perlu_ditingkatkan_guru' | 'perlu_ditingkatkan_orangtua'>();
        nilai_siswa.forEach(nilai => {
            const key = `${nilai.student_id}-${nilai.sub_capaian_id}`;
            map.set(key, nilai.status_capaian);
        });
        setNilaiState(map);
    }, [nilai_siswa]);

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

    const handleSemesterChange = (value: string) => {
        setSelectedSemester(value);
        if (value) {
            router.get('/nilai-siswa', {
                semester_id: value,
                kelas_id: selectedKelas || null
            });
        }
    };

    const handleKelasChange = (value: string) => {
        setSelectedKelas(value);
        if (selectedSemester && value) {
            router.get('/nilai-siswa', {
                semester_id: selectedSemester,
                kelas_id: value
            });
        }
    };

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
            const response = await fetch(`/foto-kegiatan-siswa/${photoId}`, {
                method: 'DELETE',
                headers: {
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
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

            const response = await fetch('/foto-kegiatan-siswa/upload', {
                method: 'POST',
                headers: {
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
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
        if (!selectedSemester || !selectedKelas) {
            toast.error('Pilih semester dan kelas terlebih dahulu');
            return;
        }

        setSaving(true);

        try {
            // Coba dapatkan CSRF token dari meta tag
            let csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');
            console.log('CSRF Token from meta tag:', csrfToken ? csrfToken.substring(0, 10) + '...' : 'Not found');

            // Jika tidak ada, coba dari window.Laravel
            if (!csrfToken && (window as any).Laravel?.csrfToken) {
                csrfToken = (window as any).Laravel.csrfToken;
                console.log('CSRF Token from window.Laravel:', csrfToken ? csrfToken.substring(0, 10) + '...' : 'Not found');
            }

            // Jika masih tidak ada, coba dari cookie
            if (!csrfToken) {
                const cookies = document.cookie.split(';');
                for (const cookie of cookies) {
                    const [name, value] = cookie.trim().split('=');
                    if (name === 'XSRF-TOKEN') {
                        csrfToken = decodeURIComponent(value);
                        break;
                    }
                }
                console.log('CSRF Token from cookie:', csrfToken ? csrfToken.substring(0, 10) + '...' : 'Not found');
            }

            if (!csrfToken) {
                console.error('All CSRF token sources failed. Available cookies:', document.cookie);
                console.error('Meta tags:', document.querySelectorAll('meta'));
                throw new Error('CSRF token not found. Please refresh the page.');
            }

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

            console.log('Data to be sent:', {
                semester_id: selectedSemester,
                kelas_id: selectedKelas,
                nilai: nilaiData
            });

            const response = await fetch('/nilai-siswa/bulk-store', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': csrfToken,
                    'Accept': 'application/json',
                },
                body: JSON.stringify({
                    semester_id: selectedSemester,
                    kelas_id: selectedKelas,
                    nilai: nilaiData
                })
            });

            console.log('Response status:', response.status);
            console.log('Response headers:', Object.fromEntries(response.headers.entries()));

            let result;
            if (!response.ok) {
                // Handle error responses
                const contentType = response.headers.get('content-type');
                if (contentType && contentType.includes('application/json')) {
                    result = await response.json();
                    const errorMessage = result.message || result.error || `HTTP ${response.status}: ${response.statusText}`;
                    toast.error(errorMessage);
                    console.error('Error response:', result);
                } else {
                    const errorText = await response.text();
                    console.error('Error response text:', errorText);
                    toast.error(`HTTP ${response.status}: ${response.statusText}`);
                }
            } else {
                // Handle success responses
                try {
                    result = await response.json();
                    console.log('API Response:', result);
                    toast.success(result.message);
                    router.reload({ only: ['nilai_siswa'] });
                } catch (e) {
                    console.error('Failed to parse JSON response:', e);
                    const errorText = await response.text();
                    console.error('Raw response text:', errorText);
                    toast.error('Server returned invalid JSON response');
                }
            }
        } catch (error) {
            console.error('Error in handleSaveNilai:', error);
            const errorMessage = error instanceof Error ? error.message : 'Terjadi kesalahan saat menyimpan nilai';
            toast.error(errorMessage);
        } finally {
            setSaving(false);
        }
    };

  
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Input Nilai" />
            <div className='p-6 bg-[#f5f6fa] min-h-screen'>
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-[#2d3a8c] mb-2">Input Nilai Siswa</h1>
                    <p className="text-[#5a5a89]">Rekapitulasi nilai capaian pembelajaran siswa per semester</p>
                </div>

                {/* Filters and Actions */}
                <Card className="bg-white border-[#e6e9f5] shadow-lg rounded-lg p-6 mb-6">
                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
                        {/* Filters */}
                        <div className="flex flex-col sm:flex-row gap-4">
                            <div className="flex items-center space-x-3 w-60">
                                <Label htmlFor="semester-select" className="text-base font-semibold text-[#2d3a8c] whitespace-nowrap flex items-center gap-2">
                                    Semester
                                </Label>
                                <Select
                                    value={selectedSemester || undefined}
                                    onValueChange={handleSemesterChange}
                                >
                                    <SelectTrigger className="w-[200px] h-11 border-[#e6e9f5] focus:border-[#4f5bd5] focus:ring-[#4f5bd5]">
                                        <SelectValue placeholder="Pilih Semester" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectGroup>
                                            <SelectLabel>Pilih Semester</SelectLabel>
                                            {semesters.map((semester) => (
                                                <SelectItem key={semester.id} value={String(semester.id)}>
                                                    {semester.nama_semester}
                                                </SelectItem>
                                            ))}
                                        </SelectGroup>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="flex items-center space-x-3 w-60">
                                <Label htmlFor="kelas-select" className="text-base font-semibold text-[#2d3a8c] whitespace-nowrap flex items-center gap-2">
                                    Kelas
                                </Label>
                                <Select
                                    value={selectedKelas || undefined}
                                    onValueChange={handleKelasChange}
                                >
                                    <SelectTrigger className="w-[200px] h-11 border-[#e6e9f5] focus:border-[#4f5bd5] focus:ring-[#4f5bd5]">
                                        <SelectValue placeholder="Pilih Kelas" />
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
                        </div>

                        {/* Actions */}
                        <div className="flex flex-col sm:flex-row gap-3">
                            {selectedSemester && selectedKelas && students.length > 0 && (
                                <Button
                                    onClick={handleSaveNilai}
                                    disabled={saving}
                                    className="px-8 py-3 bg-[#2d3a8c] hover:bg-[#4f5bd5] text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-300 flex items-center gap-2"
                                >
                                    <FileCheck className="w-4 h-4" />
                                    {saving ? 'Menyimpan...' : 'Simpan Nilai'}
                                </Button>
                            )}
                        </div>
                    </div>
                </Card>

                {/* Table */}
                <Card className="bg-white border-[#e6e9f5] shadow-lg rounded-lg overflow-hidden">
                        <div className='overflow-x-auto'>
                            <Table className='table-fixed w-full'>
                                <TableHeader className="bg-gradient-to-r from-[#2d3a8c] to-[#4f5bd5]">
                                    <TableRow className="hover:bg-transparent">
                                        <TableHead className='text-white font-bold border-r border-white/20 w-16 text-center'>No</TableHead>
                                        <TableHead className='text-white font-bold border-r border-white/20 w-48'>Nama Siswa</TableHead>
                                        <TableHead className='text-white font-bold border-r border-white/20 w-40'>Nama Capaian</TableHead>
                                        <TableHead className='text-white font-bold border-r border-white/20 items-center gap-2'>
                                            Sudah Tercapai
                                        </TableHead>
                                        <TableHead className='text-white font-bold border-r border-white/20 items-center gap-2'>
                                            Perlu ditingkatkan Guru
                                        </TableHead>
                                        <TableHead className='text-white font-bold border-r border-white/20 items-center gap-2'>
                                            Perlu ditingkatkan Orang Tua
                                        </TableHead>
                                        <TableHead className='text-white font-bold flex items-center gap-2'>
                                            Foto Kegiatan
                                        </TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {students.map((student, index) => {
                                        const studentNilai = nilai_siswa.filter(n => n.student_id === student.id);

                                        // Create rows for each student and each capaian
                                        return grouped_capaians.map((capaian, capaianIndex) => (
                                            <TableRow
                                                key={`${student.id}-${capaian.id}`}
                                                className={ (index + 1) % 2 === 0
                                                    ? `bg-gray-50 transition-colors`
                                                    : `bg-white transition-colors`
                                                }
                                            >
                                                {/* Show student number only on first row */}
                                                {capaianIndex === 0 && (
                                                    <TableCell
                                                        className="border-r border-[#e6e9f5] font-medium text-[#2d3a8c] text-center w-16"
                                                        rowSpan={grouped_capaians.length}
                                                    >
                                                        {index + 1}
                                                    </TableCell>
                                                )}

                                                {/* Show student name only on first row */}
                                                {capaianIndex === 0 && (
                                                    <TableCell
                                                        className="border-r border-[#e6e9f5] w-48"
                                                        rowSpan={grouped_capaians.length}
                                                    >
                                                        <div className="font-semibold text-[#2d3a8c] break-words text-sm leading-relaxed whitespace-normal">
                                                            {student.nama_siswa}
                                                        </div>
                                                    </TableCell>
                                                )}

                                                {/* Show capaian name */}
                                                <TableCell className="border-r border-[#e6e9f5] w-40 align-top">
                                                    <div className="font-semibold text-[#2d3a8c] p-2 rounded text-sm break-words leading-relaxed whitespace-normal">
                                                        {capaian.nama_capaian}
                                                    </div>
                                                </TableCell>

                                                {/* Show kolom capaian sudah tercapai with checkboxes */}
                                                <TableCell className="border-r border-[#e6e9f5] align-top">
                                                    <div className="space-y-2 max-h-64 overflow-y-auto pr-2">
                                                        {capaian.sub_capaians.map((sub) => {
                                                            const currentStatus = studentNilai.find(n => n.sub_capaian_id === sub.id)?.status_capaian;
                                                            return (
                                                                <div
                                                                    key={sub.id}
                                                                    className={`flex items-start space-x-2 p-2 rounded-lg border w-full transition-colors ${
                                                                        currentStatus === 'tercapai'
                                                                            ? 'bg-green-100 border-green-200 hover:bg-green-100'
                                                                            : 'bg-[#f5f6fa] border-[#e6e9f5]'
                                                                    }`}
                                                                >
                                                                    <Checkbox
                                                                        checked={isCheckboxChecked(student.id, sub.id, 'tercapai')}
                                                                        onCheckedChange={(checked) =>
                                                                            handleCheckboxChange(student.id, sub.id, 'tercapai', checked as boolean)
                                                                        }
                                                                        className={`h-4 w-4 mt-0.5 flex-shrink-0 ${
                                                                            isCheckboxChecked(student.id, sub.id, 'tercapai') ? 'border-green-600' : 'border-[#4f5bd5]'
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
                                                    <div className="space-y-2 max-h-64 overflow-y-auto pr-2">
                                                        {capaian.sub_capaians.map((sub) => {
                                                            const currentStatus = studentNilai.find(n => n.sub_capaian_id === sub.id)?.status_capaian;
                                                            return (
                                                                <div
                                                                    key={sub.id}
                                                                    className={`flex items-start space-x-2 p-2 rounded-lg border w-full transition-colors ${
                                                                        currentStatus === 'perlu_ditingkatkan_guru'
                                                                            ? 'bg-orange-100 border-orange-200 hover:bg-orange-100'
                                                                            : 'bg-[#f5f6fa] border-[#e6e9f5]'
                                                                    }`}
                                                                >
                                                                    <Checkbox
                                                                        checked={isCheckboxChecked(student.id, sub.id, 'perlu_ditingkatkan_guru')}
                                                                        onCheckedChange={(checked) =>
                                                                            handleCheckboxChange(student.id, sub.id, 'perlu_ditingkatkan_guru', checked as boolean)
                                                                        }
                                                                        className={`h-4 w-4 mt-0.5 flex-shrink-0 ${
                                                                            isCheckboxChecked(student.id, sub.id, 'perlu_ditingkatkan_guru') ? 'border-orange-600' : 'border-[#4f5bd5]'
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
                                                <TableCell className="align-top">
                                                    <div className="space-y-2 max-h-64 overflow-y-auto pr-2">
                                                        {capaian.sub_capaians.map((sub) => {
                                                            const currentStatus = studentNilai.find(n => n.sub_capaian_id === sub.id)?.status_capaian;
                                                            return (
                                                                <div
                                                                    key={sub.id}
                                                                    className={`flex items-start space-x-2 p-2 rounded-lg border w-full transition-colors ${
                                                                        currentStatus === 'perlu_ditingkatkan_orangtua'
                                                                            ? 'bg-purple-100 border-purple-200 hover:bg-purple-100'
                                                                            : 'bg-[#f5f6fa] border-[#e6e9f5]'
                                                                    }`}
                                                                >
                                                                    <Checkbox
                                                                        checked={isCheckboxChecked(student.id, sub.id, 'perlu_ditingkatkan_orangtua')}
                                                                        onCheckedChange={(checked) =>
                                                                            handleCheckboxChange(student.id, sub.id, 'perlu_ditingkatkan_orangtua', checked as boolean)
                                                                        }
                                                                        className={`h-4 w-4 mt-0.5 flex-shrink-0 ${
                                                                            isCheckboxChecked(student.id, sub.id, 'perlu_ditingkatkan_orangtua') ? 'border-purple-600' : 'border-[#4f5bd5]'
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
                                                        <div className="flex items-center gap-2 mb-2">
                                                            <Camera className="w-4 h-4 text-[#4f5bd5]" />
                                                            <span className="text-sm font-semibold text-[#2d3a8c]">Foto Kegiatan</span>
                                                        </div>

                                                        {/* Existing photos */}
                                                        {(() => {
                                                            const key = `${student.id}-${capaian.id}`;
                                                            const photos = existingPhotos.get(key) || [];
                                                            return photos.map((photo, photoIndex) => (
                                                                <div key={photo.id} className="relative group">
                                                                    <img
                                                                        src={photo.foto_url}
                                                                        alt={`Foto kegiatan ${photoIndex + 1}`}
                                                                        className="w-16 h-16 object-cover rounded-lg border border-[#e6e9f5]"
                                                                    />
                                                                    <button
                                                                        onClick={() => handleDeleteExistingPhoto(photo.id, student.id, capaian.id)}
                                                                        className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                                                                        title="Hapus foto"
                                                                    >
                                                                        <X className="w-3 h-3" />
                                                                    </button>
                                                                </div>
                                                            ));
                                                        })()}

                                                        {/* New photos to upload */}
                                                        {(() => {
                                                            const key = `${student.id}-${capaian.id}`;
                                                            const newPhotos = photoState.get(key) || [];
                                                            return newPhotos.map((photo, photoIndex) => (
                                                                <div key={photoIndex} className="relative group">
                                                                    <img
                                                                        src={URL.createObjectURL(photo)}
                                                                        alt={`Foto baru ${photoIndex + 1}`}
                                                                        className="w-16 h-16 object-cover rounded-lg border border-blue-300"
                                                                    />
                                                                    <button
                                                                        onClick={() => handleRemovePhoto(student.id, capaian.id, photoIndex)}
                                                                        className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                                                                        title="Hapus foto"
                                                                    >
                                                                        <X className="w-3 h-3" />
                                                                    </button>
                                                                </div>
                                                            ));
                                                        })()}

                                                        {/* Upload button */}
                                                        {(() => {
                                                            const key = `${student.id}-${capaian.id}`;
                                                            const currentPhotos = (existingPhotos.get(key) || []).length;
                                                            const newPhotos = photoState.get(key) || [];
                                                            const canUploadMore = currentPhotos + newPhotos.length < 3;

                                                            return (
                                                                <div className="flex gap-2">
                                                                    {canUploadMore && (
                                                                        <div className="relative">
                                                                            <input
                                                                                type="file"
                                                                                multiple
                                                                                accept="image/jpeg,image/png,image/jpg"
                                                                                onChange={(e) => handlePhotoSelect(student.id, capaian.id, e.target.files)}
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
                                                                            onClick={() => handleUploadPhotos(student.id, capaian.id)}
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
                                                        <div className="text-xs text-gray-500">
                                                            {(() => {
                                                                const key = `${student.id}-${capaian.id}`;
                                                                const currentPhotos = (existingPhotos.get(key) || []).length;
                                                                const newPhotos = photoState.get(key) || [];
                                                                return `${currentPhotos + newPhotos.length}/3 foto`;
                                                            })()}
                                                        </div>
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                            
                                        ));
                                    })}

                                    {!selectedSemester || !selectedKelas ? (
                                                <TableRow>
                                                    <TableCell colSpan={7} className="text-center py-16">
                                                        <div className="flex flex-col items-center space-y-4">
                                                            <div className="w-16 h-16 bg-[#e6e9f5] rounded-full flex items-center justify-center">
                                                                <BookOpenCheck className="w-8 h-8 text-[#4f5bd5]" />
                                                            </div>
                                                            <div>
                                                                <div className="text-[#2d3a8c] font-semibold text-lg mb-1">
                                                                    Pilih semester dan kelas terlebih dahulu
                                                                </div>
                                                                <div className="text-[#5a5a89] text-sm">
                                                                    Untuk mulai input nilai siswa
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </TableCell>
                                                </TableRow>
                                            ) : students.length === 0 ? (
                                                <TableRow>
                                                    <TableCell colSpan={7} className="text-center py-16">
                                                        <div className="flex flex-col items-center space-y-4">
                                                            <div className="w-16 h-16 bg-[#e6e9f5] rounded-full flex items-center justify-center">
                                                                <BookOpenCheck className="w-8 h-8 text-[#4f5bd5]" />
                                                            </div>
                                                            <div>
                                                                <div className="text-[#2d3a8c] font-semibold text-lg mb-1">
                                                                    Tidak ada siswa di kelas ini
                                                                </div>
                                                                <div className="text-[#5a5a89] text-sm">
                                                                    Tambahkan siswa terlebih dahulu untuk mulai input nilai
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </TableCell>
                                                </TableRow>
                                            ) : sub_capaians.length === 0 ? (
                                                 <TableRow>
                                                    <TableCell colSpan={7} className="text-center py-16">
                                                        <div className="flex flex-col items-center space-y-4">
                                                            <div className="w-16 h-16 bg-[#e6e9f5] rounded-full flex items-center justify-center">
                                                                <BookOpenCheck className="w-8 h-8 text-[#4f5bd5]" />
                                                            </div>
                                                            <div>
                                                                <div className="text-[#2d3a8c] font-semibold text-lg mb-1">
                                                                    Tidak ada capaian pembelajaran untuk kelas dan semester ini
                                                                </div>
                                                                <div className="text-[#5a5a89] text-sm">
                                                                    Tambahkan capaian pembelajaran terlebih dahulu
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </TableCell>
                                                </TableRow>
                                            ) : null}
                                </TableBody>
                            </Table>
                        </div>
                </Card>
        </div>
        </AppLayout>
    );
}
