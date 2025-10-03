<?php

use App\Http\Controllers\SchoolProfileController;
use App\Http\Controllers\TeacherController;
use App\Http\Controllers\ClassRoomController;
use App\Http\Controllers\StudentController;
use App\Http\Controllers\ProductController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    return Inertia::render('welcome');
})->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    // dashboard
    Route::get('dashboard', function () {
        return Inertia::render('dashboard');
    })->name('dashboard');

    Route::get('/products', [ProductController::class, 'index'])->name('products.index');
    Route::post('/products', [ProductController::class, 'store'])->name('products.store');
    Route::get('/products/create', [ProductController::class, "create"])->name('products.create');
    Route::get('/products/{product}/edit', [ProductController::class, "edit"])->name('products.edit');
    Route::put('/products/{product}', [ProductController::class, "update"])->name('products.update');
    Route::delete('/products/{product}', [ProductController::class, "destroy"])->name('products.destroy');

    // school profile
    Route::get('/school-profile', [SchoolProfileController::class, 'index'])->name('school-profile.index');
    Route::put('/school-profile/{school_profile}', [SchoolProfileController::class, "update"])->name('school-profile.update');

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

require __DIR__.'/settings.php';
require __DIR__.'/auth.php';
