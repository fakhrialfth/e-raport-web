<?php

use App\Http\Controllers\DashboardController;
use App\Http\Controllers\SchoolProfileController;
use App\Http\Controllers\TeacherController;
use App\Http\Controllers\ClassRoomController;
use App\Http\Controllers\StudentController;
use App\Http\Controllers\CapaianPembelajaranController;
use App\Http\Controllers\NilaiSiswaController;
use App\Http\Controllers\AttendanceController;
use App\Http\Controllers\ProductController;
use App\Http\Controllers\RaportController;
use App\Http\Controllers\DebugController;
use App\Http\Controllers\FotoKegiatanSiswaController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\CatatanSiswaController;
use App\Http\Controllers\RaportTemplateSettingController;
use App\Http\Controllers\FileController;
use App\Http\Controllers\KenaikanKelasController;
use App\Http\Controllers\AlumniController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    return Inertia::render('welcome');
})->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    // dashboard
    Route::get('dashboard', [DashboardController::class, 'index'])->name('dashboard');
    Route::get('/csrf-token', function () {
      return response()->json(['token' => csrf_token()]);
    });

    // user management (admin only)
    Route::middleware('admin')->prefix('user-management')->name('user-management.')->group(function () {
        Route::get('/', [UserController::class, 'index'])->name('index');
        Route::get('/create', [UserController::class, 'create'])->name('create');
        Route::post('/', [UserController::class, 'store'])->name('store');
        Route::get('/{user}/edit', [UserController::class, 'edit'])->name('edit');
        Route::put('/{user}', [UserController::class, 'update'])->name('update');
        Route::delete('/{user}', [UserController::class, 'destroy'])->name('destroy');
    });

    // admin only routes
    Route::middleware('admin')->group(function () {
        Route::get('/products', [ProductController::class, 'index'])->name('products.index');
        Route::post('/products', [ProductController::class, 'store'])->name('products.store');
        Route::get('/products/create', [ProductController::class, "create"])->name('products.create');
        Route::get('/products/{product}/edit', [ProductController::class, "edit"])->name('products.edit');
        Route::put('/products/{product}', [ProductController::class, "update"])->name('products.update');
        Route::delete('/products/{product}', [ProductController::class, "destroy"])->name('products.destroy');

        // school profile
        Route::get('/school-profile', [SchoolProfileController::class, 'index'])->name('school-profile.index');
        Route::post('/school-profile', [SchoolProfileController::class, 'storeOrUpdate'])->name('school-profile.store-or-update');

        // teacher management
        Route::get('/teachers', [TeacherController::class, 'index'])->name('teachers.index');
        Route::post('/teachers', [TeacherController::class, 'store'])->name('teachers.store');
        Route::get('/teachers/create', [TeacherController::class, "create"])->name('teachers.create');
        Route::get('/teachers/{teacher}/edit', [TeacherController::class, "edit"])->name('teachers.edit');
        Route::put('/teachers/{teacher}', [TeacherController::class, "update"])->name('teachers.update');
        Route::delete('/teachers/{teacher}', [TeacherController::class, "destroy"])->name('teachers.destroy');

        // class room management
        Route::get('/class-room', [ClassRoomController::class, 'index'])->name('class-room.index');
        Route::post('/class-room', [ClassRoomController::class, 'store'])->name('class-room.store');
        Route::get('/class-room/create', [ClassRoomController::class, "create"])->name('class-room.create');
        Route::get('/class-room/{classRoom}/edit', [ClassRoomController::class, 'edit'])->name('class-room.edit');
        Route::put('/class-room/{classRoom}', [ClassRoomController::class, "update"])->name('class-room.update');
        Route::delete('/class-room/{classRoom}', [ClassRoomController::class, "destroy"])->name('class-room.destroy');

        // student management
        Route::get('/students', [StudentController::class, 'index'])->name('students.index');
        Route::get('/students/{id_kelas}', [StudentController::class, 'byClass'])->name('students.byClass');
        Route::post('/students/import', [StudentController::class, 'import'])->name('students.import');
        Route::get('/students/{student}/edit', [StudentController::class, 'edit'])->name('students.edit');
        Route::put('/students/{student}', [StudentController::class, "update"])->name('students.update');
        Route::delete('/students/{student}', [StudentController::class, "destroy"])->name('students.destroy');
    });

    // routes for both admin and guru
    Route::middleware('guru')->group(function () {
        // capaian pembelajaran management
        Route::get('/capaian-pembelajaran', [CapaianPembelajaranController::class, 'index'])->name('capaian-pembelajaran.index');
        Route::post('/capaian-pembelajaran', [CapaianPembelajaranController::class, 'store'])->name('capaian-pembelajaran.store');
        Route::post('/capaian-pembelajaran/import', [CapaianPembelajaranController::class, 'import'])->name('capaian-pembelajaran.import');
        Route::get('/capaian-pembelajaran/create', [CapaianPembelajaranController::class, "create"])->name('capaian-pembelajaran.create');
        Route::get('/capaian-pembelajaran/{capaianPembelajaran}/edit', [CapaianPembelajaranController::class, 'edit'])->name('capaian-pembelajaran.edit');
        Route::put('/capaian-pembelajaran/{capaianPembelajaran}', [CapaianPembelajaranController::class, "update"])->name('capaian-pembelajaran.update');
        Route::delete('/capaian-pembelajaran/{capaianPembelajaran}', [CapaianPembelajaranController::class, "destroy"])->name('capaian-pembelajaran.destroy');
        // input nilai management
        Route::prefix('nilai-siswa')->group(function () {
            Route::get('/', [NilaiSiswaController::class, 'index'])->name('nilai.index');
            Route::get('/input', [NilaiSiswaController::class, 'input'])->name('nilai.input');
            Route::post('/store', [NilaiSiswaController::class, 'storeOrUpdate'])->name('nilai.store');
            Route::post('/bulk-store', [NilaiSiswaController::class, 'bulkStore'])->name('nilai.bulk-store');
            Route::delete('/{id}', [NilaiSiswaController::class, 'destroy'])->name('nilai.destroy');
        });

        // foto kegiatan siswa management
        Route::prefix('foto-kegiatan-siswa')->group(function () {
            Route::post('/upload', [FotoKegiatanSiswaController::class, 'store'])->name('foto-kegiatan-siswa.upload');
            Route::get('/{siswa_id}/{nama_capaian_id}', [FotoKegiatanSiswaController::class, 'show'])->name('foto-kegiatan-siswa.show');
            Route::delete('/{id}', [FotoKegiatanSiswaController::class, 'destroy'])->name('foto-kegiatan-siswa.destroy');
            Route::post('/bulk-delete', [FotoKegiatanSiswaController::class, 'bulkDelete'])->name('foto-kegiatan-siswa.bulk-delete');
        });

        // attendance management
        Route::prefix('attendance')->group(function () {
            Route::get('/', [AttendanceController::class, 'index'])->name('attendance.index');
            Route::post('/store', [AttendanceController::class, 'storeOrUpdate'])->name('attendance.store');
            Route::post('/bulk-store', [AttendanceController::class, 'bulkStore'])->name('attendance.bulk-store');
            Route::delete('/{id}', [AttendanceController::class, 'destroy'])->name('attendance.destroy');
            Route::get('/{studentId}', [AttendanceController::class, 'show'])->name('attendance.show');
        });

        // catatan siswa management
        Route::prefix('catatan-siswa')->group(function () {
            Route::get('/', [CatatanSiswaController::class, 'index'])->name('catatan-siswa.index');
            Route::post('/bulk-store', [CatatanSiswaController::class, 'bulkStore'])->name('catatan-siswa.bulk-store');
            Route::get('/show', [CatatanSiswaController::class, 'show'])->name('catatan-siswa.show');
            Route::post('/store-or-update', [CatatanSiswaController::class, 'storeOrUpdate'])->name('catatan-siswa.store-or-update');
            Route::delete('/{id}', [CatatanSiswaController::class, 'destroy'])->name('catatan-siswa.destroy');
        });

        // kenaikan kelas (Kelas A -> B) & kelulusan (Kelas B)
        Route::prefix('kenaikan-kelas')->name('kenaikan-kelas.')->group(function () {
            Route::get('/', [KenaikanKelasController::class, 'index'])->name('index');
            Route::post('/naik', [KenaikanKelasController::class, 'naik'])->name('naik');
            Route::post('/lulus', [KenaikanKelasController::class, 'lulus'])->name('lulus');
        });

        // daftar alumni
        Route::prefix('alumni')->name('alumni.')->group(function () {
            Route::get('/', [AlumniController::class, 'index'])->name('index');
            Route::put('/{student}/tanggal-lulus', [AlumniController::class, 'updateTanggalLulus'])->name('update-tanggal');
            Route::delete('/{student}', [AlumniController::class, 'destroy'])->name('destroy');
        });

        // raport management
        Route::prefix('raport')->group(function () {
            Route::get('/', [RaportController::class, 'index'])->name('raport.index');
            Route::get('/settings', [RaportTemplateSettingController::class, 'index'])->name('raport.settings');
            Route::post('/settings', [RaportTemplateSettingController::class, 'store'])->name('raport.settings.store');
            Route::get('/{student_id}/download', [RaportController::class, 'download'])->name('raport.download');
            // Route::get('/{student_id}/download-doc', [RaportController::class, 'downloadDoc'])->name('raport.download-doc');
            Route::get('/{student_id}/preview', [RaportController::class, 'previewPdf'])->name('raport.preview');
            Route::get('/download-all', [RaportController::class, 'downloadAll'])->name('raport.download-all');
        });

        // crf token refresh
        Route::get('/csrf-token', function () {
            return response()->json(['token' => csrf_token()]);
        });
    });

});

// File download routes (outside Inertia middleware)
Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('/students-import/download-format', [StudentController::class, 'downloadFormat'])->name('students.download-format');
    Route::get('/capaian-pembelajaran/download-format', [CapaianPembelajaranController::class, 'downloadFormat'])->name('capaian-pembelajaran.download-format');

    // Route for serving photos in local development
    Route::get('/files/photos/{path}', [FileController::class, 'showPhoto'])
        ->where('path', '.*')
        ->name('files.photos');
});

require __DIR__.'/settings.php';
require __DIR__.'/auth.php';
