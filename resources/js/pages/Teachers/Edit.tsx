import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, useForm } from '@inertiajs/react';
import { Select } from '@radix-ui/react-select';
import { CircleAlert, Pencil, UserRound } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';

interface Teacher{
    id: number,
    fhoto: string,
    nama_guru: string,
    nip: string,
    nuptk: string,
    email: string,
    no_telp: string,
    alamat: string,
    mapel: string,
    tanggal_lahir: string,
    tempat_lahir: string,
    jenis_kelamin: string,
    agama: string,
    status_perkawinan: string,
    pendidikan_terakhir: string,
}

interface Props {
    teacher: Teacher
}

export default function Edit({teacher} : Props) {
    const [image, setImage] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const reader = new FileReader();
                reader.onload = (ev) => {
                const result = ev.target?.result as string;
                setImage(result);
                setData('fhoto', result);
                console.log("ev.target?.result", result);
            };
            reader.readAsDataURL(e.target.files[0]);
        }
    };

    const {data, setData, put, processing, errors} = useForm({
        fhoto: teacher.fhoto,
        nama_guru: teacher.nama_guru,
        nip: teacher.nip,
        nuptk: teacher.nuptk,
        email: teacher.email,
        no_telp: teacher.no_telp,
        alamat: teacher.alamat,
        mapel: teacher.mapel,
        tanggal_lahir: teacher.tanggal_lahir,
        tempat_lahir: teacher.tempat_lahir,
        jenis_kelamin: teacher.jenis_kelamin,
        agama: teacher.agama,
        status_perkawinan: teacher.status_perkawinan,
        pendidikan_terakhir: teacher.pendidikan_terakhir,
    });

    const handleUpdate = (e: React.FormEvent) => {
        e.preventDefault();
        put(route('teachers.update', teacher.id))
    }

    useEffect(() => {
        if (Object.keys(errors).length > 0) {
            const firstError = Object.values(errors)[0];
            toast.error(firstError as string);
        }
    }, [errors]);

    return (
        <AppLayout breadcrumbs={[{title: 'Edit Guru', href: `/teachers/${teacher.id}/edit`}]}>
            <Head title="Edit Guru" />
            <div className='w-8/12 p-4'>
                <form onSubmit={handleUpdate} className='space-y-4'>
                    <div className="flex flex-col items-center mb-8 relative z-10">
                        <div className="w-28 h-28 rounded-full bg-[#f5f6fa] border-4 border-[#e6e9f5] flex items-center justify-center overflow-visible relative">
                            {image ? (
                                <img src={image} alt="School" className="w-full h-full object-cover rounded-full" />
                            ) : (
                                <span className="text-[#bdbdbd] text-5xl"><UserRound className='w-14 h-14'></UserRound></span>
                            )}
                            <button
                                type="button"
                                className="absolute bottom-1 right-1 bg-white rounded-full p-1 shadow hover:bg-blue-50 border border-[#e6e9f5] z-20 cursor-pointer"
                                onClick={() => fileInputRef.current?.click()}
                                style={{ zIndex: 20 }}
                            >
                                <Pencil className="w-5 h-5" />
                            </button>
                            <input
                                type="file"
                                accept="image/*"
                                ref={fileInputRef}
                                className="hidden"
                                onChange={handleImageChange}
                            />
                        </div>
                    </div>
                    <div className='gap-1.5'>
                        <Label htmlFor="nama_guru" required>Nama Guru</Label>
                        <Input placeholder="Nama Guru" value={data.nama_guru} onChange={(e) => setData('nama_guru', e.target.value)}></Input>
                    </div>
                    <div className='gap-1.5'>
                        <Label htmlFor="nip">NIP</Label>
                        <Input placeholder="NIP" value={data.nip} onChange={(e) => setData('nip', e.target.value)}></Input>
                    </div>
                    <div className='gap-1.5'>
                        <Label htmlFor="nuptk">NUPTK</Label>
                        <Input placeholder="NUPTK" value={data.nuptk}  onChange={(e) => setData('nuptk', e.target.value)}/>
                    </div>
                    <div className='gap-1.5'>
                        <Label htmlFor="email" required>Email</Label>
                        <Input type='email' placeholder="Email" value={data.email}  onChange={(e) => setData('email', e.target.value)}/>
                    </div>
                    <div className='gap-1.5'>
                        <Label htmlFor="no_telp" required>No Telp</Label>
                        <Input placeholder="No Telp" value={data.no_telp}  onChange={(e) => setData('no_telp', e.target.value)}/>
                    </div>
                     <div className='gap-1.5'>
                        <Label htmlFor="tempat_lahir">Tempat Lahir</Label>
                        <Input placeholder="Tempat Lahir" value={data.tempat_lahir}  onChange={(e) => setData('tempat_lahir', e.target.value)}/>
                    </div>
                    <div className='gap-1.5'>
                        <Label htmlFor="tanggal_lahir">Tanggal Lahir</Label>
                        <Input type='date' placeholder="Tanggal Lahir" value={data.tanggal_lahir}  onChange={(e) => setData('tanggal_lahir', e.target.value)}/>
                    </div>
                    <div className='gap-1.5'>
                        <Label htmlFor="alamat">Alamat</Label>
                        <Textarea placeholder="Alamat" value={data.alamat}  onChange={(e) => setData('alamat', e.target.value)}/>
                    </div>
                    <Button disabled={processing} type="submit" className='w-full mt-7'>Simpan</Button>
                </form>
            </div>
        </AppLayout>
    );
}
