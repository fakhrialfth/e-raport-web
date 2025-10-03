import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, useForm } from '@inertiajs/react';
import { CircleAlert } from 'lucide-react';
import { useEffect } from 'react';
import { toast } from 'sonner';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Buat Kelas Baru',
        href: '/class-room/create',
    },
];

export default function Index({ teachers }: { teachers: { id: number, nama_guru: string }[] }) {

    const {data, setData, post, processing, errors } = useForm({
        nama_kelas: '',
        sub_kelas: '',
        jumlah_siswa: '',
        wali_kelas_id: ''
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('class-room.store'));
    }

    useEffect(() => {
        if (Object.keys(errors).length > 0) {
            const firstError = Object.values(errors)[0];
            toast.error(firstError as string);
        }
    }, [errors]);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Buat Kelas Baru" />
            <div className='w-8/12 p-4'>
                <form onSubmit={handleSubmit} className='space-y-4'>

                    <div className='gap-1.5'>
                        <Label htmlFor="nama_kelas" required>Nama Kelas</Label>
                        <Input placeholder="Nama Kelas" value={data.nama_kelas} onChange={(e) => setData('nama_kelas', e.target.value)}></Input>
                    </div>
                    <div className='gap-1.5'>
                        <Label htmlFor="sub_kelas" required>Sub-kelas</Label>
                        <Input placeholder="Sub-kelas" value={data.sub_kelas} onChange={(e) => setData('sub_kelas', e.target.value)}></Input>
                    </div>
                    <div className='gap-1.5'>
                        <Label htmlFor="jumlah_siswa">Jumlah Siswa</Label>
                        <Input disabled placeholder="Jumlah Siswa" value={data.jumlah_siswa} onChange={(e) => setData('jumlah_siswa', e.target.value)}/>
                    </div>
                    <div className='gap-1.5'>
                        <Label htmlFor="wali_kelas_id" required>Wali Kelas</Label>
                        <Select
                            value={data.wali_kelas_id}
                            onValueChange={(value) => setData('wali_kelas_id', value)}
                        >
                            <SelectTrigger>
                                <SelectValue placeholder="Pilih Wali Kelas" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectGroup>
                                    <SelectLabel>Wali Kelas</SelectLabel>
                                    {teachers.map((teacher) => (
                                        <SelectItem key={teacher.id} value={String(teacher.id)}>
                                            {teacher.nama_guru}
                                        </SelectItem>
                                    ))}
                                </SelectGroup>
                            </SelectContent>
                        </Select>
                    </div>
                    <Button disabled={processing} type="submit" className='w-full mt-7'>Tambah Kelas</Button>
                </form>
            </div>
        </AppLayout>
    );
}
