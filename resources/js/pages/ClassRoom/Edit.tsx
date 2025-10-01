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

interface Kelas{
    id: number,
    nama_kelas: string,
    sub_kelas: string,
    jumlah_siswa: string,
    wali_kelas_id: string
}

interface Teacher {
  id: number;
  nama_guru: string;
}

interface Props {
  kelas: Kelas;
  teachers: Teacher[];
}

export default function Edit({kelas, teachers}: Props) {

    console.log('kelas', kelas);
    
    const {data, setData, put, processing, errors } = useForm({
        nama_kelas: kelas.nama_kelas,
        sub_kelas: kelas.sub_kelas,
        jumlah_siswa: kelas.jumlah_siswa,
        wali_kelas_id: kelas.wali_kelas_id
    });

    const handleUpdate = (e: React.FormEvent) => {
        e.preventDefault();
        put(route('class-room.update', kelas.id))
    }

    useEffect(() => {
        if (Object.keys(errors).length > 0) {
            const firstError = Object.values(errors)[0];
            toast.error(firstError as string);
        }
    }, [errors]);

    return (
        <AppLayout breadcrumbs={[{title: 'Edit Kelas', href: `/class-room/${kelas.id}/edit`}]}>
            <Head title="Edit Kelas" />
            <div className='w-8/12 p-4'>
                <form onSubmit={handleUpdate} className='space-y-4'>
                    <div className='gap-1.5'>
                        <Label htmlFor="nama kelas" required>Nama Kelas</Label>
                        <Input placeholder="Nama Kelas" value={data.nama_kelas} onChange={(e) => setData('nama_kelas', e.target.value)}></Input>
                    </div>
                    <div className='gap-1.5'>
                        <Label htmlFor="sub-kelas" required>Sub-kelas</Label>
                        <Input placeholder="Sub-kelas" value={data.sub_kelas} onChange={(e) => setData('sub_kelas', e.target.value)}></Input>
                    </div>
                    <div className='gap-1.5'>
                        <Label htmlFor="Jumlah Siswa">Jumlah Siswa</Label>
                        <Input disabled placeholder="Jumlah Siswa" value={data.jumlah_siswa}  onChange={(e) => setData('jumlah_siswa', e.target.value)}/>
                    </div>
                    <div className='gap-1.5'>
                        <Label htmlFor="wali kelas" required>Wali Kelas</Label>
                        <Select
                            value={String(data.wali_kelas_id)}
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
                    <Button disabled={processing} type="submit" className='w-full mt-7'>Simpan</Button>
                </form>
            </div>
        </AppLayout>
    );
}
