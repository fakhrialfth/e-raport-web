<?php

namespace App\Http\Controllers;

use App\Models\FotoKegiatanSiswa;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Inertia;
use App\Http\Controllers\Traits\HasSchoolScope;

class FotoKegiatanSiswaController extends Controller
{
    use HasSchoolScope;
    /**
     * Store photos for student activity
     */
    public function store(Request $request)
    {
        $request->validate([
            'photos' => 'required|array|max:3',
            'photos.*' => 'required|image|mimes:jpeg,png,jpg|max:2048', // max 2MB each
            'siswa_id' => 'required|exists:students,id',
            'nama_capaian_id' => 'required|exists:capaian_pembelajaran,id',
        ], [
            'photos.required' => 'Foto kegiatan wajib diupload (maksimal 3 foto).',
            'photos.max' => 'Maksimal 3 foto yang dapat diupload.',
            'photos.*.image' => 'File harus berupa gambar.',
            'photos.*.mimes' => 'Format foto harus jpeg, png, atau jpg.',
            'photos.*.max' => 'Ukuran setiap foto maksimal 2MB.',
            'siswa_id.required' => 'ID siswa wajib diisi.',
            'siswa_id.exists' => 'Siswa tidak ditemukan.',
            'nama_capaian_id.required' => 'ID capaian pembelajaran wajib diisi.',
            'nama_capaian_id.exists' => 'Capaian pembelajaran tidak ditemukan.',
        ]);

        $uploadedPhotos = [];
        $photos = $request->file('photos');

        foreach ($photos as $index => $photo) {
            // Generate unique filename
            $filename = 'kegiatan_' . $request->siswa_id . '_' . $request->nama_capaian_id . '_' . ($index + 1) . '_' . time() . '.' . $photo->getClientOriginalExtension();

            // Store photo in dedicated directory
            $path = $photo->storeAs('photos/kegiatan-siswa', $filename, 'public');

            // Get current school_id
            $schoolId = $this->getCurrentSchoolId($request);

            // Save to database
            $fotoKegiatan = FotoKegiatanSiswa::create([
                'siswa_id' => $request->siswa_id,
                'nama_capaian_id' => $request->nama_capaian_id,
                'path' => $path,
                'school_id' => $schoolId,
            ]);

            $uploadedPhotos[] = [
                'id' => $fotoKegiatan->id,
                'path' => $path,
                'foto_url' => $fotoKegiatan->fotoUrl,
            ];
        }

        return response()->json([
            'success' => true,
            'message' => 'Foto kegiatan berhasil diupload',
            'photos' => $uploadedPhotos
        ]);
    }

    /**
     * Get photos for specific student and capaian
     */
    public function show($siswa_id, $nama_capaian_id)
    {
        $photos = FotoKegiatanSiswa::where('siswa_id', $siswa_id)
            ->where('nama_capaian_id', $nama_capaian_id)
            ->get()
            ->map(function ($photo) {
                $photo->foto_url = $photo->fotoUrl;
                return $photo;
            });

        return response()->json([
            'success' => true,
            'photos' => $photos
        ]);
    }

    /**
     * Delete a photo
     */
    public function destroy($id)
    {
        $foto = FotoKegiatanSiswa::findOrFail($id);

        // Delete file from storage
        if ($foto->path) {
            $filePath = storage_path('app/public/' . $foto->path);
            if (file_exists($filePath)) {
                unlink($filePath);
            }
        }

        // Delete from database
        $foto->delete();

        return response()->json([
            'success' => true,
            'message' => 'Foto berhasil dihapus'
        ]);
    }

    /**
     * Bulk delete photos for a student
     */
    public function bulkDelete(Request $request)
    {
        $request->validate([
            'photo_ids' => 'required|array',
            'photo_ids.*' => 'exists:foto_kegiatan_siswas,id',
        ]);

        $deletedCount = 0;
        foreach ($request->photo_ids as $photoId) {
            $foto = FotoKegiatanSiswa::find($photoId);
            if ($foto) {
                // Delete file from storage
                if ($foto->path) {
                    $filePath = storage_path('app/public/' . $foto->path);
                    if (file_exists($filePath)) {
                        unlink($filePath);
                    }
                }
                $foto->delete();
                $deletedCount++;
            }
        }

        return response()->json([
            'success' => true,
            'message' => $deletedCount . ' foto berhasil dihapus'
        ]);
    }
}
