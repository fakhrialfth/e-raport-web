import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, router, usePage } from '@inertiajs/react';
import { GraduationCap, Info, TrendingUp, Users } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Kenaikan Kelas',
        href: '/kenaikan-kelas',
    },
];

interface Kelas {
    id: number;
    nama_kelas: string;
    sub_kelas: string;
}

interface Student {
    id: number;
    nama_siswa: string;
    nisn: string;
    jenis_kelamin: string | null;
    tempat_lahir: string | null;
    tanggal_lahir: string | null;
}

interface Props {
    kelas: Kelas[];
    selected_kelas: Kelas | null;
    students: Student[];
    kelas_tujuan: Kelas[];
    today: string;
}

interface FlashProps {
    flash: {
        message?: string;
        error?: string;
    };
    errors: Record<string, string>;
}

const namaKelas = (kelas: Kelas) => `${kelas.nama_kelas}-${kelas.sub_kelas}`;

export default function Index({ kelas, selected_kelas, students, kelas_tujuan, today }: Props) {
    const { flash, errors } = usePage().props as unknown as FlashProps;

    const [selectedIds, setSelectedIds] = useState<number[]>([]);
    const [kelasTujuanId, setKelasTujuanId] = useState('');
    const [tanggalLulus, setTanggalLulus] = useState(today);
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [processing, setProcessing] = useState(false);

    const isTingkatA = selected_kelas?.nama_kelas === 'A';
    const isTingkatB = selected_kelas?.nama_kelas === 'B';
    const kelasTujuan = kelas_tujuan.find((k) => String(k.id) === kelasTujuanId);

    // Reset pilihan ketika kelas atau daftar siswa berubah
    useEffect(() => {
        setSelectedIds([]);
        setKelasTujuanId('');
    }, [selected_kelas?.id, students]);

    useEffect(() => {
        if (flash.message) {
            toast.success(flash.message);
        }
        if (flash.error) {
            toast.error(flash.error);
        }
    }, [flash]);

    useEffect(() => {
        Object.values(errors ?? {}).forEach((message) => toast.error(message));
    }, [errors]);

    const allSelected = students.length > 0 && selectedIds.length === students.length;
    const someSelected = selectedIds.length > 0 && !allSelected;

    const toggleAll = (checked: boolean) => {
        setSelectedIds(checked ? students.map((s) => s.id) : []);
    };

    const toggleOne = (id: number, checked: boolean) => {
        setSelectedIds((prev) => (checked ? [...prev, id] : prev.filter((x) => x !== id)));
    };

    const selectedStudents = useMemo(() => students.filter((s) => selectedIds.includes(s.id)), [students, selectedIds]);

    const openConfirm = () => {
        if (selectedIds.length === 0) {
            toast.error('Pilih minimal satu siswa.');
            return;
        }
        if (isTingkatA && !kelasTujuanId) {
            toast.error('Pilih kelas tujuan (Kelas B) terlebih dahulu.');
            return;
        }
        if (isTingkatB && !tanggalLulus) {
            toast.error('Tanggal lulus wajib diisi.');
            return;
        }
        setConfirmOpen(true);
    };

    const submit = () => {
        if (!selected_kelas) return;

        const options = {
            preserveScroll: true,
            onStart: () => setProcessing(true),
            onFinish: () => {
                setProcessing(false);
                setConfirmOpen(false);
            },
        };

        if (isTingkatA) {
            router.post(
                route('kenaikan-kelas.naik'),
                {
                    kelas_asal_id: selected_kelas.id,
                    kelas_tujuan_id: Number(kelasTujuanId),
                    student_ids: selectedIds,
                },
                options,
            );
        } else if (isTingkatB) {
            router.post(
                route('kenaikan-kelas.lulus'),
                {
                    kelas_id: selected_kelas.id,
                    tanggal_lulus: tanggalLulus,
                    student_ids: selectedIds,
                },
                options,
            );
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Kenaikan Kelas" />
            <div className="min-h-screen bg-[#f5f6fa] p-6">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="mb-2 text-3xl font-bold text-[#2d3a8c]">Kenaikan Kelas & Kelulusan</h1>
                    <p className="text-[#5a5a89]">Naikkan siswa Kelas A ke Kelas B, atau luluskan siswa Kelas B</p>
                </div>

                {/* Pilih kelas */}
                <Card className="mb-6 rounded-lg border-[#e6e9f5] bg-white p-6 shadow-lg">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                        <Label htmlFor="kelas-select" className="flex items-center gap-2 text-base font-semibold whitespace-nowrap text-[#2d3a8c]">
                            Kelas Asal
                        </Label>
                        <Select
                            value={selected_kelas ? String(selected_kelas.id) : ''}
                            onValueChange={(value) => router.get(route('kenaikan-kelas.index'), { kelas_id: value })}
                        >
                            <SelectTrigger id="kelas-select" className="h-11 w-full border-[#e6e9f5] focus:border-[#4f5bd5] focus:ring-[#4f5bd5] sm:w-[220px]">
                                <SelectValue placeholder="Pilih Kelas" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectGroup>
                                    <SelectLabel>Pilih Kelas</SelectLabel>
                                    {kelas.map((k) => (
                                        <SelectItem key={k.id} value={String(k.id)}>
                                            {namaKelas(k)}
                                        </SelectItem>
                                    ))}
                                </SelectGroup>
                            </SelectContent>
                        </Select>
                    </div>

                    {kelas.length === 0 && <p className="mt-4 text-sm text-[#5a5a89]">Belum ada kelas yang dapat Anda kelola.</p>}
                </Card>

                {selected_kelas && !isTingkatA && !isTingkatB && (
                    <Card className="mb-6 rounded-lg border-amber-200 bg-amber-50 p-6">
                        <div className="flex items-start gap-3 text-amber-800">
                            <Info className="mt-0.5 h-5 w-5 shrink-0" />
                            <p>
                                Tingkat kelas <strong>{namaKelas(selected_kelas)}</strong> belum diatur ke A atau B. Atur tingkat kelasnya di menu Data
                                Kelas terlebih dahulu.
                            </p>
                        </div>
                    </Card>
                )}

                {selected_kelas && (isTingkatA || isTingkatB) && (
                    <Card className="rounded-lg border-[#e6e9f5] bg-white shadow-lg">
                        <CardHeader className="border-b border-[#e6e9f5]">
                            <CardTitle className="flex items-center gap-2 text-xl font-bold text-[#2d3a8c]">
                                <Users className="h-5 w-5" />
                                Siswa Kelas {namaKelas(selected_kelas)}
                                <span className="text-sm font-normal text-[#5a5a89]">
                                    ({selectedIds.length} dari {students.length} dipilih)
                                </span>
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="p-6">
                            {/* Aksi */}
                            <div className="mb-6 flex flex-col gap-4 rounded-lg bg-[#f5f6fa] p-4 lg:flex-row lg:items-end">
                                {isTingkatA ? (
                                    <div className="flex-1 space-y-2">
                                        <Label htmlFor="kelas-tujuan" className="font-semibold text-[#2d3a8c]">
                                            Kelas Tujuan (Kelas B)
                                        </Label>
                                        <Select value={kelasTujuanId} onValueChange={setKelasTujuanId}>
                                            <SelectTrigger id="kelas-tujuan" className="h-11 w-full border-[#e6e9f5] bg-white lg:w-[260px]">
                                                <SelectValue placeholder={kelas_tujuan.length ? 'Pilih Kelas B' : 'Belum ada Kelas B'} />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectGroup>
                                                    <SelectLabel>Kelas B</SelectLabel>
                                                    {kelas_tujuan.map((k) => (
                                                        <SelectItem key={k.id} value={String(k.id)}>
                                                            {namaKelas(k)}
                                                        </SelectItem>
                                                    ))}
                                                </SelectGroup>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                ) : (
                                    <div className="flex-1 space-y-2">
                                        <Label htmlFor="tanggal-lulus" className="font-semibold text-[#2d3a8c]">
                                            Tanggal Lulus
                                        </Label>
                                        <Input
                                            id="tanggal-lulus"
                                            type="date"
                                            value={tanggalLulus}
                                            onChange={(e) => setTanggalLulus(e.target.value)}
                                            className="h-11 w-full border-[#e6e9f5] bg-white lg:w-[260px]"
                                        />
                                    </div>
                                )}

                                <Button
                                    onClick={openConfirm}
                                    disabled={processing || selectedIds.length === 0}
                                    className="h-11 bg-gradient-to-r from-[#2d3a8c] to-[#4f5bd5] text-white hover:opacity-90"
                                >
                                    {isTingkatA ? (
                                        <>
                                            <TrendingUp className="mr-2 h-4 w-4" />
                                            Naikkan ke Kelas B
                                        </>
                                    ) : (
                                        <>
                                            <GraduationCap className="mr-2 h-4 w-4" />
                                            Luluskan
                                        </>
                                    )}
                                </Button>
                            </div>

                            {/* Tabel siswa */}
                            {students.length === 0 ? (
                                <p className="py-8 text-center text-[#5a5a89]">Tidak ada siswa aktif di kelas ini.</p>
                            ) : (
                                <div className="overflow-x-auto rounded-lg border border-[#e6e9f5]">
                                    <Table>
                                        <TableHeader className="bg-gradient-to-r from-[#2d3a8c] to-[#4f5bd5]">
                                            <TableRow className="hover:bg-transparent">
                                                <TableHead className="w-12 text-white">
                                                    <Checkbox
                                                        checked={allSelected ? true : someSelected ? 'indeterminate' : false}
                                                        onCheckedChange={(checked) => toggleAll(checked === true)}
                                                        aria-label="Pilih semua siswa"
                                                        className="border-white data-[state=checked]:bg-white data-[state=checked]:text-[#2d3a8c]"
                                                    />
                                                </TableHead>
                                                <TableHead className="font-bold text-white">Nama</TableHead>
                                                <TableHead className="font-bold text-white">NISN</TableHead>
                                                <TableHead className="font-bold text-white">Jenis Kelamin</TableHead>
                                                <TableHead className="font-bold text-white">Tempat, Tanggal Lahir</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {students.map((student) => {
                                                const checked = selectedIds.includes(student.id);
                                                return (
                                                    <TableRow
                                                        key={student.id}
                                                        className={checked ? 'bg-[#eef0fb]' : 'hover:bg-[#f5f6fa]'}
                                                        onClick={() => toggleOne(student.id, !checked)}
                                                    >
                                                        <TableCell onClick={(e) => e.stopPropagation()}>
                                                            <Checkbox
                                                                checked={checked}
                                                                onCheckedChange={(value) => toggleOne(student.id, value === true)}
                                                                aria-label={`Pilih ${student.nama_siswa}`}
                                                            />
                                                        </TableCell>
                                                        <TableCell className="font-medium text-[#2d3a8c]">{student.nama_siswa}</TableCell>
                                                        <TableCell>{student.nisn}</TableCell>
                                                        <TableCell>{student.jenis_kelamin ?? '-'}</TableCell>
                                                        <TableCell>
                                                            {[student.tempat_lahir, student.tanggal_lahir].filter(Boolean).join(', ') || '-'}
                                                        </TableCell>
                                                    </TableRow>
                                                );
                                            })}
                                        </TableBody>
                                    </Table>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                )}
            </div>

            {/* Dialog konfirmasi */}
            <Dialog open={confirmOpen} onOpenChange={(open) => !processing && setConfirmOpen(open)}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>{isTingkatA ? 'Konfirmasi Naik Kelas' : 'Konfirmasi Kelulusan'}</DialogTitle>
                        <DialogDescription>
                            {isTingkatA
                                ? `${selectedIds.length} siswa akan dipindahkan dari Kelas ${selected_kelas ? namaKelas(selected_kelas) : ''} ke Kelas ${kelasTujuan ? namaKelas(kelasTujuan) : ''}.`
                                : `${selectedIds.length} siswa akan diluluskan dengan tanggal lulus ${tanggalLulus} dan dipindahkan ke Daftar Alumni.`}
                        </DialogDescription>
                    </DialogHeader>
                    <ul className="max-h-48 list-inside list-disc overflow-y-auto text-sm text-[#2d3a8c]">
                        {selectedStudents.map((s) => (
                            <li key={s.id}>{s.nama_siswa}</li>
                        ))}
                    </ul>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setConfirmOpen(false)} disabled={processing}>
                            Batal
                        </Button>
                        <Button onClick={submit} disabled={processing} className="bg-[#2d3a8c] text-white hover:bg-[#4f5bd5]">
                            {processing ? 'Memproses...' : 'Ya, Proses'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </AppLayout>
    );
}
