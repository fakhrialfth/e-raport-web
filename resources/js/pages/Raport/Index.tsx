import React, { useState } from 'react';
import { Head, router, usePage } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { toast } from 'sonner';
import { Download, FileText, AlertCircle } from 'lucide-react';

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
}

export default function RaportIndex() {
    const { students, semesters, kelas, semester_id, kelas_id } = usePage<PageProps>().props;
    const [selectedSemester, setSelectedSemester] = useState<number | null>(semester_id || null);
    const [selectedKelas, setSelectedKelas] = useState<number | null>(kelas_id || null);
    const [loading, setLoading] = useState<number | null>(null);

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

    return (
        <AppLayout
            breadcrumbs={[
                { title: 'Raport', href: '/raport' },
                { title: 'Cetak Raport', href: '/raport' }
            ]}
        >
            <Head title="Cetak Raport" />

            <div className="space-y-6 p-6">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Cetak Raport</h1>
                    <p className="text-muted-foreground">
                        Pilih semester dan kelas untuk mencetak raport siswa
                    </p>
                </div>

                {/* Filter Section */}
                <Card>
                    <CardHeader>
                        <CardTitle>Pilih Semester dan Kelas</CardTitle>
                        <CardDescription>
                            Pilih semester dan kelas untuk menampilkan daftar siswa
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="flex flex-col md:flex-row gap-4">
                            <div className="flex-1">
                                <Label htmlFor="semester">Pilih Semester</Label>
                                <Select
                                    value={selectedSemester?.toString() || undefined}
                                    onValueChange={handleSemesterChange}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Pilih Semester" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {semesters.map((semester) => (
                                            <SelectItem key={semester.id} value={semester.id.toString()}>
                                                {semester.nama_semester}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="flex-1">
                                <Label htmlFor="kelas">Pilih Kelas</Label>
                                <Select
                                    value={selectedKelas?.toString() || undefined}
                                    onValueChange={handleKelasChange}
                                    disabled={!selectedSemester}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Pilih Kelas" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {kelas.map((kelasItem) => (
                                            <SelectItem
                                                key={kelasItem.id}
                                                value={kelasItem.id.toString()}
                                            >
                                                {kelasItem.nama_kelas} {kelasItem.sub_kelas}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Students Table */}
                {selectedSemester && selectedKelas && (
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <FileText className="h-5 w-5" />
                                Daftar Siswa
                            </CardTitle>
                            <CardDescription>
                                Klik tombol "Cetak Raport" untuk mengunduh raport siswa
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            {students.length > 0 ? (
                                <div className="rounded-md border">
                                    <Table>
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead className="w-12">No</TableHead>
                                                <TableHead>Nama Siswa</TableHead>
                                                <TableHead>Aksi</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {students.map((student, index) => (
                                                <TableRow key={student.id}>
                                                    <TableCell className="font-medium">
                                                        {index + 1}
                                                    </TableCell>
                                                    <TableCell>{student.nama_siswa}</TableCell>
                                                    <TableCell className="text-right">
                                                        <Button
                                                            variant="outline"
                                                            size="sm"
                                                            onClick={() => handleDownloadRaport(student.id, student.nama_siswa)}
                                                            disabled={loading === student.id}
                                                            className="flex items-center gap-2"
                                                        >
                                                            <Download className="h-4 w-4" />
                                                            {loading === student.id ? 'Mengunduh...' : 'Cetak Raport'}
                                                        </Button>
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                </div>
                            ) : (
                                <div className="flex flex-col items-center justify-center py-12 text-center">
                                    <AlertCircle className="h-12 w-12 text-muted-foreground mb-4" />
                                    <h3 className="text-lg font-semibold">Tidak Ada Siswa</h3>
                                    <p className="text-muted-foreground">
                                        Tidak ada siswa di kelas ini untuk semester yang dipilih.
                                    </p>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                )}
            </div>
        </AppLayout>
    );
}