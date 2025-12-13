<?php

namespace App\Http\Controllers;

use App\Models\School;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Str;
use App\Http\Controllers\Traits\HasSchoolScope;

class SchoolProfileController extends Controller
{
    use HasSchoolScope;

    public function index(Request $request){
        // Get school based on current user's school_id
        $schoolId = $this->getCurrentSchoolId($request);
        $schoolProfile = School::find($schoolId);

        if ($schoolProfile) {
            $schoolProfile->logo_url = $schoolProfile->logoUrl;
        }
        return Inertia::render('SchoolProfile/Index', compact('schoolProfile'));
    }

    /**
     * Store or update school profile (create if doesn't exist, update if exists)
     */
    public function storeOrUpdate(Request $request)
    {
        $request->validate([
            'logo' => 'nullable|image|mimes:jpeg,png,jpg|max:2048', // max 2MB
            'nama_sekolah' => 'required|string|max:255',
            'npsn' => 'required|string|max:255',
            'email' => 'required|email|max:255',
            'nama_kepala_sekolah' => 'required|string|max:255',
            'nip' => 'nullable|string|max:255',
            'nuptk' => 'nullable|string|max:255',
            'alamat_sekolah' => 'required|string|max:255',
            'desa' => 'required|string|max:255',
            'kecamatan' => 'required|string|max:255',
            'kabupaten' => 'required|string|max:255',
            'provinsi' => 'required|string|max:255',
            'kode_pos' => 'nullable|string|max:10',
            'tahun_ajaran' => 'required|string|max:255',
        ], [
            'logo.image' => 'File harus berupa gambar.',
            'logo.mimes' => 'Format logo harus jpeg, png, atau jpg.',
            'logo.max' => 'Ukuran logo maksimal 2MB.',
            'nama_sekolah.required' => 'Nama sekolah wajib diisi.',
            'nama_sekolah.max' => 'Nama sekolah maksimal 255 karakter.',
            'npsn.required' => 'NPSN wajib diisi.',
            'npsn.max' => 'NPSN maksimal 255 karakter.',
            'email.email' => 'Format email tidak valid.',
            'email.max' => 'Email maksimal 255 karakter.',
            'email.required' => 'Email wajib diisi.',
            'nama_kepala_sekolah.required' => 'Nama kepala sekolah wajib diisi.',
            'nama_kepala_sekolah.max' => 'Nama kepala sekolah maksimal 255 karakter.',
            'alamat_sekolah.required' => 'Alamat sekolah wajib diisi.',
            'alamat_sekolah.max' => 'Alamat sekolah maksimal 255 karakter.',
            'desa.required' => 'Desa wajib diisi.',
            'desa.max' => 'Desa maksimal 255 karakter.',
            'kecamatan.required' => 'Kecamatan wajib diisi.',
            'kecamatan.max' => 'Kecamatan maksimal 255 karakter.',
            'kabupaten.required' => 'Kabupaten wajib diisi.',
            'kabupaten.max' => 'Kabupaten maksimal 255 karakter.',
            'provinsi.required' => 'Provinsi wajib diisi.',
            'provinsi.max' => 'Provinsi maksimal 255 karakter.',
            'kode_pos.max' => 'Kode pos maksimal 10 karakter.',
            'tahun_ajaran.required' => 'Tahun ajaran wajib diisi.',
            'tahun_ajaran.string' => 'Tahun ajaran harus berupa teks.',
            'tahun_ajaran.max' => 'Tahun ajaran maksimal 255 karakter.',
        ]);

        // Handle logo upload
        $logoPath = null;
        if ($request->hasFile('logo')) {
            $logo = $request->file('logo');
            $logoName = 'sekolah_' . Str::random(10) . '_' . time() . '.' . $logo->getClientOriginalExtension();
            $logoPath = $logo->storeAs('photos/school', $logoName, 'public');
        }

        // Get current school based on user's school_id
        $schoolId = $this->getCurrentSchoolId($request);
        $existingProfile = School::find($schoolId);

        if ($existingProfile) {
            // Update existing profile
            // Handle old logo deletion if new logo uploaded
            $finalLogoPath = $existingProfile->logo; // Keep existing logo if no new logo uploaded
            if ($logoPath) {
                // Delete old logo if exists
                if ($existingProfile->logo) {
                    $oldLogoPath = storage_path('app/public/' . $existingProfile->logo);
                    if (file_exists($oldLogoPath)) {
                        unlink($oldLogoPath);
                    }
                }
                $finalLogoPath = $logoPath; // Use new logo
            }

            $existingProfile->update([
                'logo' => $finalLogoPath,
                'nama_sekolah' => $request->input('nama_sekolah'),
                'npsn' => $request->input('npsn'),
                'alamat_sekolah' => $request->input('alamat_sekolah'),
                'tahun_ajaran' => $request->input('tahun_ajaran'),
                'desa' => $request->input('desa'),
                'kecamatan' => $request->input('kecamatan'),
                'kabupaten' => $request->input('kabupaten'),
                'provinsi' => $request->input('provinsi'),
                'kode_pos' => $request->input('kode_pos'),
                'email' => $request->input('email'),
                'nama_kepala_sekolah' => $request->input('nama_kepala_sekolah'),
                'nip' => $request->input('nip'),
                'nuptk' => $request->input('nuptk')
            ]);

            $message = 'Identitas sekolah berhasil diperbarui';
            $schoolProfile = $existingProfile;
        } else {
            // Create new profile
            $schoolProfile = School::create([
                'logo' => $logoPath,
                'nama_sekolah' => $request->input('nama_sekolah'),
                'npsn' => $request->input('npsn'),
                'alamat_sekolah' => $request->input('alamat_sekolah'),
                'tahun_ajaran' => $request->input('tahun_ajaran'),
                'desa' => $request->input('desa'),
                'kecamatan' => $request->input('kecamatan'),
                'kabupaten' => $request->input('kabupaten'),
                'provinsi' => $request->input('provinsi'),
                'kode_pos' => $request->input('kode_pos'),
                'email' => $request->input('email'),
                'nama_kepala_sekolah' => $request->input('nama_kepala_sekolah'),
                'nip' => $request->input('nip'),
                'nuptk' => $request->input('nuptk')
            ]);

            $message = 'Identitas sekolah berhasil ditambahkan';
        }

        // Add logo_url to the updated data
        if ($schoolProfile) {
            $schoolProfile->logo_url = $schoolProfile->logoUrl;
        }

        return redirect()->route('school-profile.index')
            ->with('message', $message)
            ->with('schoolProfile', $schoolProfile);
    }

     public function update(Request $request, SchoolProfile $school_profile){
        $request->validate([
            'logo' => 'nullable|image|mimes:jpeg,png,jpg|max:2048', // max 2MB
            'nama_sekolah' => 'required|string|max:255',
            'npsn' => 'required|string|max:255',
            'alamat_sekolah' => 'required|string|max:255',
            'tahun_ajaran' => 'required|string|max:255',
            'desa' => 'required|string|max:255',
            'kecamatan' => 'required|string|max:255',
            'kabupaten' => 'required|string|max:255',
            'provinsi' => 'required|string|max:255',
            'kode_pos' => 'nullable|string|max:10',
            'email' => 'required|email|max:255',
            'nama_kepala_sekolah' => 'required|string|max:255',
            'nip' => 'nullable|string|max:255',
            'nuptk' => 'nullable|string|max:255'
        ], [
            'logo.image' => 'File harus berupa gambar.',
            'logo.mimes' => 'Format logo harus jpeg, png, atau jpg.',
            'logo.max' => 'Ukuran logo maksimal 2MB.',
            'tahun_ajaran.required' => 'Tahun ajaran wajib diisi.',
            'tahun_ajaran.string' => 'Tahun ajaran harus berupa teks.',
            'tahun_ajaran.max' => 'Tahun ajaran maksimal 255 karakter.',
            'email.email' => 'Format email tidak valid.',
            'email.max' => 'Email maksimal 255 karakter.',
            'nama_kepala_sekolah.max' => 'Nama kepala sekolah maksimal 255 karakter.'
        ]);

        // Handle logo upload
        $logoPath = $school_profile->logo; // Keep existing logo if no new logo uploaded
        if ($request->hasFile('logo')) {
            // Delete old logo if exists
            if ($school_profile->logo) {
                $oldLogoPath = storage_path('app/public/' . $school_profile->logo);
                if (file_exists($oldLogoPath)) {
                    unlink($oldLogoPath);
                }
            }

            // Upload new logo
            $logo = $request->file('logo');
            $logoName = 'sekolah_' . Str::random(10) . '_' . time() . '.' . $logo->getClientOriginalExtension();
            $logoPath = $logo->storeAs('photos/school', $logoName, 'public');
        }

        $school_profile->update([
            'logo' => $logoPath,
            'nama_sekolah' => $request->input('nama_sekolah'),
            'npsn' => $request->input('npsn'),
            'alamat_sekolah' => $request->input('alamat_sekolah'),
            'tahun_ajaran' => $request->input('tahun_ajaran'),
            'desa' => $request->input('desa'),
            'kecamatan' => $request->input('kecamatan'),
            'kabupaten' => $request->input('kabupaten'),
            'provinsi' => $request->input('provinsi'),
            'kode_pos' => $request->input('kode_pos'),
            'email' => $request->input('email'),
            'nama_kepala_sekolah' => $request->input('nama_kepala_sekolah'),
            'nip' => $request->input('nip'),
            'nuptk' => $request->input('nuptk')
        ]);

        // Add logo_url to the updated data
        $school_profile->logo_url = $school_profile->logoUrl;

        return redirect()->route('school-profile.index')
            ->with('message', 'Identitas sekolah berhasil diperbarui')
            ->with('schoolProfile', $school_profile);
    }
}
