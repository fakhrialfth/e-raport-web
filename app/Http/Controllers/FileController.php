<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Response;

class FileController extends Controller
{
    /**
     * Serve photos from storage (for local development)
     */
    public function showPhoto($path = '')
    {
        // Prevent directory traversal
        $path = str_replace('..', '', $path);

        // Construct full path within photos disk
        $fullPath = $path;

        // Check if file exists in storage
        if (!Storage::disk('photos')->exists($fullPath)) {
            abort(404);
        }

        $file = Storage::disk('photos')->get($fullPath);
        $mimeType = Storage::disk('photos')->mimeType($fullPath);

        return Response::make($file, 200, [
            'Content-Type' => $mimeType,
            'Cache-Control' => 'public, max-age=31536000', // Cache for 1 year
        ]);
    }
}