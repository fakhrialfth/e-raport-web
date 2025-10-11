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

interface Student{
    id: number,
    // fhoto: string,
    nama_siswa: string,
    id_kelas: string,
    tinggi: string,
    berat: string,
    panggilan: string,
    nisn: string,
    jenis_kelamin: string,
    tempat_lahir: string,
    tanggal_lahir: string,
    agama: string,
    anak_ke: number,
    nama_ayah: string,
    nama_ibu: string,
    no_hp: string,
    pekerjaan_ayah: string,
    pekerjaan_ibu: string,
    alamat: string,
    desa: string,
    kecamatan: string,
    kabupaten: string,
    provinsi: string,
}

interface Kelas {
    id: number,
    nama_kelas: string,
    sub_kelas: string
}

interface Props {
    student: Student,
    kelas: Kelas[]
}

export default function Edit({student, kelas} : Props) {
    const [image, setImage] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const reader = new FileReader();
                reader.onload = (ev) => {
                const result = ev.target?.result as string;
                setImage(result);
                // setData('fhoto', result);
            };
            reader.readAsDataURL(e.target.files[0]);
        }
    };

    const {data, setData, put, processing, errors} = useForm({
        // fhoto: student.fhoto,
        nama_siswa: student.nama_siswa,
        id_kelas: student.id_kelas,
        tinggi: student.tinggi,
        berat: student.berat,
        panggilan: student.panggilan,
        nisn: student.nisn,
        jenis_kelamin: student.jenis_kelamin,
        tempat_lahir: student.tempat_lahir,
        tanggal_lahir: student.tanggal_lahir,
        agama: student.agama,
        anak_ke: student.anak_ke,
        nama_ayah: student.nama_ayah,
        nama_ibu: student.nama_ibu,
        no_hp: student.no_hp,
        pekerjaan_ayah: student.pekerjaan_ayah,
        pekerjaan_ibu: student.pekerjaan_ibu,
        alamat: student.alamat,
        desa: student.desa,
        kecamatan: student.kecamatan,
        kabupaten: student.kabupaten,
        provinsi: student.provinsi,
    });

    const handleUpdate = (e: React.FormEvent) => {
        e.preventDefault();
        put(route('students.update', student.id))
    }

    useEffect(() => {
        if (Object.keys(errors).length > 0) {
            const firstError = Object.values(errors)[0];
            toast.error(firstError as string);
        }
    }, [errors]);

    return (
        <AppLayout breadcrumbs={[{title: 'Edit Siswa', href: `/students/${student.id}/edit`}]}>
            <Head title="Edit Siswa" />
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
                        <Label htmlFor="nama_guru">Nama Siswa</Label>
                        <Input placeholder="Nama Siswa" value={data.nama_siswa} onChange={(e) => setData('nama_siswa', e.target.value)}></Input>
                    </div>
                    <div className='gap-1.5'>
                        <Label htmlFor="wali kelas">Kelas</Label>
                        <Select
                            value={String(data.id_kelas)}
                            onValueChange={(value) => setData('id_kelas', value)}
                        >
                            <SelectTrigger>
                                <SelectValue placeholder="Pilih Kelas" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectGroup>
                                    <SelectLabel>Kelas</SelectLabel>
                                    {kelas.map((data) => (
                                        <SelectItem key={data.id} value={String(data.id)}>
                                            {`${data.nama_kelas}-${data.sub_kelas}`}
                                        </SelectItem>
                                    ))}
                                </SelectGroup>
                            </SelectContent>
                        </Select>
                    </div>
                    <div className='gap-1.5'>
                        <Label htmlFor="nisn">NISN</Label>
                        <Input placeholder="NISN" value={data.nisn} onChange={(e) => setData('nisn', e.target.value)}></Input>
                    </div>
                    <div className='gap-1.5'>
                        <Label htmlFor="tinggi">Tinggi</Label>
                        <Input placeholder="Tinggi" value={data.tinggi}  onChange={(e) => setData('tinggi', e.target.value)}/>
                    </div>
                    <div className='gap-1.5'>
                        <Label htmlFor="berat">Berat</Label>
                        <Input type='berat' placeholder="Berat" value={data.berat}  onChange={(e) => setData('berat', e.target.value)}/>
                    </div>
                    <div className='gap-1.5'>
                        <Label htmlFor="panggilan">Panggilan</Label>
                        <Input placeholder="Panggilan" value={data.panggilan}  onChange={(e) => setData('panggilan', e.target.value)}/>
                    </div>
                     <div className='gap-1.5'>
                        <Label htmlFor="jenis_kelamin">Jenis Kelamin</Label>
                        <Select value={data.jenis_kelamin} onValueChange={(value) => setData('jenis_kelamin', value)}>
                            <SelectTrigger>
                                <SelectValue placeholder="Pilih Jenis Kelamin" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectGroup>
                                    <SelectLabel>Jenis Kelamin</SelectLabel>
                                    <SelectItem value="Laki-laki">Laki-laki</SelectItem>
                                    <SelectItem value="Perempuan">Perempuan</SelectItem>
                                </SelectGroup>
                            </SelectContent>
                        </Select>
                    </div>
                    <div className='gap-1.5'>
                        <Label htmlFor="tanggal_lahir">Tanggal Lahir</Label>
                        <Input placeholder="Tanggal Lahir" value={data.tanggal_lahir}  onChange={(e) => setData('tanggal_lahir', e.target.value)}/>
                    </div>
                    <div className='gap-1.5'>
                        <Label htmlFor="tempat_lahir">Tempat Lahir</Label>
                        <Input placeholder="Tempat Lahir" value={data.tempat_lahir}  onChange={(e) => setData('tempat_lahir', e.target.value)}/>
                    </div>
                    <div className='gap-1.5'>
                        <Label htmlFor="agama">Agama</Label>
                        <Input placeholder="Agama" value={data.agama}  onChange={(e) => setData('agama', e.target.value)}/>
                    </div>
                    <div className='gap-1.5'>
                        <Label htmlFor="anak_ke">Anak Ke</Label>
                        <Input placeholder="Anak Ke" value={data.anak_ke}  onChange={(e) => setData('anak_ke', Number(e.target.value))}/>
                    </div>
                    <div className='gap-1.5'>
                        <Label htmlFor="nama_ayah">Nama Ayah</Label>
                        <Input placeholder="Nama Ayah" value={data.nama_ayah}  onChange={(e) => setData('nama_ayah', e.target.value)}/>
                    </div>
                    <div className='gap-1.5'>
                        <Label htmlFor="nama_ibu">Nama Ibu</Label>
                        <Input placeholder="Nama Ibu" value={data.nama_ibu}  onChange={(e) => setData('nama_ibu', e.target.value)}/>
                    </div>
                    <div className='gap-1.5'>
                        <Label htmlFor="no_hp">No HP</Label>
                        <Input placeholder="No HP" value={data.no_hp}  onChange={(e) => setData('no_hp', e.target.value)}/>
                    </div>
                    <div className='gap-1.5'>
                        <Label htmlFor="pekerjaan_ayah">Pekerjaan Ayah</Label>
                        <Input placeholder="Pekerjaan Ayah" value={data.pekerjaan_ayah}  onChange={(e) => setData('pekerjaan_ayah', e.target.value)}/>
                    </div>
                    <div className='gap-1.5'>
                        <Label htmlFor="pekerjaan_ibu">Pekerjaan Ibu</Label>
                        <Input placeholder="Pekerjaan Ibu" value={data.pekerjaan_ibu}  onChange={(e) => setData('pekerjaan_ibu', e.target.value)}/>
                    </div>
                     <div className='gap-1.5'>
                        <Label htmlFor="alamat">Alamat</Label>
                        <Textarea placeholder="Alamat" value={data.alamat}  onChange={(e) => setData('alamat', e.target.value)}/>
                    </div>
                    <div className='gap-1.5'>
                        <Label htmlFor="desa">Desa</Label>
                        <Input placeholder="Desa" value={data.desa}  onChange={(e) => setData('desa', e.target.value)}/>
                    </div>
                    <div className='gap-1.5'>
                        <Label htmlFor="kecamatan">Kecamatan</Label>
                        <Input placeholder="Kecamatan" value={data.kecamatan}  onChange={(e) => setData('kecamatan', e.target.value)}/>
                    </div>
                    <div className='gap-1.5'>
                        <Label htmlFor="kabupaten">Kabupaten</Label>
                        <Input placeholder="Kabupaten" value={data.kabupaten}  onChange={(e) => setData('kabupaten', e.target.value)}/>
                    </div>
                    <div className='gap-1.5'>
                        <Label htmlFor="provinsi">Provinsi</Label>
                        <Input placeholder="Provinsi" value={data.provinsi}  onChange={(e) => setData('provinsi', e.target.value)}/>
                    </div>
                   
                    <Button disabled={processing} type="submit" className='w-full mt-7'>Simpan</Button>
                </form>
            </div>
        </AppLayout>
    );
}
