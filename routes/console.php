<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Log;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

Artisan::command('pdf:logs', function () {
    $logFile = storage_path('logs/laravel.log');
    if (file_exists($logFile)) {
        $logs = file_get_contents($logFile);
        $pdfLogs = [];

        foreach (explode("\n", $logs) as $line) {
            if (strpos($line, 'PDF') !== false) {
                $pdfLogs[] = $line;
            }
        }

        if (!empty($pdfLogs)) {
            $this->info('Recent PDF-related logs:');
            foreach (array_slice($pdfLogs, -20) as $log) {
                $this->line($log);
            }
        } else {
            $this->info('No PDF-related logs found.');
        }
    } else {
        $this->error('Log file not found.');
    }
})->purpose('Show PDF-related logs for debugging');

Artisan::command('pdf:test', function () {
    try {
        $this->info('Testing PDF template compilation...');

        // Test basic template compilation
        $testData = [
            'student' => (object) [
                'nama_siswa' => 'Test Student',
                'nama_panggilan' => 'Test',
                'nis' => '12345',
                'nisn' => '67890',
                'jenis_kelamin' => 'L',
                'tempat_lahir' => 'Test City',
                'tanggal_lahir' => '13/12/2020',
                'agama' => 'Islam',
                'anak_ke' => '1',
                'nama_ayah' => 'Test Father',
                'nama_ibu' => 'Test Mother',
                'no_hp' => '08123456789',
                'pekerjaan_ayah' => 'Test',
                'pekerjaan_ibu' => 'Test',
                'alamat' => 'Test Address',
                'desa' => 'Test',
                'kecamatan' => 'Test',
                'kabupaten' => 'Test',
                'provinsi' => 'Test'
            ],
            'school_profile' => (object) [
                'nama_sekolah' => 'TK Test',
                'npsn' => '12345678',
                'alamat' => 'Test Address',
                'desa' => 'Test',
                'kecamatan' => 'Test',
                'kode_pos' => '12345',
                'kabupaten' => 'Test',
                'provinsi' => 'Test',
                'email' => 'test@test.com',
                'kepala_sekolah' => 'Test Principal'
            ],
            'semester' => (object) [
                'nama_semester' => 'Ganjil 2024'
            ],
            'kelas' => (object) [
                'nama_kelas' => 'Test Class',
                'wali_kelas' => 'Test Teacher'
            ],
            'kehadiran' => (object) [
                'sakit' => 0,
                'izin' => 0,
                'tanpa_keterangan' => 0
            ],
            'capaian_data' => [],
            'tanggal_cetak' => now()->format('d F Y'),
            'tahun_ajaran' => '2024/2025'
        ];

        // Test template rendering
        $html = view('raport.pdf', $testData)->render();
        $this->info('Template compiled successfully! HTML length: ' . strlen($html));

        // Test PDF generation
        $pdf = \Barryvdh\DomPDF\Facade\Pdf::loadHTML($html);
        $pdf->setPaper('A4', 'portrait');

        $this->info('PDF generated successfully!');

        // Save test PDF
        $filename = 'test_pdf_' . time() . '.pdf';
        $pdf->save(storage_path('app/temp/' . $filename));
        $this->info('Test PDF saved to: ' . storage_path('app/temp/' . $filename));

    } catch (\Exception $e) {
        $this->error('PDF test failed: ' . $e->getMessage());
        $this->error('Stack trace: ' . $e->getTraceAsString());
    }
})->purpose('Test PDF generation with sample data');
