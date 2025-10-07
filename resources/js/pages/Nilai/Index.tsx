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
    tercapai: boolean;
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
    kelas_id?: number;
    semester_id?: number;
    semesters: Semester[];
    kelas: Kelas[];
    capaians: any[];
}

export default function Index({ students, sub_capaians, capaians, grouped_capaians, nilai_siswa, kelas_id, semester_id, semesters, kelas }: PageProps) {
    const { flash } = usePage().props as any;
    const [selectedSemester, setSelectedSemester] = useState<string>(semester_id ? String(semester_id) : '');
    const [selectedKelas, setSelectedKelas] = useState<string>(kelas_id ? String(kelas_id) : '');
    const [saving, setSaving] = useState(false);
    const [nilaiState, setNilaiState] = useState<Map<string, boolean>>(new Map());

    console.log("capaians", capaians);
    console.log("group", grouped_capaians);
    
    // Initialize nilai state from existing data
    useEffect(() => {
        const map = new Map<string, boolean>();
        nilai_siswa.forEach(nilai => {
            const key = `${nilai.student_id}-${nilai.sub_capaian_id}`;
            map.set(key, nilai.tercapai);
        });
        setNilaiState(map);
    }, [nilai_siswa]);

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

    const handleCheckboxChange = (studentId: number, subCapaianId: number, checked: boolean) => {
        const key = `${studentId}-${subCapaianId}`;
        setNilaiState(prev => {
            const newMap = new Map(prev);
            newMap.set(key, checked);
            return newMap;
        });
    };

    const getNilaiValue = (studentId: number, subCapaianId: number) => {
        const key = `${studentId}-${subCapaianId}`;
        return nilaiState.get(key) || false;
    };

    const handleSaveNilai = async () => {
        if (!selectedSemester || !selectedKelas) {
            toast.error('Pilih semester dan kelas terlebih dahulu');
            return;
        }

        setSaving(true);

        try {
            const nilaiData: Array<{
                student_id: number;
                sub_capaian_id: number;
                tercapai: boolean;
            }> = [];
            students.forEach(student => {
                sub_capaians.forEach(subCapaian => {
                    const key = `${student.id}-${subCapaian.id}`;
                    const tercapai = nilaiState.get(key) || false;
                    nilaiData.push({
                        student_id: student.id,
                        sub_capaian_id: subCapaian.id,
                        tercapai: tercapai
                    });
                });
            });

            const response = await fetch('/nilai-siswa/bulk-store', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
                },
                body: JSON.stringify({
                    semester_id: selectedSemester,
                    kelas_id: selectedKelas,
                    nilai: nilaiData
                })
            });

            const result = await response.json();

            if (response.ok) {
                toast.success(result.message);
                router.reload({ only: ['nilai_siswa'] });
            } else {
                toast.error(result.message || 'Terjadi kesalahan saat menyimpan');
            }
        } catch (error) {
            toast.error('Terjadi kesalahan saat menyimpan nilai');
        } finally {
            setSaving(false);
        }
    };

        
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Input Nilai Siswa" />
        <div className='w-full'>

            <div className='flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 p-4'>
                {/* pilih semester dan pilih kelas */}
                <div className='flex flex-col sm:flex-row sm:items-center gap-4'>
                    <div className='flex flex-col sm:flex-row sm:items-center gap-2'>
                        <Label className="whitespace-nowrap text-sm font-medium">Pilih Semester</Label>
                        <Select
                            value={selectedSemester || undefined}
                            onValueChange={handleSemesterChange}
                        >
                            <SelectTrigger className="w-full sm:w-48">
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
                    {selectedSemester && (
                        <div className='flex flex-col sm:flex-row sm:items-center gap-2'>
                            <Label className="whitespace-nowrap text-sm font-medium">Pilih Kelas</Label>
                            <Select
                                value={selectedKelas || undefined}
                                onValueChange={handleKelasChange}
                            >
                                <SelectTrigger className="w-full sm:w-48">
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
                    )}
                </div>

                {/* simpan nilai */}
                {selectedSemester && selectedKelas && students.length > 0 && (
                    <Button
                        onClick={handleSaveNilai}
                        disabled={saving}
                        className="bg-green-600 hover:bg-green-700 w-full sm:w-auto"
                    >
                        {saving ? 'Menyimpan...' : 'Simpan Nilai'}
                    </Button>
                )}
            </div>

            {!selectedSemester || !selectedKelas ? (
                <div className="flex items-center justify-center h-64">
                    <div className="text-center">
                        <div className="text-gray-400 text-lg">📝</div>
                        <div className="text-gray-600 font-medium mt-2">
                            Pilih semester dan kelas terlebih dahulu
                        </div>
                        <div className="text-gray-400 text-sm mt-1">
                            Untuk mulai input nilai siswa
                        </div>
                    </div>
                </div>
            ) : students.length === 0 ? (
                <div className="flex items-center justify-center h-64">
                    <div className="text-center">
                        <div className="text-gray-400 text-lg">👥</div>
                        <div className="text-gray-600 font-medium mt-2">
                            Tidak ada siswa di kelas ini
                        </div>
                    </div>
                </div>
            ) : sub_capaians.length === 0 ? (
                <div className="flex items-center justify-center h-64">
                    <div className="text-center">
                        <div className="text-gray-400 text-lg">📚</div>
                        <div className="text-gray-600 font-medium mt-2">
                            Tidak ada capaian pembelajaran untuk kelas dan semester ini
                        </div>
                        <div className="text-gray-400 text-sm mt-1">
                            Tambahkan capaian pembelajaran terlebih dahulu
                        </div>
                    </div>
                </div>
            ) : (
                <div className='p-2 sm:p-4'>
                    <div className='bg-white rounded-lg shadow-sm border overflow-hidden'>
                        <div className='p-3 sm:p-4 border-b bg-gray-50'>
                            <h3 className='text-base sm:text-lg font-semibold text-gray-900 break-words'>
                                Input Nilai Siswa - {kelas?.find(k => k.id === Number(selectedKelas))?.nama_kelas}-{kelas?.find(k => k.id === Number(selectedKelas))?.sub_kelas}
                            </h3>
                        </div>
                        <div className='overflow-x-auto'>
                            <Table>
                                <TableHeader>
                                    <TableRow className='bg-gray-300 hover:bg-gray-300 sticky top-0'>
                                        <TableHead className='font-bold w-12 sm:w-16 text-center'>No</TableHead>
                                        <TableHead className='font-bold min-w-32 sm:min-w-48 max-w-xs'>Nama Siswa</TableHead>
                                        <TableHead className='font-bold min-w-32 sm:min-w-40'>Nama Capaian</TableHead>
                                        <TableHead className='font-bold min-w-32 sm:min-w-96 md:min-w-[28rem]'>Sudah Tercapai</TableHead>
                                        <TableHead className='font-bold min-w-32 sm:min-w-96 md:min-w-[28rem]'>Perlu ditingkatkan Guru</TableHead>
                                        <TableHead className='font-bold min-w-32 sm:min-w-96 md:min-w-[28rem]'>Perlu ditingkatkan Orang Tua</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {students.map((student, index) => {
                                        const studentNilai = nilai_siswa.filter(n => n.student_id === student.id);

                                        // Create rows for each student and each capaian
                                        return grouped_capaians.map((capaian, capaianIndex) => (
                                            <TableRow
                                                key={`${student.id}-${capaian.id}`}
                                                // className={(index + capaianIndex) % 2 === 0 ? `bg-gray-50 hover:bg-gray-100` : `bg-white hover:bg-gray-100`}
                                            >
                                                {/* Show student number only on first row */}
                                                {capaianIndex === 0 && (
                                                    <TableCell
                                                        className="align-middle text-center font-medium"
                                                        rowSpan={grouped_capaians.length}
                                                    >
                                                        {index + 1}
                                                    </TableCell>
                                                )}

                                                {/* Show student name only on first row */}
                                                {capaianIndex === 0 && (
                                                    <TableCell
                                                        className="align-middle"
                                                        rowSpan={grouped_capaians.length}
                                                    >
                                                        <div className="font-medium text-gray-900 break-words text-xs sm:text-sm">
                                                            {student.nama_siswa}
                                                        </div>
                                                    </TableCell>
                                                )}

                                                {/* Show capaian name */}
                                                <TableCell className="align-middle">
                                                    <div className="font-semibold text-gray-900 bg-blue-50 p-1 sm:p-2 rounded text-xs sm:text-sm break-words">
                                                        {capaian.nama_capaian}
                                                    </div>
                                                </TableCell>

                                                {/* Show capaian with checkboxes */}
                                                <TableCell className="align-top">
                                                    <div className="space-y-1 sm:space-y-2 max-h-48 sm:max-h-64 overflow-y-auto pr-1 sm:pr-2 w-full">
                                                        {capaian.sub_capaians.map((sub) => {
                                                            const isTercapai = studentNilai.some(n => n.sub_capaian_id === sub.id && n.tercapai);
                                                            return (
                                                                <div
                                                                    key={sub.id}
                                                                    className={`flex items-start space-x-1 sm:space-x-2 p-1 sm:p-2 rounded border w-full ${
                                                                        isTercapai
                                                                            ? 'bg-green-50 border-green-200'
                                                                            : 'bg-red-50 border-red-200'
                                                                    }`}
                                                                >
                                                                    <Checkbox
                                                                        checked={getNilaiValue(student.id, sub.id)}
                                                                        onCheckedChange={(checked) =>
                                                                            handleCheckboxChange(student.id, sub.id, checked as boolean)
                                                                        }
                                                                        className={`h-3 w-3 sm:h-4 sm:w-4 mt-0.5 flex-shrink-0 ${
                                                                            isTercapai ? 'border-green-600' : 'border-red-600'
                                                                        }`}
                                                                    />
                                                                    <div className="flex-1 min-w-0 overflow-hidden">
                                                                        <span className="text-xs sm:text-sm text-gray-700 font-medium block break-words whitespace-normal leading-relaxed">
                                                                            {sub.nama_sub_capaian}
                                                                        </span>
                                                                    </div>
                                                                </div>
                                                            );
                                                        })}
                                                    </div>
                                                </TableCell>
                                                <TableCell className="align-top">
                                                    <div className="space-y-1 sm:space-y-2 max-h-48 sm:max-h-64 overflow-y-auto pr-1 sm:pr-2 w-full">
                                                        {capaian.sub_capaians.map((sub) => {
                                                            const isTercapai = studentNilai.some(n => n.sub_capaian_id === sub.id && n.tercapai);
                                                            return (
                                                                <div
                                                                    key={sub.id}
                                                                    className={`flex items-start space-x-1 sm:space-x-2 p-1 sm:p-2 rounded border w-full ${
                                                                        isTercapai
                                                                            ? 'bg-green-50 border-green-200'
                                                                            : 'bg-red-50 border-red-200'
                                                                    }`}
                                                                >
                                                                    <Checkbox
                                                                        checked={getNilaiValue(student.id, sub.id)}
                                                                        onCheckedChange={(checked) =>
                                                                            handleCheckboxChange(student.id, sub.id, checked as boolean)
                                                                        }
                                                                        className={`h-3 w-3 sm:h-4 sm:w-4 mt-0.5 flex-shrink-0 ${
                                                                            isTercapai ? 'border-green-600' : 'border-red-600'
                                                                        }`}
                                                                    />
                                                                    <div className="flex-1 min-w-0 overflow-hidden">
                                                                        <span className="text-xs sm:text-sm text-gray-700 font-medium block break-words whitespace-normal leading-relaxed">
                                                                            {sub.nama_sub_capaian}
                                                                        </span>
                                                                    </div>
                                                                </div>
                                                            );
                                                        })}
                                                    </div>
                                                </TableCell>
                                                <TableCell className="align-top">
                                                    <div className="space-y-1 sm:space-y-2 max-h-48 sm:max-h-64 overflow-y-auto pr-1 sm:pr-2 w-full">
                                                        {capaian.sub_capaians.map((sub) => {
                                                            const isTercapai = studentNilai.some(n => n.sub_capaian_id === sub.id && n.tercapai);
                                                            return (
                                                                <div
                                                                    key={sub.id}
                                                                    className={`flex items-start space-x-1 sm:space-x-2 p-1 sm:p-2 rounded border w-full ${
                                                                        isTercapai
                                                                            ? 'bg-green-50 border-green-200'
                                                                            : 'bg-red-50 border-red-200'
                                                                    }`}
                                                                >
                                                                    <Checkbox
                                                                        checked={getNilaiValue(student.id, sub.id)}
                                                                        onCheckedChange={(checked) =>
                                                                            handleCheckboxChange(student.id, sub.id, checked as boolean)
                                                                        }
                                                                        className={`h-3 w-3 sm:h-4 sm:w-4 mt-0.5 flex-shrink-0 ${
                                                                            isTercapai ? 'border-green-600' : 'border-red-600'
                                                                        }`}
                                                                    />
                                                                    <div className="flex-1 min-w-0 overflow-hidden">
                                                                        <span className="text-xs sm:text-sm text-gray-700 font-medium block break-words whitespace-normal leading-relaxed">
                                                                            {sub.nama_sub_capaian}
                                                                        </span>
                                                                    </div>
                                                                </div>
                                                            );
                                                        })}
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                        ));
                                    })}
                                </TableBody>
                            </Table>
                        </div>
                    </div>
                </div>
            )}
        </div>
        </AppLayout>
    );
}
