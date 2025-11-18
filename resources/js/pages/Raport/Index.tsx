import React, { useState } from 'react';
import { Head, router, usePage } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { toast } from 'sonner';
import { Download, FileText, AlertCircle, Calendar, GraduationCap, Users, FileCheck, Eye, Settings } from 'lucide-react';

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

interface PageProps {
    students: Student[];
    semesters: Semester[];
    kelas: ClassRoom[];
    semester_id?: number;
    kelas_id?: number;
    [key: string]: any; // Add index signature for Inertia.js PageProps constraint
}

export default function RaportIndex() {
    const { students, semesters, kelas, semester_id, kelas_id } = usePage<PageProps>().props;
    const [selectedSemester, setSelectedSemester] = useState<number | null>(semester_id || null);
    const [selectedKelas, setSelectedKelas] = useState<number | null>(kelas_id || null);
    const [loading, setLoading] = useState<number | 'all' | null>(null);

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

    const handleDownloadRaport = async (studentId: number, studentName: string) => {
        if (!selectedSemester || !selectedKelas) {
            toast.error('Pilih semester dan kelas terlebih dahulu');
            return;
        }

        setLoading(studentId);

        try {
            const url = `/raport/${studentId}/download?semester_id=${selectedSemester}&kelas_id=${selectedKelas}`;

            // Create download link
            const link = document.createElement('a');
            link.href = url;
            link.download = `raport_${studentName.replace(/\s+/g, '_')}.pdf`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);

            toast.success(`Raport ${studentName} berhasil diunduh`);
        } catch (error) {
            console.error('Error downloading raport:', error);
            toast.error('Gagal mengunduh raport');
        } finally {
            setLoading(null);
        }
    };

    const handleDownloadAllRaports = async () => {
        if (!selectedSemester || !selectedKelas) {
            toast.error('Pilih semester dan kelas terlebih dahulu');
            return;
        }

        setLoading('all');

        try {
            const kelasData = kelas.find(k => k.id === selectedKelas);
            const semesterData = semesters.find(s => s.id === selectedSemester);
            const fileName = `raport_kelas_${kelasData?.nama_kelas}_${kelasData?.sub_kelas}_semester_${semesterData?.nama_semester}`.replace(/\s+/g, '_');

            const url = `/raport/download-all?semester_id=${selectedSemester}&kelas_id=${selectedKelas}`;

            // Fetch the zip file
            const response = await fetch(url, {
                method: 'GET',
                headers: {
                    'Accept': 'application/zip',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
                }
            });

            if (!response.ok) {
                const errorText = await response.text();
                console.error('Response not OK:', response.status, errorText);
                toast.error(`Server error: ${response.status}`);
                return;
            }

            // Get the blob from response
            const blob = await response.blob();

            // Create download link for blob
            const downloadUrl = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = downloadUrl;
            link.download = `${fileName}.zip`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);

            // Clean up the object URL
            window.URL.revokeObjectURL(downloadUrl);

            toast.success(`Semua raport kelas ${kelasData?.nama_kelas}-${kelasData?.sub_kelas} berhasil diunduh dalam format ZIP`);
        } catch (error) {
            console.error('Error downloading all raports:', error);
            toast.error('Gagal mengunduh semua raport');
        } finally {
            setLoading(null);
        }
    };

    const handlePreviewRaport = async (studentId: number, studentName: string) => {
            if (!selectedSemester || !selectedKelas) {
                toast.error('Pilih semester dan kelas terlebih dahulu');
                return;
            }
    
            setLoading(studentId);
    
            try {
                const url = `/raport/${studentId}/preview?semester_id=${selectedSemester}&kelas_id=${selectedKelas}`;
    
                // Open in new tab for preview
                window.open(url, '_blank');
    
                toast.success(`Preview raport ${studentName} berhasil dibuka`);
            } catch (error) {
                console.error('Error opening raport preview:', error);
                toast.error('Gagal membuka preview raport');
            } finally {
                setLoading(null);
            }
        };

    return (
        <AppLayout
            breadcrumbs={[
                { title: 'Cetak Raport', href: '/raport' }
            ]}
        >
            <Head title="Cetak Raport" />
            <div className='p-6 bg-[#f5f6fa] min-h-screen'>
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-[#2d3a8c] mb-2">Cetak Raport</h1>
                    <p className="text-[#5a5a89]">Pilih semester dan kelas untuk mencetak raport siswa</p>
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
                                    onClick={() => handleDownloadAllRaports()}
                                    disabled={loading === 'all'}
                                    className="px-8 py-3 bg-[#2d3a8c] hover:bg-[#4f5bd5] text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-300 flex items-center gap-2"
                                >
                                    <Download className="w-4 h-4" />
                                    {loading === 'all' ? 'Mengunduh...' : 'Cetak Semua Rapor'}
                                </Button>
                            )}
                            <Button
                                onClick={() => router.get('/raport/settings')}
                                className="px-8 py-3 bg-[#10b981] hover:bg-[#059669] text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-300 flex items-center gap-2"
                            >
                                <Settings className="w-4 h-4" />
                                Pengaturan Rapor
                            </Button>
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
                                        <TableHead className='text-white font-bold border-r border-white/20 w-4 text-center'>No</TableHead>
                                        <TableHead className='text-white font-bold border-r border-white/20 w-60'>Nama Siswa</TableHead>
                                        <TableHead className='text-white font-bold text-center w-28 items-centers justify-center gap-2'>
                                            Aksi
                                        </TableHead>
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
                                            <TableCell className="text-center w-48">
                                                <div className='flex gap-2 justify-center'>
                                                     <Button
                                                        onClick={() => handleDownloadRaport(student.id, student.nama_siswa)}
                                                        disabled={loading === student.id}
                                                        className="bg-[#2d3a8c] hover:bg-[#4f5bd5] text-white font-medium items-center gap-2 shadow-md hover:shadow-lg transition-all duration-300"
                                                    >
                                                        <Download className="w-4 h-4" />
                                                        {loading === student.id ? 'Mengunduh...' : 'Cetak Raport'}
                                                    </Button>
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={() => handlePreviewRaport(student.id, student.nama_siswa)}
                                                        disabled={loading === student.id}
                                                        className="flex items-center gap-2"
                                                    >
                                                        <Eye className="h-4 w-4" />
                                                        {loading === student.id ? 'Loading...' : 'Preview'}
                                                    </Button>
                                                </div>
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
                                                        Untuk mulai mencetak raport siswa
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
                                                    <FileText className="w-8 h-8 text-[#4f5bd5]" />
                                                </div>
                                                <div>
                                                    <div className="text-[#2d3a8c] font-semibold text-lg mb-1">
                                                        Tidak ada siswa di kelas ini
                                                    </div>
                                                    <div className="text-[#5a5a89] text-sm">
                                                        Tambahkan siswa terlebih dahulu untuk mencetak raport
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