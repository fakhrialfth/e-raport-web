import React, { useState } from 'react';
import { Head, router, usePage } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import { MessageSquare, Save, Users, GraduationCap, Calendar, AlertCircle, FileText } from 'lucide-react';
import { csrfTokenManager } from '@/utils/csrf-token-manager';

interface Student {
    id: number;
    nama_siswa: string;
    nis: string;
    jenis_kelamin: string;
}

interface Semester {
    id: number;
    nama_semester: string;
    tahun_ajaran?: string;
}

interface ClassRoom {
    id: number;
    nama_kelas: string;
    sub_kelas: string;
}

interface CatatanSiswa {
    student_id: number;
    catatan: string;
}

interface PageProps {
    students: Student[];
    catatanSiswa: Record<number, CatatanSiswa>;
    semesters: Semester[];
    kelas: ClassRoom[];
    semester_id?: number;
    kelas_id?: number;
    [key: string]: any; // Add index signature for Inertia.js PageProps constraint
}


export default function CatatanIndex() {
    const { students, catatanSiswa, semesters, kelas, semester_id, kelas_id } = usePage<PageProps>().props;
    const [selectedSemester, setSelectedSemester] = useState<number | null>(semester_id || null);
    const [selectedKelas, setSelectedKelas] = useState<number | null>(kelas_id || null);
    const [catatanData, setCatatanData] = useState<Record<number, string>>({});
    const [loading, setLoading] = useState(false);

    // Debug logging
    console.log('Received catatanSiswa:', catatanSiswa);
    console.log('Received students:', students);

    // Initialize catatan data from props
    React.useEffect(() => {
        console.log('Processing catatanSiswa in useEffect:', catatanSiswa);
        const initialData: Record<number, string> = {};
        Object.entries(catatanSiswa).forEach(([studentId, data]) => {
            console.log(`Setting catatan for student ${studentId}:`, data.catatan);
            initialData[parseInt(studentId)] = data.catatan || '';
        });
        console.log('Initial catatan data:', initialData);
        setCatatanData(initialData);
    }, [catatanSiswa]);

    const handleSemesterChange = (value: string) => {
        const semesterId = value ? parseInt(value) : null;
        setSelectedSemester(semesterId);

        const url = new URL(window.location.href);
        if (semesterId) {
            url.searchParams.set('semester_id', semesterId.toString());
        } else {
            url.searchParams.delete('semester_id');
        }
        url.searchParams.delete('kelas_id'); // Reset kelas when semester changes

        router.get(url.toString(), {}, { preserveState: false });
    };

    const handleKelasChange = (value: string) => {
        const kelasId = value ? parseInt(value) : null;
        setSelectedKelas(kelasId);

        const url = new URL(window.location.href);
        if (kelasId) {
            url.searchParams.set('kelas_id', kelasId.toString());
        } else {
            url.searchParams.delete('kelas_id');
        }

        router.get(url.toString(), {}, { preserveState: false });
    };

    const handleCatatanChange = (studentId: number, value: string) => {
        setCatatanData(prev => ({
            ...prev,
            [studentId]: value
        }));
    };

    const handleSaveAll = async () => {
        if (!selectedSemester || !selectedKelas) {
            toast.error('Pilih semester dan kelas terlebih dahulu');
            return;
        }

        setLoading(true);

        try {
            const payload = students.map(student => ({
                student_id: student.id,
                semester_id: selectedSemester,
                kelas_id: selectedKelas,
                catatan: catatanData[student.id] || ''
            }));

            // Use enhanced fetch with automatic CSRF handling
            const response = await csrfTokenManager.enhancedFetch('/catatan-siswa/bulk-store', {
                method: 'POST',
                body: JSON.stringify({ catatan: payload }),
            });

            const result = await response.json();

            if (result.success) {
                const message = result.saved_count
                    ? `${result.saved_count} catatan berhasil disimpan`
                    : (result.message || 'Catatan berhasil disimpan');
                toast.success(message);

                // Refresh the page data to show updated catatan
                router.reload({
                    only: ['catatanSiswa'],
                    onSuccess: () => {
                        console.log('Catatan data refreshed successfully');
                    },
                    onError: (errors) => {
                        console.error('Error refreshing catatan data:', errors);
                        toast.error('Data tersimpan, tapi gagal refresh tampilan. Silakan refresh halaman.');
                    }
                });
            } else {
                toast.error(result.message || 'Terjadi kesalahan saat menyimpan data');
            }
        } catch (error) {
            console.error('Error saving catatan:', error);

            // Handle errors (CSRF errors are already handled by enhancedFetch)
            if (error instanceof Error && error.message.includes('Failed to fetch')) {
                toast.error('Tidak dapat terhubung ke server. Periksa koneksi internet Anda.');
            } else if (error instanceof Error && error.message.includes('session keamanan telah expired')) {
                // Auto-refresh will be handled by enhancedFetch, no additional action needed
                return;
            } else if (error instanceof Error && error.message.includes('CSRF token still invalid after refresh')) {
                // This will trigger auto-refresh in enhancedFetch
                return;
            } else {
                toast.error('Terjadi kesalahan saat menyimpan catatan');
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <AppLayout
            breadcrumbs={[
                { title: 'Catatan Siswa', href: '/catatan-siswa' }
            ]}
        >
            <Head title="Catatan Siswa" />
            <div className='p-6 bg-[#f5f6fa] min-h-screen'>
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-[#2d3a8c] mb-2">Catatan Siswa</h1>
                    <p className="text-[#5a5a89]">Pilih semester dan kelas untuk mengelola catatan siswa</p>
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
                                    value={selectedSemester?.toString() || undefined}
                                    onValueChange={handleSemesterChange}
                                >
                                    <SelectTrigger className="w-[200px] h-11 border-[#e6e9f5] focus:border-[#4f5bd5] focus:ring-[#4f5bd5]">
                                        <SelectValue placeholder="Pilih Semester" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectGroup>
                                            <SelectLabel>Pilih Semester</SelectLabel>
                                            {semesters.map((semester) => (
                                                <SelectItem key={semester.id} value={semester.id.toString()}>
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
                                    value={selectedKelas?.toString() || undefined}
                                    onValueChange={handleKelasChange}
                                >
                                    <SelectTrigger className="w-[200px] h-11 border-[#e6e9f5] focus:border-[#4f5bd5] focus:ring-[#4f5bd5]">
                                        <SelectValue placeholder="Pilih Kelas" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectGroup>
                                            <SelectLabel>Kelas</SelectLabel>
                                            {kelas.map((kls) => (
                                                <SelectItem key={kls.id} value={kls.id.toString()}>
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
                                    disabled={loading}
                                    className="px-8 py-3 bg-[#2d3a8c] hover:bg-[#4f5bd5] text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-300 flex items-center gap-2"
                                >
                                    <Save className="w-4 h-4" />
                                    {loading ? 'Menyimpan...' : 'Simpan Semua Data'}
                                </Button>
                            )}
                        </div>
                    </div>
                </Card>

                {/* Students Table */}
                <Card className="bg-white border-[#e6e9f5] shadow-lg rounded-lg overflow-hidden">
                    <CardContent className="p-0">
                        <div className='overflow-x-auto'>
                            <Table className='table-fixed w-full'>
                                <TableHeader className="bg-gradient-to-r from-[#2d3a8c] to-[#4f5bd5]">
                                    <TableRow className="hover:bg-transparent">
                                        <TableHead className='text-white font-bold border-r border-white/20 w-16 text-center'>No</TableHead>
                                        <TableHead className='text-white font-bold border-r border-white/20 w-80'>Nama Siswa</TableHead>
                                        <TableHead className='text-white font-bold w-auto'>Catatan</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {students.map((student, index) => (
                                        <TableRow
                                            key={student.id}
                                            className={index % 2 === 0 ? "bg-white hover:bg-[#f0f1f3]" : "bg-[#f8f9fa] hover:bg-[#f0f1f3]"}
                                        >
                                            <TableCell className="border-r border-[#e6e9f5] font-medium text-[#2d3a8c] text-center w-16">
                                                {index + 1}
                                            </TableCell>
                                            <TableCell className="border-r border-[#e6e9f5] w-80">
                                                <div className="font-semibold text-[#2d3a8c] break-words text-sm leading-relaxed whitespace-normal">
                                                    {student.nama_siswa}
                                                </div>
                                            </TableCell>
                                            <TableCell className="w-auto">
                                                <Textarea
                                                    value={catatanData[student.id] || ''}
                                                    onChange={(e) => handleCatatanChange(student.id, e.target.value)}
                                                    placeholder="Masukkan catatan untuk siswa..."
                                                    className="min-h-[80px] border-[#e6e9f5] focus:border-[#4f5bd5] focus:ring-[#4f5bd5] resize-none"
                                                    disabled={!selectedSemester || !selectedKelas}
                                                />
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                                {/* Empty State */}
                                {!selectedSemester || !selectedKelas ? (
                                    <TableRow>
                                        <TableCell colSpan={3} className="text-center py-16">
                                            <div className="flex flex-col items-center space-y-4">
                                                <div className="w-16 h-16 bg-[#e6e9f5] rounded-full flex items-center justify-center">
                                                    <FileText className="w-8 h-8 text-[#4f5bd5]" />
                                                </div>
                                                <div>
                                                    <div className="text-[#2d3a8c] font-semibold text-lg mb-1">
                                                        Pilih semester dan kelas terlebih dahulu
                                                    </div>
                                                    <div className="text-[#5a5a89] text-sm">
                                                        Untuk mulai mengelola catatan siswa
                                                    </div>
                                                </div>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ) : students.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={3} className="text-center py-16">
                                            <div className="flex flex-col items-center space-y-4">
                                                <div className="w-16 h-16 bg-[#e6e9f5] rounded-full flex items-center justify-center">
                                                    <AlertCircle className="w-8 h-8 text-[#4f5bd5]" />
                                                </div>
                                                <div>
                                                    <div className="text-[#2d3a8c] font-semibold text-lg mb-1">
                                                        Tidak ada siswa di kelas ini
                                                    </div>
                                                    <div className="text-[#5a5a89] text-sm">
                                                        Tambahkan siswa terlebih dahulu untuk mengelola catatan
                                                    </div>
                                                </div>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ) : null}
                            </Table>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}