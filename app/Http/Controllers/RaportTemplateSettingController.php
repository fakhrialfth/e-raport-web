<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\RaportTemplateSetting;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use App\Http\Controllers\Traits\HasSchoolScope;

class RaportTemplateSettingController extends Controller
{
    use HasSchoolScope;
    public function index(Request $request)
    {
        // Get current school_id
        $schoolId = $this->getCurrentSchoolId($request);

        // Get setting for current school
        $setting = RaportTemplateSetting::where('school_id', $schoolId)->first();

        return Inertia::render('Raport/Settings', [
            'setting' => $setting
        ]);
    }

    public function store(Request $request)
    {
        $request->validate([
            'logo_biodata_sekolah' => 'nullable|image|mimes:jpeg,png,jpg,gif|max:2048',
            'logo_kop_kiri' => 'nullable|image|mimes:jpeg,png,jpg,gif|max:2048',
            'logo_kop_kanan' => 'nullable|image|mimes:jpeg,png,jpg,gif|max:2048',
            'judul_kop_surat' => 'nullable|string|max:255',
            'tanggal_penandatanganan' => 'nullable|date',
            'menggunakan_template_background' => 'boolean',
        ]);

        // Get current school_id
        $schoolId = $this->getCurrentSchoolId($request);

        $setting = RaportTemplateSetting::where('school_id', $schoolId)->first();

        $data = $request->except(['logo_biodata_sekolah', 'logo_kop_kiri', 'logo_kop_kanan']);
        $data['school_id'] = $schoolId;

        // Handle file uploads
        if ($request->hasFile('logo_biodata_sekolah')) {
            $file = $request->file('logo_biodata_sekolah');
            $filename = 'logo_biodata_' . uniqid() . '_' . time() . '.' . $file->getClientOriginalExtension();
            $path = $file->storeAs('raport-template', $filename, 'photos');
            $data['logo_biodata_sekolah'] = $path;

            // Delete old file if exists
            if ($setting && $setting->logo_biodata_sekolah) {
                Storage::disk('photos')->delete($setting->logo_biodata_sekolah);
            }
        }

        if ($request->hasFile('logo_kop_kiri')) {
            $file = $request->file('logo_kop_kiri');
            $filename = 'logo_kiri_' . uniqid() . '_' . time() . '.' . $file->getClientOriginalExtension();
            $path = $file->storeAs('raport-template', $filename, 'photos');
            $data['logo_kop_kiri'] = $path;

            // Delete old file if exists
            if ($setting && $setting->logo_kop_kiri) {
                Storage::disk('photos')->delete($setting->logo_kop_kiri);
            }
        }

        if ($request->hasFile('logo_kop_kanan')) {
            $file = $request->file('logo_kop_kanan');
            $filename = 'logo_kanan_' . uniqid() . '_' . time() . '.' . $file->getClientOriginalExtension();
            $path = $file->storeAs('raport-template', $filename, 'photos');
            $data['logo_kop_kanan'] = $path;

            // Delete old file if exists
            if ($setting && $setting->logo_kop_kanan) {
                Storage::disk('photos')->delete($setting->logo_kop_kanan);
            }
        }

        if ($setting) {
            $setting->update($data);
        } else {
            $setting = RaportTemplateSetting::create($data);
        }

        return redirect()->back()->with('success', 'Pengaturan template raport berhasil disimpan!');
    }
}
