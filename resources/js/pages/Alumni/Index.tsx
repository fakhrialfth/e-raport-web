import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { CalendarDays, GraduationCap, Search, Trash2 } from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';
import { toast } from 'sonner';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Daftar Alumni',
        href: '/alumni',
    },
];

interface Alumni {
    id: number;
    nama_siswa: string;
    nisn: string;
    jenis_kelamin: string | null;
    tempat_lahir: string | null;
    tanggal_lahir: string | null;
    tanggal_lulus: string | null;
    class_room: { id: number; nama_kelas: string; sub_kelas: string } | null;
}

interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

interface Paginated<T> {
    data: T[];
    links: PaginationLink[];
    from: number | null;
    to: number | null;
    total: number;
}

interface Props {
    alumni: Paginated<Alumni>;
    tahun_options: string[];
    filters: {
        tahun: string | null;
        search: string;
    };
}

interface FlashProps {
    flash: {
        message?: string;
        error?: string;
    };
    errors: Record<string, string>;
}

const SEMUA_TAHUN = 'semua';

const formatTanggal = (tanggal: string | null) => {
    if (!tanggal) return '-';
    const date = new Date(`${tanggal}T00:00:00`);
    if (Number.isNaN(date.getTime())) return tanggal;
    return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
};

export default function Index({ alumni, tahun_options, filters }: Props) {
    const { flash, errors } = usePage().props as unknown as FlashProps;

    const [search, setSearch] = useState(filters.search ?? '');
    const [editTarget, setEditTarget] = useState<Alumni | null>(null);
    const [editTanggal, setEditTanggal] = useState('');
    const [hapusTarget, setHapusTarget] = useState<Alumni | null>(null);
    const [processing, setProcessing] = useState(false);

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

    const applyFilters = (next: { tahun?: string | null; search?: string }) => {
        const tahun = next.tahun !== undefined ? next.tahun : filters.tahun;
        const keyword = next.search !== undefined ? next.search : search;

        router.get(
            route('alumni.index'),
            {
                ...(tahun ? { tahun } : {}),
                ...(keyword ? { search: keyword } : {}),
            },
            { preserveState: true, preserveScroll: true },
        );
    };

    const handleSearch = (e: FormEvent) => {
        e.preventDefault();
        applyFilters({ search });
    };

    const openEdit = (item: Alumni) => {
        setEditTarget(item);
        setEditTanggal(item.tanggal_lulus ?? '');
    };

    const requestOptions = (onDone: () => void) => ({
        preserveScroll: true,
        onStart: () => setProcessing(true),
        onFinish: () => {
            setProcessing(false);
            onDone();
        },
    });

    const submitEdit = () => {
        if (!editTarget) return;
        if (!editTanggal) {
            toast.error('Tanggal lulus wajib diisi.');
            return;
        }
        router.put(
            route('alumni.update-tanggal', editTarget.id),
            { tanggal_lulus: editTanggal },
            requestOptions(() => setEditTarget(null)),
        );
    };

    const submitHapus = () => {
        if (!hapusTarget) return;
        router.delete(route('alumni.destroy', hapusTarget.id), requestOptions(() => setHapusTarget(null)));
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Daftar Alumni" />
            <div className="min-h-screen bg-[#f5f6fa] p-6">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="mb-2 text-3xl font-bold text-[#2d3a8c]">Daftar Alumni</h1>
                    <p className="text-[#5a5a89]">Data siswa yang telah lulus dari sekolah</p>
                </div>

                {/* Filter */}
                <Card className="mb-6 rounded-lg border-[#e6e9f5] bg-white p-6 shadow-lg">
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
                        <div className="flex items-center gap-3">
                            <Label htmlFor="tahun-select" className="font-semibold whitespace-nowrap text-[#2d3a8c]">
                                Tahun Lulus
                            </Label>
                            <Select
                                value={filters.tahun ?? SEMUA_TAHUN}
                                onValueChange={(value) => applyFilters({ tahun: value === SEMUA_TAHUN ? null : value })}
                            >
                                <SelectTrigger id="tahun-select" className="h-11 w-[160px] border-[#e6e9f5]">
                                    <SelectValue placeholder="Semua Tahun" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectGroup>
                                        <SelectLabel>Tahun Lulus</SelectLabel>
                                        <SelectItem value={SEMUA_TAHUN}>Semua Tahun</SelectItem>
                                        {tahun_options.map((tahun) => (
                                            <SelectItem key={tahun} value={tahun}>
                                                {tahun}
                                            </SelectItem>
                                        ))}
                                    </SelectGroup>
                                </SelectContent>
                            </Select>
                        </div>

                        <form onSubmit={handleSearch} className="flex flex-1 gap-2">
                            <Input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Cari nama atau NISN..."
                                className="h-11 border-[#e6e9f5]"
                            />
                            <Button type="submit" className="h-11 bg-[#2d3a8c] text-white hover:bg-[#4f5bd5]">
                                <Search className="mr-2 h-4 w-4" />
                                Cari
                            </Button>
                        </form>
                    </div>
                </Card>

                {/* Tabel alumni */}
                <Card className="rounded-lg border-[#e6e9f5] bg-white shadow-lg">
                    <CardHeader className="border-b border-[#e6e9f5]">
                        <CardTitle className="flex items-center gap-2 text-xl font-bold text-[#2d3a8c]">
                            <GraduationCap className="h-5 w-5" />
                            Alumni
                            <span className="text-sm font-normal text-[#5a5a89]">({alumni.total} siswa)</span>
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="p-6">
                        {alumni.data.length === 0 ? (
                            <p className="py-8 text-center text-[#5a5a89]">Belum ada data alumni.</p>
                        ) : (
                            <div className="overflow-x-auto rounded-lg border border-[#e6e9f5]">
                                <Table>
                                    <TableHeader className="bg-gradient-to-r from-[#2d3a8c] to-[#4f5bd5]">
                                        <TableRow className="hover:bg-transparent">
                                            <TableHead className="font-bold text-white">Nama</TableHead>
                                            <TableHead className="font-bold text-white">NISN</TableHead>
                                            <TableHead className="font-bold text-white">Jenis Kelamin</TableHead>
                                            <TableHead className="font-bold text-white">Tempat, Tanggal Lahir</TableHead>
                                            <TableHead className="font-bold text-white">Kelas Terakhir</TableHead>
                                            <TableHead className="font-bold text-white">Tanggal Lulus</TableHead>
                                            <TableHead className="text-center font-bold text-white">Aksi</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {alumni.data.map((item) => (
                                            <TableRow key={item.id} className="hover:bg-[#f5f6fa]">
                                                <TableCell className="font-medium text-[#2d3a8c]">{item.nama_siswa}</TableCell>
                                                <TableCell>{item.nisn}</TableCell>
                                                <TableCell>{item.jenis_kelamin ?? '-'}</TableCell>
                                                <TableCell>{[item.tempat_lahir, item.tanggal_lahir].filter(Boolean).join(', ') || '-'}</TableCell>
                                                <TableCell>
                                                    {item.class_room ? `${item.class_room.nama_kelas}-${item.class_room.sub_kelas}` : '-'}
                                                </TableCell>
                                                <TableCell>{formatTanggal(item.tanggal_lulus)}</TableCell>
                                                <TableCell>
                                                    <div className="flex justify-center gap-2">
                                                        <Button
                                                            size="sm"
                                                            variant="outline"
                                                            onClick={() => openEdit(item)}
                                                            className="border-[#4f5bd5] text-[#2d3a8c] hover:bg-[#eef0fb]"
                                                        >
                                                            <CalendarDays className="mr-1 h-4 w-4" />
                                                            Edit Tanggal
                                                        </Button>
                                                        <Button
                                                            size="sm"
                                                            variant="outline"
                                                            onClick={() => setHapusTarget(item)}
                                                            className="border-red-300 text-red-600 hover:bg-red-50"
                                                        >
                                                            <Trash2 className="mr-1 h-4 w-4" />
                                                            Hapus
                                                        </Button>
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </div>
                        )}

                        {/* Pagination */}
                        {alumni.links.length > 3 && (
                            <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                                <p className="text-sm text-[#5a5a89]">
                                    Menampilkan {alumni.from}-{alumni.to} dari {alumni.total} alumni
                                </p>
                                <div className="flex flex-wrap gap-1">
                                    {alumni.links.map((link, index) => {
                                        const label = link.label.replace('&laquo;', '«').replace('&raquo;', '»');
                                        return link.url ? (
                                            <Link
                                                key={index}
                                                href={link.url}
                                                preserveScroll
                                                className={`rounded-md border px-3 py-1 text-sm ${
                                                    link.active
                                                        ? 'border-[#2d3a8c] bg-[#2d3a8c] text-white'
                                                        : 'border-[#e6e9f5] bg-white text-[#2d3a8c] hover:bg-[#eef0fb]'
                                                }`}
                                            >
                                                {label}
                                            </Link>
                                        ) : (
                                            <span key={index} className="rounded-md border border-[#e6e9f5] px-3 py-1 text-sm text-gray-400">
                                                {label}
                                            </span>
                                        );
                                    })}
                                </div>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>

            {/* Dialog edit tanggal lulus */}
            <Dialog open={editTarget !== null} onOpenChange={(open) => !open && !processing && setEditTarget(null)}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Edit Tanggal Lulus</DialogTitle>
                        <DialogDescription>{editTarget?.nama_siswa}</DialogDescription>
                    </DialogHeader>
                    <div className="space-y-2">
                        <Label htmlFor="edit-tanggal-lulus">Tanggal Lulus</Label>
                        <Input id="edit-tanggal-lulus" type="date" value={editTanggal} onChange={(e) => setEditTanggal(e.target.value)} />
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setEditTarget(null)} disabled={processing}>
                            Batal
                        </Button>
                        <Button onClick={submitEdit} disabled={processing} className="bg-[#2d3a8c] text-white hover:bg-[#4f5bd5]">
                            {processing ? 'Menyimpan...' : 'Simpan'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Dialog hapus alumni */}
            <Dialog open={hapusTarget !== null} onOpenChange={(open) => !open && !processing && setHapusTarget(null)}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Hapus Data Alumni?</DialogTitle>
                        <DialogDescription>
                            Data <strong>{hapusTarget?.nama_siswa}</strong> (NISN {hapusTarget?.nisn}) akan dihapus permanen, termasuk nilai,
                            kehadiran, catatan, dan foto kegiatannya. Tindakan ini tidak dapat dibatalkan.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setHapusTarget(null)} disabled={processing}>
                            Batal
                        </Button>
                        <Button onClick={submitHapus} disabled={processing} className="bg-red-600 text-white hover:bg-red-700">
                            {processing ? 'Menghapus...' : 'Ya, Hapus'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </AppLayout>
    );
}
