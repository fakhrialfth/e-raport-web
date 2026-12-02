<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Traits\ManagesKelasAccess;
use App\Models\Student;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class AlumniController extends Controller
{
    use ManagesKelasAccess;

    /**
     * Daftar alumni (siswa yang sudah lulus).
     */
    public function index(Request $request)
    {
        $tahun = $request->query('tahun');
        $search = trim((string) $request->query('search', ''));

        $baseQuery = $this->alumniQuery($request);

        // Pilihan tahun lulus untuk filter
        $tahunOptions = (clone $baseQuery)
            ->whereNotNull('tanggal_lulus')
            ->pluck('tanggal_lulus')
            ->map(fn ($tanggal) => substr((string) $tanggal, 0, 4))
            ->unique()
            ->sortDesc()
            ->values();

        $alumni = $baseQuery
            ->with('classRoom:id,nama_kelas,sub_kelas')
            ->when($tahun, fn (Builder $q) => $q->whereBetween('tanggal_lulus', ["{$tahun}-01-01", "{$tahun}-12-31"]))
            ->when($search !== '', function (Builder $q) use ($search) {
                $q->where(function (Builder $q) use ($search) {
                    $q->where('nama_siswa', 'like', "%{$search}%")
                        ->orWhere('nisn', 'like', "%{$search}%");
                });
            })
            ->orderByDesc('tanggal_lulus')
            ->orderBy('nama_siswa')
            ->paginate(20, [
                'id', 'nama_siswa', 'nisn', 'jenis_kelamin', 'tempat_lahir',
                'tanggal_lahir', 'id_kelas', 'tanggal_lulus',
            ])
            ->withQueryString();

        return Inertia::render('Alumni/Index', [
            'alumni' => $alumni,
            'tahun_options' => $tahunOptions,
            'filters' => [
                'tahun' => $tahun,
                'search' => $search,
            ],
        ]);
    }

    /**
     * Ubah tanggal lulus alumni.
     */
    public function updateTanggalLulus(Request $request, Student $student)
    {
        $this->authorizeAlumni($request, $student);

        $validated = $request->validate([
            'tanggal_lulus' => 'required|date',
        ], [
            'tanggal_lulus.required' => 'Tanggal lulus wajib diisi.',
            'tanggal_lulus.date' => 'Format tanggal lulus tidak valid.',
        ]);

        $student->update(['tanggal_lulus' => $validated['tanggal_lulus']]);

        return back()->with('message', "Tanggal lulus {$student->nama_siswa} berhasil diperbarui.");
    }

    /**
     * Hapus data alumni secara permanen, beserta nilai, kehadiran, catatan,
     * foto kegiatan (data & file), dan foto siswa.
     */
    public function destroy(Request $request, Student $student)
    {
        $this->authorizeAlumni($request, $student);

        $nama = $student->nama_siswa;

        DB::transaction(function () use ($student) {
            // Hapus lewat model agar file foto kegiatan di storage ikut terhapus
            // (cascade di database tidak menjalankan event model).
            $student->fotoKegiatanSiswas()->get()->each->delete();

            // Nilai, kehadiran, dan catatan terhapus otomatis lewat cascade;
            // foto siswa dihapus oleh event deleting di model Student.
            $student->delete();
        });

        return back()->with('message', "Data alumni {$nama} berhasil dihapus.");
    }

    /**
     * Alumni yang boleh dilihat user: admin = semua alumni di sekolahnya,
     * guru = alumni yang kelas terakhirnya dia wakili.
     */
    private function alumniQuery(Request $request): Builder
    {
        $user = $request->user();

        $query = Student::lulus()->where('school_id', $this->schoolIdFor($user));

        if (!$user->isAdmin()) {
            $query->whereIn('id_kelas', $this->accessibleKelasQuery($user)->select('id'));
        }

        return $query;
    }

    private function authorizeAlumni(Request $request, Student $student): void
    {
        $allowed = $this->alumniQuery($request)->whereKey($student->id)->exists();

        if (!$allowed) {
            abort(403, 'Anda tidak memiliki akses ke data alumni ini.');
        }
    }
}
