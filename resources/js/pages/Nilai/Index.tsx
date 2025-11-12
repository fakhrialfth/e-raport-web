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
import { Calendar, GraduationCap, Users, FileCheck, AlertCircle, BookOpen, CheckCircle, UserCheck, Home, BookOpenCheck, Camera, Image, Upload, X, Plus, Edit } from 'lucide-react';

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

interface StudentCapaian {
    student_id: number;
    inputted_capaians: string[];
    inputted_count: number;
    total_capaians: number;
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
    student_capaians: { [key: number]: StudentCapaian };
    kelas_id?: number;
    semester_id?: number;
    semesters: Semester[];
    kelas: Kelas[];
    }

export default function Index({ students, sub_capaians, grouped_capaians, nilai_siswa, foto_kegiatan, student_capaians, kelas_id, semester_id, semesters, kelas }: PageProps) {
    const { flash } = usePage().props as any;
    const [selectedSemester, setSelectedSemester] = useState<string>(semester_id ? String(semester_id) : '');
    const [selectedKelas, setSelectedKelas] = useState<string>(kelas_id ? String(kelas_id) : '');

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

    const handleInputNilai = (studentId: number) => {
        if (!selectedSemester || !selectedKelas) {
            toast.error('Pilih semester dan kelas terlebih dahulu');
            return;
        }

        router.get('/nilai-siswa/input', {
            student_id: studentId,
            semester_id: selectedSemester,
            kelas_id: selectedKelas
        });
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
                    </div>
                </Card>

                {/* Table */}
                <Card className="bg-white border-[#e6e9f5] shadow-lg rounded-lg overflow-hidden">
                        <div className='overflow-x-auto'>
                            <Table className='table-fixed w-full'>
                                <TableHeader className="bg-gradient-to-r from-[#2d3a8c] to-[#4f5bd5]">
                                    <TableRow className="hover:bg-transparent">
                                        <TableHead className='text-white font-bold border-r border-white/20 w-8 text-center'>No</TableHead>
                                        <TableHead className='text-white font-bold border-r border-white/20 w-60'>Nama Siswa</TableHead>
                                        <TableHead className='text-white font-bold border-r border-white/20 w-80'>Nilai yang sudah diinput</TableHead>
                                        <TableHead className='text-white font-bold text-center w-40'>Aksi</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {selectedSemester && selectedKelas && students.length > 0 && grouped_capaians.length > 0 ? (
                                        students.map((student, studentIndex) => (
                                            <TableRow
                                                key={student.id}
                                                className={studentIndex % 2 === 0 ? "bg-white hover:bg-[#f0f1f3]" : "bg-[#f8f9fa] hover:bg-[#f0f1f3]"}
                                            >
                                                {/* Student number */}
                                                <TableCell className="border-r border-[#e6e9f5] font-medium text-[#2d3a8c] text-center">
                                                    {studentIndex + 1}
                                                </TableCell>

                                                {/* Student name */}
                                                <TableCell className="border-r border-[#e6e9f5]">
                                                    <div className="font-semibold text-[#2d3a8c] break-words text-sm leading-relaxed whitespace-normal">
                                                        {student.nama_siswa}
                                                    </div>
                                                </TableCell>

                                                {/* CP yang sudah di input Column */}
                                                <TableCell className="border-r border-[#e6e9f5]">
                                                    {student_capaians[student.id] ? (
                                                        <div className="space-y-1">
                                                            {student_capaians[student.id].inputted_capaians.length > 0 ? (
                                                                <div className="flex flex-wrap gap-1">
                                                                    {student_capaians[student.id].inputted_capaians.map((capaian, index) => {
                                                                        return (
                                                                            <span
                                                                                key={index}
                                                                                className="inline-block px-2 py-1 bg-[#e6e9f5] text-[#2d3a8c] text-xs font-medium rounded-md"
                                                                                // className={`inline-block px-2 py-1 ${color.bg} ${color.text} text-xs font-medium rounded-md`}
                                                                            >
                                                                                {capaian}
                                                                            </span>
                                                                        );
                                                                    })}
                                                                </div>
                                                            ) : (
                                                                <span className="text-[#5a5a89] text-sm italic">Belum ada nilai</span>
                                                            )}
                                                            <div className="text-[11px] text-[#5a5a89] mt-2 flex items-center gap-1">
                                                                {student_capaians[student.id].inputted_count} dari {student_capaians[student.id].total_capaians} CP
                                                            </div>
                                                        </div>
                                                    ) : (
                                                        <span className="text-[#5a5a89] text-sm italic">Belum ada nilai</span>
                                                    )}
                                                </TableCell>

                                                {/* Aksi Column */}
                                                <TableCell className="text-center">
                                                    <Button
                                                        onClick={() => handleInputNilai(student.id)}
                                                        className="px-4 py-2 bg-[#2d3a8c] hover:bg-[#4f5bd5] text-white font-medium shadow-md hover:shadow-lg transition-all duration-300 flex items-center gap-2 mx-auto"
                                                    >
                                                        <Edit className="w-4 h-4" />
                                                        Input Nilai
                                                    </Button>
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    ) : (
                                        <TableRow>
                                            <TableCell colSpan={4} className="text-center py-16">
                                                <div className="flex flex-col items-center space-y-4">
                                                    <div className="w-16 h-16 bg-[#e6e9f5] rounded-full flex items-center justify-center">
                                                        <BookOpenCheck className="w-8 h-8 text-[#4f5bd5]" />
                                                    </div>
                                                    <div>
                                                        {!selectedSemester || !selectedKelas ? (
                                                            <>
                                                                <div className="text-[#2d3a8c] font-semibold text-lg mb-1">
                                                                    Pilih semester dan kelas terlebih dahulu
                                                                </div>
                                                                <div className="text-[#5a5a89] text-sm">
                                                                    Untuk mulai input nilai siswa
                                                                </div>
                                                            </>
                                                        ) : students.length === 0 ? (
                                                            <>
                                                                <div className="text-[#2d3a8c] font-semibold text-lg mb-1">
                                                                    Tidak ada siswa di kelas ini
                                                                </div>
                                                                <div className="text-[#5a5a89] text-sm">
                                                                    Tambahkan siswa terlebih dahulu untuk mulai input nilai
                                                                </div>
                                                            </>
                                                        ) : (
                                                            <>
                                                                <div className="text-[#2d3a8c] font-semibold text-lg mb-1">
                                                                    Tidak ada capaian pembelajaran untuk kelas dan semester ini
                                                                </div>
                                                                <div className="text-[#5a5a89] text-sm">
                                                                    Tambahkan capaian pembelajaran terlebih dahulu
                                                                </div>
                                                            </>
                                                        )}
                                                    </div>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </div>
                </Card>
        </div>
        </AppLayout>
    );
}
