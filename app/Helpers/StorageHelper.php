<?php

namespace App\Helpers;

use Illuminate\Support\Facades\Storage;

class StorageHelper
{
    /**
     * Get the correct path for photos based on environment
     */
    public static function getPhotoPath($filename)
    {
        if (env('APP_ENV') === 'production') {
            // In production: public_html/storage/photos
            return base_path('../public_html/storage/photos/' . $filename);
        } else {
            // In local: storage/photos
            return storage_path('photos/' . $filename);
        }
    }

    /**
     * Check if photo file exists
     */
    public static function photoExists($filename)
    {
        if (env('APP_ENV') === 'production') {
            $path = base_path('../public_html/storage/photos/' . $filename);
            return file_exists($path);
        } else {
            return Storage::disk('photos')->exists($filename);
        }
    }

    /**
     * Get photo URL for display
     */
    public static function getPhotoUrl($filename)
    {
        if (env('APP_ENV') === 'production') {
            return env('APP_URL') . '/storage/photos/' . $filename;
        } else {
            return route('files.photos', $filename);
        }
    }
}