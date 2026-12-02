<?php

use App\Models\ClassRoom;
use App\Models\School;
use App\Models\Student;
use App\Models\Teacher;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use PhpOffice\PhpSpreadsheet\Spreadsheet;
use PhpOffice\PhpSpreadsheet\Writer\Xlsx;

const HEADER_IMPORT = ['nama_siswa', 'id_kelas', 'nisn', 'tempat_lahir', 'tanggal_lahir', 'jenis_kelamin', 'anak_ke'];

function excelSiswa(array $rows, array $header = HEADER_IMPORT): UploadedFile
{
    $sheet = (new Spreadsheet())->getActiveSheet();
    $sheet->fromArray($header, null, 'A1');
    foreach ($rows as $i => $row) {
        foreach (array_values($row) as $col => $value) {
            // simpan sebagai teks agar sama seperti input user (mis. NISN berawalan 0)
            $sheet->setCellValueExplicit([$col + 1, $i + 2], $value, \PhpOffice\PhpSpreadsheet\Cell\DataType::TYPE_STRING);
        }
    }

    $path = tempnam(sys_get_temp_dir(), 'siswa') . '.xlsx';
    (new Xlsx($sheet->getParent()))->save($path);

    return new UploadedFile($path, 'siswa.xlsx', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', null, true);
}

beforeEach(function () {
    $this->school = School::create([
        'nama_sekolah' => 'TK Import', 'npsn' => '11111111', 'alamat_sekolah' => '-', 'desa' => '-',
        'kecamatan' => '-', 'kabupaten' => '-', 'provinsi' => '-', 'tahun_ajaran' => '2026/2027', 'is_active' => true,
    ]);
    $guru = Teacher::create(['nama_guru' => 'Guru', 'email' => 'g@x.test', 'no_telp' => '0', 'school_id' => $this->school->id]);
    $this->kelas = ClassRoom::create(['nama_kelas' => 'A', 'sub_kelas' => '1', 'wali_kelas_id' => $guru->id, 'school_id' => $this->school->id]);
    $this->admin = User::factory()->create(['role' => 'admin', 'school_id' => $this->school->id]);
});

test('import berhasil dan format tanggal/jenis kelamin dinormalisasi', function () {
    $file = excelSiswa([
        ['Budi', (string) $this->kelas->id, '0012345678', 'Sukabumi', '5/7/2020', 'L', '1'],
        ['Sari', (string) $this->kelas->id, '0012345679', 'Bogor', '25-12-2019', 'perempuan', ''],
        ['', (string) $this->kelas->id, '', '', '', '', ''], // baris contoh template yang kosong
    ]);

    $this->actingAs($this->admin)
        ->post(route('students.import'), ['file' => $file])
        ->assertSessionHas('message', 'Berhasil mengimport 2 data siswa.');

    $budi = Student::where('nisn', '0012345678')->first();
    expect($budi->tanggal_lahir)->toBe('05/07/2020')
        ->and($budi->jenis_kelamin)->toBe('Laki-laki')
        ->and(Student::where('nisn', '0012345679')->value('jenis_kelamin'))->toBe('Perempuan');
});

test('error import menyebutkan baris dan kolom yang salah, dan tidak ada data tersimpan', function () {
    Student::create([
        'nama_siswa' => 'Lama', 'id_kelas' => $this->kelas->id, 'nisn' => '9999999999',
        'tempat_lahir' => 'X', 'tanggal_lahir' => '01/01/2020', 'school_id' => $this->school->id,
    ]);

    $file = excelSiswa([
        ['Valid', (string) $this->kelas->id, '1000000001', 'Sukabumi', '01/01/2020', '', ''],
        ['Tanpa NISN', (string) $this->kelas->id, '', 'Sukabumi', '01/01/2020', '', ''],
        ['Kelas Salah', '999', '1000000002', 'Sukabumi', '01/01/2020', '', ''],
        ['Tanggal Salah', (string) $this->kelas->id, '1000000003', 'Sukabumi', '31/02/2020', '', ''],
        ['NISN Dobel', (string) $this->kelas->id, '1000000001', 'Sukabumi', '01/01/2020', '', ''],
        ['NISN Huruf', (string) $this->kelas->id, '12AB', '', '01/01/2020', 'X', 'dua'],
        ['NISN Terdaftar', (string) $this->kelas->id, '9999999999', 'Sukabumi', '01/01/2020', '', ''],
    ]);

    $response = $this->actingAs($this->admin)->post(route('students.import'), ['file' => $file]);

    $errors = session('import_errors');
    $response->assertSessionHas('error');

    expect($errors)->toHaveCount(6)
        ->and($errors[0])->toBe('Baris 3 (Tanpa NISN): NISN wajib diisi.')
        ->and($errors[1])->toContain("Baris 4 (Kelas Salah): ID Kelas '999' tidak ditemukan")
        ->and($errors[2])->toContain("Baris 5 (Tanggal Salah): Tanggal Lahir '31/02/2020' tidak valid")
        ->and($errors[3])->toBe("Baris 6 (NISN Dobel): NISN '1000000001' sama dengan NISN di baris 2.")
        ->and($errors[4])->toContain('Baris 7 (NISN Huruf): Tempat Lahir wajib diisi')
        ->and($errors[4])->toContain("NISN '12AB' hanya boleh berisi angka")
        ->and($errors[4])->toContain("Jenis Kelamin 'X' tidak valid")
        ->and($errors[4])->toContain("Anak Ke 'dua' harus berupa angka")
        ->and($errors[5])->toBe("Baris 8 (NISN Terdaftar): NISN '9999999999' sudah terdaftar atas nama Lama.");

    // Semua atau tidak sama sekali: baris valid pun tidak ikut tersimpan
    expect(Student::count())->toBe(1);
});

test('kolom wajib yang hilang di header dilaporkan', function () {
    $file = excelSiswa([['Budi', '1', 'Sukabumi']], ['nama_siswa', 'kelas', 'tempat_lahir']);

    $this->actingAs($this->admin)->post(route('students.import'), ['file' => $file]);

    expect(session('import_errors')[0])
        ->toContain('ID Kelas (id_kelas), NISN (nisn), Tanggal Lahir (tanggal_lahir)');
});

test('id kelas milik sekolah lain ditolak', function () {
    $lain = School::create([
        'nama_sekolah' => 'Lain', 'npsn' => '22222222', 'alamat_sekolah' => '-', 'desa' => '-',
        'kecamatan' => '-', 'kabupaten' => '-', 'provinsi' => '-', 'tahun_ajaran' => '-', 'is_active' => true,
    ]);
    $guruLain = Teacher::create(['nama_guru' => 'G2', 'email' => 'g2@x.test', 'no_telp' => '0', 'school_id' => $lain->id]);
    $kelasLain = ClassRoom::create(['nama_kelas' => 'A', 'sub_kelas' => '1', 'wali_kelas_id' => $guruLain->id, 'school_id' => $lain->id]);

    $file = excelSiswa([['Budi', (string) $kelasLain->id, '1234', 'Sukabumi', '01/01/2020', '', '']]);

    $this->actingAs($this->admin)->post(route('students.import'), ['file' => $file]);

    expect(session('import_errors')[0])->toContain("ID Kelas '{$kelasLain->id}' tidak ditemukan di sekolah Anda")
        ->and(Student::count())->toBe(0);
});
