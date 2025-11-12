import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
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
import { Calendar } from 'lucide-react';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Data Kehadiran',
        href: '/attendance',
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

interface Student {
    id: number;
    nama_siswa: string;
    nis: string;
    jenis_kelamin: string;
}

interface Kehadiran {
    id: number;
    student_id: number;
    kelas_id: number;
    semester_id: number;
    sakit: number;
    izin: number;
    tanpa_keterangan: number;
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

interface PageProps {
    flash: {
        message?: string;
        error?: string;
        warning?: string;
    },
    students: Student[];
    kehadirans: { [key: number]: Kehadiran };
    kelas_id?: number;
    semester_id?: number;
    semesters: Semester[];
    kelas: Kelas[];
}

export default function AttendanceIndex({ students, kehadirans, kelas_id, semester_id, semesters, kelas }: PageProps) {
    const { flash } = usePage().props as any;
    const [selectedSemester, setSelectedSemester] = useState<string>(semester_id ? String(semester_id) : '');
    const [selectedKelas, setSelectedKelas] = useState<string>(kelas_id ? String(kelas_id) : '');
    const [saving, setSaving] = useState(false);
    const [kehadiranState, setKehadiranState] = useState<Map<string, { sakit: number; izin: number; tanpa_keterangan: number }>>(new Map());

    // Initialize kehadiran state from existing data
    useEffect(() => {
        const map = new Map<string, { sakit: number; izin: number; tanpa_keterangan: number }>();
        Object.values(kehadirans).forEach(kehadiran => {
            const key = `${kehadiran.student_id}`;
            map.set(key, {
                sakit: kehadiran.sakit,
                izin: kehadiran.izin,
                tanpa_keterangan: kehadiran.tanpa_keterangan
            });
        });
        setKehadiranState(map);
    }, [kehadirans]);

    // Show flash messages
    useEffect(() => {
        if (flash.message) {
            toast.success(flash.message);
        }
        if (flash.error) {
            toast.error(flash.error);
        }
        if (flash.warning) {
            toast.warning(flash.warning);
        }
    }, [flash]);

    const handleSemesterChange = (value: string) => {
        setSelectedSemester(value);
        const url = new URL(window.location.href);
        if (value) {
            url.searchParams.set('semester_id', value);
        } else {
            url.searchParams.delete('semester_id');
        }
        url.searchParams.delete('kelas_id'); // Reset kelas when semester changes
        router.get(url.toString(), {}, { preserveState: false });
    };

    const handleKelasChange = (value: string) => {
        setSelectedKelas(value);
        const url = new URL(window.location.href);
        if (value) {
            url.searchParams.set('kelas_id', value);
        } else {
            url.searchParams.delete('kelas_id');
        }
        if (selectedSemester) {
            url.searchParams.set('semester_id', selectedSemester);
        }
        router.get(url.toString(), {}, { preserveState: false });
    };

    const handleIncrement = (studentId: number, field: 'sakit' | 'izin' | 'tanpa_keterangan') => {
        const key = `${studentId}`;
        const current = kehadiranState.get(key) || { sakit: 0, izin: 0, tanpa_keterangan: 0 };
        setKehadiranState(prev => new Map(prev).set(key, {
            ...current,
            [field]: current[field] + 1
        }));
    };

    const handleDecrement = (studentId: number, field: 'sakit' | 'izin' | 'tanpa_keterangan') => {
        const key = `${studentId}`;
        const current = kehadiranState.get(key) || { sakit: 0, izin: 0, tanpa_keterangan: 0 };
        if (current[field] > 0) {
            setKehadiranState(prev => new Map(prev).set(key, {
                ...current,
                [field]: current[field] - 1
            }));
        }
    };

    const handleInputChange = (studentId: number, field: 'sakit' | 'izin' | 'tanpa_keterangan', value: string) => {
        const key = `${studentId}`;
        const current = kehadiranState.get(key) || { sakit: 0, izin: 0, tanpa_keterangan: 0 };
        const numValue = parseInt(value) || 0;
        if (numValue >= 0) {
            setKehadiranState(prev => new Map(prev).set(key, {
                ...current,
                [field]: numValue
            }));
        }
    };

    const handleSaveAll = async () => {
        if (!selectedSemester || !selectedKelas) {
            toast.error('Pilih semester dan kelas terlebih dahulu');
            return;
        }

        setSaving(true);
        try {
            const data = students.map(student => {
                const key = `${student.id}`;
                const kehadiran = kehadiranState.get(key) || { sakit: 0, izin: 0, tanpa_keterangan: 0 };
                return {
                    student_id: student.id,
                    kelas_id: parseInt(selectedKelas),
                    semester_id: parseInt(selectedSemester),
                    ...kehadiran
                };
            });

            const csrfToken = await getCSRFToken();
            const response = await fetch('/attendance/bulk-store', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': csrfToken,
                    'Accept': 'application/json'
                },
                body: JSON.stringify({ data })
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

                const errorText = await response.text();
                console.error('Response not OK:', response.status, errorText);
                toast.error(`Server error: ${response.status}`);
                return;
            }

            const result = await response.json();

            if (result.success) {
                toast.success(result.message);
            } else {
                toast.error(result.message || 'Terjadi kesalahan saat menyimpan data');
            }
        } catch (error) {
            console.error('Error saving attendance:', error);
            toast.error('Terjadi kesalahan saat menyimpan data kehadiran');
        } finally {
            setSaving(false);
        }
    };

    const handleSaveIndividual = async (studentId: number) => {
        if (!selectedSemester || !selectedKelas) {
            toast.error('Pilih semester dan kelas terlebih dahulu');
            return;
        }

        const key = `${studentId}`;
        const kehadiran = kehadiranState.get(key) || { sakit: 0, izin: 0, tanpa_keterangan: 0 };

        try {
            const response = await fetch('/attendance/store', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
                    'Accept': 'application/json'
                },
                body: JSON.stringify({
                    student_id: studentId,
                    kelas_id: parseInt(selectedKelas),
                    semester_id: parseInt(selectedSemester),
                    ...kehadiran
                })
            });

            if (!response.ok) {
                const errorText = await response.text();
                console.error('Response not OK:', response.status, errorText);
                toast.error(`Server error: ${response.status}`);
                return;
            }

            const result = await response.json();

            if (result.success) {
                toast.success(result.message);
            } else {
                toast.error(result.message || 'Terjadi kesalahan saat menyimpan data');
            }
        } catch (error) {
            console.error('Error saving attendance:', error);
            toast.error('Terjadi kesalahan saat menyimpan data kehadiran');
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Data Kehadiran" />
            <div className='p-6 bg-[#f5f6fa] min-h-screen'>
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-[#2d3a8c] mb-2">Data Kehadiran</h1>
                    <p className="text-[#5a5a89]">Input data kehadiran siswa per kelas dan semester</p>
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
                                    onClick={handleSaveAll}
                                    disabled={saving}
                                    className="px-8 py-3 bg-[#2d3a8c] hover:bg-[#4f5bd5] text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-300 flex items-center gap-2"
                                >
                                    {saving ? 'Menyimpan...' : 'Simpan Semua Data'}
                                </Button>
                            )}
                        </div>
                    </div>
                </Card>

                {/* Attendance Table */}
                    <Card className="bg-white border-[#e6e9f5] shadow-lg rounded-lg overflow-hidden">
                        <CardContent className="p-0">
                            <div className='overflow-x-auto'>
                                <Table className='table-fixed w-full'>
                                    <TableHeader className="bg-gradient-to-r from-[#2d3a8c] to-[#4f5bd5]">
                                        <TableRow className="hover:bg-transparent">
                                            <TableHead className='text-white font-bold border-r border-white/20 w-16 text-center'>No</TableHead>
                                            <TableHead className='text-white font-bold border-r border-white/20 w-64'>Nama Siswa</TableHead>
                                            <TableHead className='text-white font-bold border-r border-white/20 w-32 text-center'>
                                                Sakit
                                            </TableHead>
                                            <TableHead className='text-white font-bold border-r border-white/20 w-32 text-center'>
                                                Izin
                                            </TableHead>
                                            <TableHead className='text-white font-bold border-r border-white/20 w-40 text-center'>
                                                Tanpa Keterangan
                                            </TableHead>
                                            {/* <TableHead className='text-white font-bold text-center w-32'>Aksi</TableHead> */}
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {students.map((student, index) => {
                                            const key = `${student.id}`;
                                            const kehadiran = kehadiranState.get(key) || { sakit: 0, izin: 0, tanpa_keterangan: 0 };

                                            return (
                                                <TableRow
                                                    key={student.id}
                                                    className={index % 2 === 0 ? "bg-white hover:bg-[#f0f1f3]" : "bg-[#f8f9fa] hover:bg-[#f0f1f3]"}
                                                >
                                                    <TableCell className="border-r border-[#e6e9f5] font-medium text-[#2d3a8c] text-center w-16">
                                                        {index + 1}
                                                    </TableCell>
                                                    <TableCell className="border-r border-[#e6e9f5] w-64">
                                                        <div className="font-semibold text-[#2d3a8c] break-words text-sm leading-relaxed whitespace-normal">
                                                            {student.nama_siswa}
                                                        </div>
                                                    </TableCell>

                                                    {/* Sakit Column */}
                                                    <TableCell className="border-r border-[#e6e9f5] text-center w-32">
                                                        <div className="flex items-center justify-center gap-1">
                                                            <Input
                                                                type="number"
                                                                min="0"
                                                                value={kehadiran.sakit}
                                                                onChange={(e) => handleInputChange(student.id, 'sakit', e.target.value)}
                                                                className="w-20 text-center border-[#e6e9f5] focus:border-[#4f5bd5] focus:ring-[#4f5bd5]"
                                                            />
                                                        </div>
                                                    </TableCell>

                                                    {/* Izin Column */}
                                                    <TableCell className="border-r border-[#e6e9f5] text-center w-32">
                                                        <div className="flex items-center justify-center gap-1">
                                                            <Input
                                                                type="number"
                                                                min="0"
                                                                value={kehadiran.izin}
                                                                onChange={(e) => handleInputChange(student.id, 'izin', e.target.value)}
                                                                className="w-20 text-center border-[#e6e9f5] focus:border-[#4f5bd5] focus:ring-[#4f5bd5]"
                                                            />
                                                        </div>
                                                    </TableCell>

                                                    {/* Tanpa Keterangan Column */}
                                                    <TableCell className="border-r border-[#e6e9f5] text-center w-40">
                                                        <div className="flex items-center justify-center gap-1">
                                                            <Input
                                                                type="number"
                                                                min="0"
                                                                value={kehadiran.tanpa_keterangan}
                                                                onChange={(e) => handleInputChange(student.id, 'tanpa_keterangan', e.target.value)}
                                                                className="w-20 text-center border-[#e6e9f5] focus:border-[#4f5bd5] focus:ring-[#4f5bd5]"
                                                            />
                                                        </div>
                                                    </TableCell>

                                                    {/* Action Column */}
                                                    {/* <TableCell className="text-center w-32">
                                                        <Button
                                                            onClick={() => handleSaveIndividual(student.id)}
                                                            size="sm"
                                                            className="bg-[#2d3a8c] hover:bg-[#4f5bd5] text-white font-medium items-center gap-2 shadow-md hover:shadow-lg transition-all duration-300"
                                                        >
                                                            Simpan
                                                        </Button>
                                                    </TableCell> */}
                                                </TableRow>
                                            );
                                        })}
                                        {/* Empty States */}
                                            {!selectedSemester || !selectedKelas ? (
                                                <TableRow>
                                                    <TableCell colSpan={5} className="text-center py-16">
                                                        <div className="flex flex-col items-center space-y-4">
                                                            <div className="w-16 h-16 bg-[#e6e9f5] rounded-full flex items-center justify-center">
                                                                <Calendar className="w-8 h-8 text-[#4f5bd5]" />
                                                            </div>
                                                            <div>
                                                                <div className="text-[#2d3a8c] font-semibold text-lg mb-1">
                                                                    Pilih semester dan kelas terlebih dahulu
                                                                </div>
                                                                <div className="text-[#5a5a89] text-sm">
                                                                    Untuk mulai input data kehadiran siswa
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </TableCell>
                                                </TableRow>
                                            ) : students.length === 0 ? (
                                                <TableRow>
                                                    <TableCell colSpan={5} className="text-center py-16">
                                                        <div className="flex flex-col items-center space-y-4">
                                                            <div className="w-16 h-16 bg-[#e6e9f5] rounded-full flex items-center justify-center">
                                                                <Calendar className="w-8 h-8 text-[#4f5bd5]" />
                                                            </div>
                                                            <div>
                                                                <div className="text-[#2d3a8c] font-semibold text-lg mb-1">
                                                                     Tidak ada siswa di kelas ini
                                                                </div>
                                                                <div className="text-[#5a5a89] text-sm">
                                                                    Tambahkan siswa terlebih dahulu untuk mulai input kehadiran
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </TableCell>
                                                </TableRow>
                                            ) : null}
                                    </TableBody>
                                </Table>
                            </div>
                        </CardContent>
                    </Card>
            </div>
        </AppLayout>
    );
}