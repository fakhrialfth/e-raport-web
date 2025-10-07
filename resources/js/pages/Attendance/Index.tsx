import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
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
import { UserMinus, UserPlus, Calendar, Users } from 'lucide-react';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Data Kehadiran',
        href: '/attendance',
    },
];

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

            const response = await fetch('/attendance/bulk-store', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
                    'Accept': 'application/json'
                },
                body: JSON.stringify({ data })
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

            <div className="space-y-6 p-6">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
                        Data Kehadiran
                    </h1>
                    <p className="text-muted-foreground">
                        Input data kehadiran siswa per kelas dan semester
                    </p>
                </div>

                {/* Filter Section */}
                <Card>
                    <CardHeader>
                        <CardTitle>Pilih Semester dan Kelas</CardTitle>
                        <CardDescription>
                            Pilih semester dan kelas untuk menginput data kehadiran siswa
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="flex flex-col md:flex-row gap-4">
                            <div className="flex-1">
                                <Label htmlFor="semester">Pilih Semester</Label>
                                <Select value={selectedSemester} onValueChange={handleSemesterChange}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Pilih Semester" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectGroup>
                                            <SelectLabel>Semester</SelectLabel>
                                            {semesters.map((semester) => (
                                                <SelectItem key={semester.id} value={semester.id.toString()}>
                                                    {semester.nama_semester}
                                                </SelectItem>
                                            ))}
                                        </SelectGroup>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="flex-1">
                                <Label htmlFor="kelas">Pilih Kelas</Label>
                                <Select value={selectedKelas} onValueChange={handleKelasChange} disabled={!selectedSemester}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Pilih Kelas" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectGroup>
                                            <SelectLabel>Kelas</SelectLabel>
                                            {kelas.map((kelasItem) => (
                                                <SelectItem key={kelasItem.id} value={kelasItem.id.toString()}>
                                                    {kelasItem.nama_kelas} {kelasItem.sub_kelas}
                                                </SelectItem>
                                            ))}
                                        </SelectGroup>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Attendance Table */}
                {selectedSemester && selectedKelas && students.length > 0 && (
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Users className="h-5 w-5" />
                                Data Kehadiran Siswa
                            </CardTitle>
                            <CardDescription>
                                Input data kehadiran untuk setiap siswa
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="rounded-md border">
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead className="w-12">No</TableHead>
                                            <TableHead>Nama Siswa</TableHead>
                                            <TableHead className="text-center">Sakit</TableHead>
                                            <TableHead className="text-center">Izin</TableHead>
                                            <TableHead className="text-center">Tanpa Keterangan</TableHead>
                                            <TableHead className="text-center">Aksi</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {students.map((student, index) => {
                                            const key = `${student.id}`;
                                            const kehadiran = kehadiranState.get(key) || { sakit: 0, izin: 0, tanpa_keterangan: 0 };

                                            return (
                                                <TableRow key={student.id}>
                                                    <TableCell className="font-medium">
                                                        {index + 1}
                                                    </TableCell>
                                                    <TableCell>{student.nama_siswa}</TableCell>

                                                    {/* Sakit Column */}
                                                    <TableCell className="text-center">
                                                        <div className="flex items-center justify-center gap-1">
                                                            <Input
                                                                type="number"
                                                                min="0"
                                                                value={kehadiran.sakit}
                                                                onChange={(e) => handleInputChange(student.id, 'sakit', e.target.value)}
                                                                className="w-16 text-center"
                                                            />
                                                        </div>
                                                    </TableCell>

                                                    {/* Izin Column */}
                                                    <TableCell className="text-center">
                                                        <div className="flex items-center justify-center gap-1">
                                                            <Input
                                                                type="number"
                                                                min="0"
                                                                value={kehadiran.izin}
                                                                onChange={(e) => handleInputChange(student.id, 'izin', e.target.value)}
                                                                className="w-16 text-center"
                                                            />
                                                        </div>
                                                    </TableCell>

                                                    {/* Tanpa Keterangan Column */}
                                                    <TableCell className="text-center">
                                                        <div className="flex items-center justify-center gap-1">
                                                            <Input
                                                                type="number"
                                                                min="0"
                                                                value={kehadiran.tanpa_keterangan}
                                                                onChange={(e) => handleInputChange(student.id, 'tanpa_keterangan', e.target.value)}
                                                                className="w-16 text-center"
                                                            />
                                                        </div>
                                                    </TableCell>

                                                    {/* Action Column */}
                                                    <TableCell className="text-center">
                                                        <Button
                                                            variant="outline"
                                                            size="sm"
                                                            onClick={() => handleSaveIndividual(student.id)}
                                                            className="flex items-center gap-2"
                                                        >
                                                            Simpan
                                                        </Button>
                                                    </TableCell>
                                                </TableRow>
                                            );
                                        })}
                                    </TableBody>
                                </Table>
                            </div>

                            {/* Save All Button */}
                            <div className="mt-6 flex justify-center">
                                <Button
                                    onClick={handleSaveAll}
                                    disabled={saving}
                                    size="lg"
                                    className="flex items-center gap-2"
                                >
                                    {saving ? 'Menyimpan...' : 'Simpan Semua Data'}
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                )}

                {/* Empty State */}
                {selectedSemester && selectedKelas && students.length === 0 && (
                    <Card>
                        <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                            <Calendar className="h-12 w-12 text-muted-foreground mb-4" />
                            <h3 className="text-lg font-semibold">Tidak Ada Siswa</h3>
                            <p className="text-muted-foreground">
                                Tidak ada siswa di kelas ini untuk semester yang dipilih.
                            </p>
                        </CardContent>
                    </Card>
                )}
            </div>
        </AppLayout>
    );
}