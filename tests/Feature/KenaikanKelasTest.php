<?php

use App\Models\ClassRoom;
use App\Models\Kehadiran;
use App\Models\School;
use App\Models\Student;
use App\Models\Teacher;
use App\Models\User;
use Illuminate\Support\Facades\DB;

function buatSekolah(string $nama = 'TK Uji'): School
{
    return School::create([
        'nama_sekolah' => $nama,
        'npsn' => (string) fake()->unique()->numerify('########'),
        'alamat_sekolah' => 'Jl. Uji',
        'desa' => 'Desa',
        'kecamatan' => 'Kecamatan',
        'kabupaten' => 'Kabupaten',
        'provinsi' => 'Provinsi',
        'tahun_ajaran' => '2026/2027',
        'is_active' => true,
    ]);
}

function buatGuru(School $school): Teacher
{
    return Teacher::create([
        'nama_guru' => fake()->name(),
        'email' => fake()->unique()->safeEmail(),
        'no_telp' => '08123456789',
        'school_id' => $school->id,
    ]);
}

function buatKelas(School $school, Teacher $wali, string $tingkat, string $sub = '1'): ClassRoom
{
    return ClassRoom::create([
        'nama_kelas' => $tingkat,
        'sub_kelas' => $sub,
        'wali_kelas_id' => $wali->id,
        'school_id' => $school->id,
    ]);
}

function buatSiswa(ClassRoom $kelas): Student
{
    return Student::create([
        'nama_siswa' => fake()->name(),
        'id_kelas' => $kelas->id,
        'nisn' => (string) fake()->unique()->numerify('##########'),
        'tempat_lahir' => 'Sukabumi',
        'tanggal_lahir' => '2020-01-01',
        'school_id' => $kelas->school_id,
    ]);
}

beforeEach(function () {
    $this->school = buatSekolah();
    $this->guruA = buatGuru($this->school);
    $this->guruB = buatGuru($this->school);
    $this->kelasA = buatKelas($this->school, $this->guruA, 'A');
    $this->kelasB = buatKelas($this->school, $this->guruB, 'B');

    $this->admin = User::factory()->create(['role' => 'admin', 'school_id' => $this->school->id]);
    $this->userGuruA = User::factory()->create([
        'role' => 'guru',
        'school_id' => $this->school->id,
        'teacher_id' => $this->guruA->id,
    ]);
});

test('admin dapat menaikkan siswa dari kelas A ke kelas B', function () {
    $siswa = buatSiswa($this->kelasA);
    $tetap = buatSiswa($this->kelasA);

    $this->actingAs($this->admin)
        ->post(route('kenaikan-kelas.naik'), [
            'kelas_asal_id' => $this->kelasA->id,
            'kelas_tujuan_id' => $this->kelasB->id,
            'student_ids' => [$siswa->id],
        ])
        ->assertRedirect()
        ->assertSessionHas('message');

    expect($siswa->fresh()->id_kelas)->toBe($this->kelasB->id)
        ->and($tetap->fresh()->id_kelas)->toBe($this->kelasA->id);
});

test('naik kelas ditolak jika kelas asal bukan kelas A', function () {
    $kelasB2 = buatKelas($this->school, $this->guruB, 'B', '2');
    $siswa = buatSiswa($this->kelasB);

    $this->actingAs($this->admin)
        ->post(route('kenaikan-kelas.naik'), [
            'kelas_asal_id' => $this->kelasB->id,
            'kelas_tujuan_id' => $kelasB2->id,
            'student_ids' => [$siswa->id],
        ])
        ->assertSessionHas('error');

    expect($siswa->fresh()->id_kelas)->toBe($this->kelasB->id);
});

test('kelulusan ditolak untuk siswa kelas A', function () {
    $siswa = buatSiswa($this->kelasA);

    $this->actingAs($this->admin)
        ->post(route('kenaikan-kelas.lulus'), [
            'kelas_id' => $this->kelasA->id,
            'tanggal_lulus' => '2027-06-20',
            'student_ids' => [$siswa->id],
        ])
        ->assertSessionHas('error');

    expect($siswa->fresh()->status)->toBe(Student::STATUS_AKTIF);
});

test('kelas tujuan dari sekolah lain ditolak', function () {
    $sekolahLain = buatSekolah('TK Lain');
    $kelasLain = buatKelas($sekolahLain, buatGuru($sekolahLain), 'B');
    $siswa = buatSiswa($this->kelasA);

    $this->actingAs($this->admin)
        ->post(route('kenaikan-kelas.naik'), [
            'kelas_asal_id' => $this->kelasA->id,
            'kelas_tujuan_id' => $kelasLain->id,
            'student_ids' => [$siswa->id],
        ])
        ->assertSessionHas('error');

    expect($siswa->fresh()->id_kelas)->toBe($this->kelasA->id);
});

test('siswa dari kelas lain tidak ikut diproses', function () {
    $siswaB = buatSiswa($this->kelasB);

    $this->actingAs($this->admin)
        ->post(route('kenaikan-kelas.naik'), [
            'kelas_asal_id' => $this->kelasA->id,
            'kelas_tujuan_id' => $this->kelasB->id,
            'student_ids' => [$siswaB->id],
        ])
        ->assertSessionHas('error');
});

test('guru wali kelas dapat menaikkan siswa di kelasnya', function () {
    $siswa = buatSiswa($this->kelasA);

    $this->actingAs($this->userGuruA)
        ->post(route('kenaikan-kelas.naik'), [
            'kelas_asal_id' => $this->kelasA->id,
            'kelas_tujuan_id' => $this->kelasB->id,
            'student_ids' => [$siswa->id],
        ])
        ->assertSessionHas('message');

    expect($siswa->fresh()->id_kelas)->toBe($this->kelasB->id);
});

test('guru tidak dapat memproses kelas yang bukan miliknya', function () {
    $siswa = buatSiswa($this->kelasB);

    $this->actingAs($this->userGuruA)
        ->post(route('kenaikan-kelas.lulus'), [
            'kelas_id' => $this->kelasB->id,
            'tanggal_lulus' => '2027-06-20',
            'student_ids' => [$siswa->id],
        ])
        ->assertForbidden();

    $this->actingAs($this->userGuruA)
        ->get(route('kenaikan-kelas.index', ['kelas_id' => $this->kelasB->id]))
        ->assertForbidden();

    expect($siswa->fresh()->status)->toBe(Student::STATUS_AKTIF);
});

test('siswa yang lulus pindah ke daftar alumni dan hilang dari daftar siswa', function () {
    $siswa = buatSiswa($this->kelasB);

    $this->actingAs($this->admin)
        ->post(route('kenaikan-kelas.lulus'), [
            'kelas_id' => $this->kelasB->id,
            'tanggal_lulus' => '2027-06-20',
            'student_ids' => [$siswa->id],
        ])
        ->assertSessionHas('message');

    $siswa->refresh();
    expect($siswa->status)->toBe(Student::STATUS_LULUS)
        ->and($siswa->tanggal_lulus->toDateString())->toBe('2027-06-20');

    $this->actingAs($this->admin)
        ->get(route('students.index', ['id_kelas' => $this->kelasB->id]))
        ->assertInertia(fn ($page) => $page->component('Students/Index')->has('students', 0));

    $this->actingAs($this->admin)
        ->get(route('alumni.index'))
        ->assertInertia(fn ($page) => $page
            ->component('Alumni/Index')
            ->has('alumni.data', 1)
            ->where('alumni.data.0.id', $siswa->id)
            ->where('tahun_options', ['2027']));
});

test('tanggal lulus alumni dapat diedit', function () {
    $siswa = buatSiswa($this->kelasB);
    $siswa->update(['status' => Student::STATUS_LULUS, 'tanggal_lulus' => '2027-06-20']);

    $this->actingAs($this->admin)
        ->put(route('alumni.update-tanggal', $siswa), ['tanggal_lulus' => '2027-07-01'])
        ->assertSessionHas('message');

    expect($siswa->fresh()->tanggal_lulus->toDateString())->toBe('2027-07-01');
});

test('alumni dapat dihapus beserta data terkaitnya', function () {
    $siswa = buatSiswa($this->kelasB);
    $siswa->update(['status' => Student::STATUS_LULUS, 'tanggal_lulus' => '2027-06-20']);

    $semesterId = DB::table('semesters')->insertGetId([
        'nama_semester' => 'Ganjil', 'created_at' => now(), 'updated_at' => now(),
    ]);
    Kehadiran::create([
        'student_id' => $siswa->id,
        'kelas_id' => $this->kelasB->id,
        'semester_id' => $semesterId,
        'school_id' => $this->school->id,
    ]);

    $this->actingAs($this->admin)
        ->delete(route('alumni.destroy', $siswa))
        ->assertSessionHas('message');

    expect(Student::find($siswa->id))->toBeNull()
        ->and(Kehadiran::where('student_id', $siswa->id)->count())->toBe(0);
});

test('siswa aktif tidak dapat dihapus lewat menu alumni', function () {
    $siswa = buatSiswa($this->kelasB);

    $this->actingAs($this->admin)
        ->delete(route('alumni.destroy', $siswa))
        ->assertForbidden();

    expect(Student::find($siswa->id))->not->toBeNull();
});

test('admin sekolah lain tidak dapat menghapus alumni', function () {
    $siswa = buatSiswa($this->kelasB);
    $siswa->update(['status' => Student::STATUS_LULUS, 'tanggal_lulus' => '2027-06-20']);

    $sekolahLain = buatSekolah('TK Lain');
    $adminLain = User::factory()->create(['role' => 'admin', 'school_id' => $sekolahLain->id]);

    $this->actingAs($adminLain)
        ->delete(route('alumni.destroy', $siswa))
        ->assertForbidden();

    expect(Student::find($siswa->id))->not->toBeNull();
});
