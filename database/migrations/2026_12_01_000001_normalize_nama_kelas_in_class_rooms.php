<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Normalisasi nama_kelas (tingkat kelas) menjadi "A" atau "B".
     * Contoh: "a", " TK A", "Kelas-B" => "A" / "B".
     * Nilai yang tidak dikenali dibiarkan agar diperbaiki admin lewat form Edit Kelas.
     */
    public function up(): void
    {
        DB::table('class_rooms')->select('id', 'nama_kelas')->orderBy('id')->each(function ($kelas) {
            $nama = strtoupper(trim((string) $kelas->nama_kelas));

            if (preg_match('/(?:^|[\s\-_.])([AB])$/', $nama, $match)) {
                if ($match[1] !== $kelas->nama_kelas) {
                    DB::table('class_rooms')->where('id', $kelas->id)->update(['nama_kelas' => $match[1]]);
                }
            }
        });
    }

    public function down(): void
    {
        // Tidak dapat dikembalikan ke teks asli
    }
};
