<?php

namespace App\Helpers;

class PdfHelper
{
    /**
     * Get the correct file system path for images in PDF generation
     */
    public static function getImagePath($filename)
    {
        // Try multiple possible paths for production server
        if (env('APP_ENV') === 'production') {
            $possiblePaths = [
                // Path 1: If Laravel is in a subfolder of public_html
                base_path('../public_html/storage/photos/' . $filename),
                // Path 2: If storage is at the same level as public_html
                base_path('../../public_html/storage/photos/' . $filename),
                // Path 3: If public_html is inside the Laravel project
                public_path('../storage/photos/' . $filename),
                // Path 4: Direct absolute path (customize based on actual server path)
                '/var/www/html/storage/photos/' . $filename,
                '/home/user/public_html/storage/photos/' . $filename,
                // Path 5: Using document root
                $_SERVER['DOCUMENT_ROOT'] . '/storage/photos/' . $filename,
            ];

            // Also try environment variable for custom path
            $customPath = env('PHOTOS_STORAGE_PATH');
            if ($customPath) {
                $possiblePaths[] = $customPath . '/' . $filename;
            }

            foreach ($possiblePaths as $path) {
                if (file_exists($path)) {
                    return $path;
                }
            }
        } else {
            // Local development
            return storage_path('photos/' . $filename);
        }

        return null;
    }

    /** Sisi terpanjang foto di PDF (px). Foto tampil 120-150px, 600px sudah > 300 dpi saat dicetak. */
    private const PDF_IMAGE_MAX_SIZE = 600;

    /** Sisi terpanjang logo (PNG transparan) di PDF (px). Logo tampil 80-180px; transparansi diproses per piksel. */
    private const PDF_LOGO_MAX_SIZE = 400;

    /**
     * Siapkan gambar agar cepat diproses DomPDF.
     *
     * DomPDF memproses gambar dalam ukuran asli di setiap render, dan transparansi PNG diproses
     * per piksel di PHP (sangat lambat). Karena itu:
     *  - gambar > PDF_IMAGE_MAX_SIZE px diperkecil;
     *  - foto ($asPhoto, mis. foto siswa / foto kegiatan) diubah menjadi JPEG berlatar putih
     *    (tanpa transparansi). Logo tetap PNG agar transparansinya terjaga.
     * Hasil disimpan di storage/app/pdf-images sehingga hanya diproses sekali per file
     * (dibuat ulang otomatis jika file diganti). Jika GD tidak ada / gagal, file asli dipakai.
     */
    public static function optimizedImagePath(string $path, bool $asPhoto = false): string
    {
        try {
            $info = @getimagesize($path);
            if (!$info || !extension_loaded('gd')) {
                return $path;
            }

            [$width, $height, $type] = $info;
            $max = $asPhoto || $type !== IMAGETYPE_PNG ? self::PDF_IMAGE_MAX_SIZE : self::PDF_LOGO_MAX_SIZE;
            if (!in_array($type, [IMAGETYPE_JPEG, IMAGETYPE_PNG], true)) {
                return $path;
            }

            $tooBig = max($width, $height) > $max;
            $toJpeg = $asPhoto && $type === IMAGETYPE_PNG;
            if (!$tooBig && !$toJpeg) {
                return $path;
            }

            $outputPng = $type === IMAGETYPE_PNG && !$asPhoto;
            $ext = $outputPng ? 'png' : 'jpg';
            $cacheDir = storage_path('app/pdf-images');
            $cachePath = $cacheDir . '/' . md5($path . '|' . filemtime($path) . '|' . filesize($path) . '|' . $max) . '.' . $ext;

            if (is_file($cachePath)) {
                return $cachePath;
            }

            $source = $type === IMAGETYPE_PNG ? @imagecreatefrompng($path) : @imagecreatefromjpeg($path);
            if (!$source) {
                return $path;
            }

            $scale = $tooBig ? $max / max($width, $height) : 1;
            $newWidth = max(1, (int) round($width * $scale));
            $newHeight = max(1, (int) round($height * $scale));

            $resized = imagecreatetruecolor($newWidth, $newHeight);
            if ($outputPng) {
                // Logo: pertahankan transparansi
                imagealphablending($resized, false);
                imagesavealpha($resized, true);
                imagefill($resized, 0, 0, imagecolorallocatealpha($resized, 0, 0, 0, 127));
            } else {
                // Foto/JPEG: latar putih untuk area transparan
                imagefill($resized, 0, 0, imagecolorallocate($resized, 255, 255, 255));
            }
            imagecopyresampled($resized, $source, 0, 0, 0, 0, $newWidth, $newHeight, $width, $height);

            if (!is_dir($cacheDir)) {
                @mkdir($cacheDir, 0775, true);
            }

            $tmpPath = $cachePath . '.' . uniqid('', true) . '.tmp';
            $saved = $outputPng ? imagepng($resized, $tmpPath, 6) : imagejpeg($resized, $tmpPath, 85);

            imagedestroy($source);
            imagedestroy($resized);

            if ($saved && @rename($tmpPath, $cachePath)) {
                return $cachePath;
            }
            @unlink($tmpPath);
        } catch (\Throwable $e) {
            \Log::warning('Gagal memperkecil gambar untuk PDF: ' . $e->getMessage(), ['path' => $path]);
        }

        return $path;
    }

    /**
     * Check if image exists and return base64 encoded data
     */
    public static function getImageBase64($filename)
    {
        $path = self::getImagePath($filename);

        if ($path && file_exists($path)) {
            // Foto siswa & foto kegiatan tidak butuh transparansi -> JPEG (jauh lebih cepat di DomPDF)
            $asPhoto = str_starts_with((string) $filename, 'kegiatan-siswa/') || str_starts_with((string) $filename, 'students/');
            $path = self::optimizedImagePath($path, $asPhoto);
            $imageData = file_get_contents($path);
            $mimeType = mime_content_type($path);
            $base64 = base64_encode($imageData);

            return [
                'data' => 'data:' . $mimeType . ';base64,' . $base64,
                'type' => explode('/', $mimeType)[1] ?? 'png'
            ];
        }

        return null;
    }

    /**
     * Debug function to check possible paths
     */
    public static function debugImagePaths($filename)
    {
        $debug = [];

        if (env('APP_ENV') === 'production') {
            $paths = [
                'base_path(../public_html/)' => base_path('../public_html/storage/photos/' . $filename),
                'base_path(../../public_html/)' => base_path('../../public_html/storage/photos/' . $filename),
                'public_path(../storage/)' => public_path('../storage/photos/' . $filename),
                'absolute_path' => '/home/user/public_html/storage/photos/' . $filename,
                'document_root' => $_SERVER['DOCUMENT_ROOT'] . '/storage/photos/' . $filename,
            ];

            foreach ($paths as $name => $path) {
                $debug[$name] = [
                    'path' => $path,
                    'exists' => file_exists($path),
                    'readable' => is_readable($path)
                ];
            }
        }

        return $debug;
    }

    /**
     * Pasang callback rapor ke DomPDF (dipanggil sebelum render):
     *  1. kotak ber-class "kotak-tertutup" yang terpotong antar halaman tetap tertutup garis
     *  2. (opsional) catat halaman tiap sub capaian (<span data-sc="...">) ke $halamanSubCapaian
     *     sebagai [id => [halaman_awal, halaman_akhir]] untuk mendeteksi sub capaian terpotong.
     */
    public static function pasangCallbackRaport(\Dompdf\Dompdf $dompdf, ?array &$halamanSubCapaian = null): void
    {
        $callbacks = [self::callbackKotakTertutup()];

        if ($halamanSubCapaian !== null) {
            $callbacks[] = [
                'event' => 'end_frame',
                'f' => function ($frame, $canvas) use (&$halamanSubCapaian) {
                    $node = $frame->get_node();
                    if (!$node instanceof \DOMElement || !$node->hasAttribute('data-sc')) {
                        return;
                    }
                    $id = $node->getAttribute('data-sc');
                    $page = $canvas->get_page_number();
                    $halamanSubCapaian[$id] = isset($halamanSubCapaian[$id])
                        ? [min($halamanSubCapaian[$id][0], $page), max($halamanSubCapaian[$id][1], $page)]
                        : [$page, $page];
                },
            ];
        }

        $dompdf->setCallbacks($callbacks);
    }

    /**
     * Tutup kotak (border) yang terpotong di antara dua halaman.
     *
     * Bawaan DomPDF: saat sebuah kotak terpotong, garis bawah di halaman pertama dan
     * garis atas di halaman berikutnya dihapus, dan garis samping berhenti di akhir isi.
     * Callback ini menambahkan:
     *  - garis samping sampai ujung area halaman + garis bawah (potongan yang berlanjut)
     *  - garis atas (potongan lanjutan di halaman berikutnya)
     */
    private static function callbackKotakTertutup(string $class = 'kotak-tertutup'): array
    {
        return [
            'event' => 'end_frame',
            'f' => function ($frame, $canvas) use ($class) {
                $node = $frame->get_node();
                if (!$node instanceof \DOMElement
                    || !in_array($class, explode(' ', (string) $node->getAttribute('class')), true)) {
                    return;
                }

                $isSplit = $frame->is_split ?? false;        // berlanjut ke halaman berikutnya
                $isSplitOff = $frame->is_split_off ?? false; // lanjutan dari halaman sebelumnya
                if (!$isSplit && !$isSplitOff) {
                    return;
                }

                $style = $frame->get_style();
                [$x, $y, $w, $h] = $frame->get_border_box();
                $color = $style->border_left_color ?: [0, 0, 0];
                $width = max((float) $style->border_left_width, 0.5);
                $half = $width / 2;

                if ($isSplitOff) {
                    // Garis atas di awal halaman baru
                    $canvas->line($x, $y + $half, $x + $w, $y + $half, $color, $width);
                }

                if ($isSplit) {
                    // Batas bawah area isi halaman = tinggi kertas - margin halaman - margin body
                    $bottom = $canvas->get_height() - (float) $frame->get_root()->get_style()->margin_bottom;
                    for ($p = $frame->get_parent(); $p; $p = $p->get_parent()) {
                        if ($p->get_node()->nodeName === 'body') {
                            $bottom -= (float) $p->get_style()->margin_bottom;
                            break;
                        }
                    }
                    $bottom = max($bottom, $y + $h);

                    // Teruskan garis samping sampai ujung halaman, lalu tutup dengan garis bawah
                    $canvas->line($x + $half, $y + $h, $x + $half, $bottom, $color, $width);
                    $canvas->line($x + $w - $half, $y + $h, $x + $w - $half, $bottom, $color, $width);
                    $canvas->line($x, $bottom - $half, $x + $w, $bottom - $half, $color, $width);
                }
            },
        ];
    }
}