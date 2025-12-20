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

    /**
     * Check if image exists and return base64 encoded data
     */
    public static function getImageBase64($filename)
    {
        $path = self::getImagePath($filename);

        if ($path && file_exists($path)) {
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
}