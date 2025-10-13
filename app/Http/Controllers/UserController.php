<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Models\Teacher;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Inertia\Inertia;

class UserController extends Controller
{
    public function index()
    {
        $gurus = User::where('role', 'guru')->with('teacher')->get();
        return Inertia::render('User/Index', compact('gurus'));
    }

    public function create()
    {
        // Get only teachers who are wali kelas
        $teachers = Teacher::whereHas('classRooms')->with('classRooms')->get();

        // Transform the data to ensure consistent naming
        $teachersArray = $teachers->map(function ($teacher) {
            $teacherArray = $teacher->toArray();
            $teacherArray['classRooms'] = $teacherArray['class_rooms'] ?? [];
            unset($teacherArray['class_rooms']);
            return $teacherArray;
        });
        $teachers = $teachersArray;

        return Inertia::render('User/Create', compact('teachers'));
    }

    public function store(Request $request)
    {
        try {
            $validated = $request->validate([
                'name' => 'required|string|max:255',
                'email' => 'required|string|email|max:255|unique:users',
                'password' => 'required|string|min:8|confirmed',
                'teacher_id' => 'required|exists:teachers,id|unique:users,teacher_id',
            ], [
                'name.required' => 'Nama guru wajib diisi.',
                'name.string' => 'Nama guru harus berupa teks.',
                'name.max' => 'Nama guru maksimal 255 karakter.',
                'email.required' => 'Email wajib diisi.',
                'email.string' => 'Email harus berupa teks.',
                'email.email' => 'Format email tidak valid.',
                'email.max' => 'Email maksimal 255 karakter.',
                'email.unique' => 'Email sudah digunakan.',
                'password.required' => 'Password wajib diisi.',
                'password.string' => 'Password harus berupa teks.',
                'password.min' => 'Password minimal 8 karakter.',
                'password.confirmed' => 'Konfirmasi password tidak cocok.',
                'teacher_id.required' => 'Guru wajib dipilih.',
                'teacher_id.exists' => 'Guru yang dipilih tidak valid.',
                'teacher_id.unique' => 'Guru ini sudah memiliki akun.',
            ]);

            User::create([
                'name' => $validated['name'],
                'email' => $validated['email'],
                'password' => Hash::make($validated['password']),
                'role' => 'guru',
                'teacher_id' => $validated['teacher_id'],
            ]);

            return redirect()->route('user-management.index')->with('message', 'Akun guru berhasil ditambahkan');

        } catch (\Illuminate\Validation\ValidationException $e) {
            return redirect()->back()
                ->withErrors($e->errors())
                ->withInput()
                ->with('error', 'Validasi gagal. Periksa kembali input Anda.');
        } catch (\Illuminate\Database\QueryException $e) {
            return redirect()->back()
                ->withInput()
                ->with('error', 'Terjadi kesalahan database saat menyimpan data guru.');
        } catch (\Exception $e) {
            return redirect()->back()
                ->withInput()
                ->with('error', 'Terjadi kesalahan saat menyimpan data guru. Silakan coba lagi.');
        }
    }

    public function edit(User $user)
    {
        if ($user->role !== 'guru') {
            abort(404);
        }

        // Get only teachers who are wali kelas
        $teachers = Teacher::whereHas('classRooms')->with('classRooms')->get();

        // Transform the data to ensure consistent naming
        $teachersArray = $teachers->map(function ($teacher) {
            $teacherArray = $teacher->toArray();
            $teacherArray['classRooms'] = $teacherArray['class_rooms'] ?? [];
            unset($teacherArray['class_rooms']);
            return $teacherArray;
        });
        $teachers = $teachersArray;

        return Inertia::render('User/Edit', [
            'guru' => $user->load('teacher'),
            'teachers' => $teachers,
        ]);
    }

    public function update(Request $request, User $user)
    {
        if ($user->role !== 'guru') {
            abort(404);
        }

        try {
            $validated = $request->validate([
                'name' => 'required|string|max:255',
                'email' => 'required|string|email|max:255|unique:users,email,' . $user->id,
                'password' => 'nullable|string|min:8|confirmed',
                'teacher_id' => 'required|exists:teachers,id|unique:users,teacher_id,' . $user->id,
            ], [
                'name.required' => 'Nama guru wajib diisi.',
                'name.string' => 'Nama guru harus berupa teks.',
                'name.max' => 'Nama guru maksimal 255 karakter.',
                'email.required' => 'Email wajib diisi.',
                'email.string' => 'Email harus berupa teks.',
                'email.email' => 'Format email tidak valid.',
                'email.max' => 'Email maksimal 255 karakter.',
                'email.unique' => 'Email sudah digunakan.',
                'password.min' => 'Password minimal 8 karakter.',
                'password.confirmed' => 'Konfirmasi password tidak cocok.',
                'teacher_id.required' => 'Guru wajib dipilih.',
                'teacher_id.exists' => 'Guru yang dipilih tidak valid.',
                'teacher_id.unique' => 'Guru ini sudah memiliki akun.',
            ]);

            $updateData = [
                'name' => $validated['name'],
                'email' => $validated['email'],
                'teacher_id' => $validated['teacher_id'],
            ];

            if (!empty($validated['password'])) {
                $updateData['password'] = Hash::make($validated['password']);
            }

            $user->update($updateData);

            return redirect()->route('user-management.index')->with('message', 'Akun guru berhasil diupdate');

        } catch (\Illuminate\Validation\ValidationException $e) {
            return redirect()->back()
                ->withErrors($e->errors())
                ->withInput()
                ->with('error', 'Validasi gagal. Periksa kembali input Anda.');
        } catch (\Illuminate\Database\QueryException $e) {
            return redirect()->back()
                ->withInput()
                ->with('error', 'Terjadi kesalahan database saat mengupdate data guru.');
        } catch (\Exception $e) {
            return redirect()->back()
                ->withInput()
                ->with('error', 'Terjadi kesalahan saat mengupdate data guru. Silakan coba lagi.');
        }
    }

    public function destroy(User $user)
    {
        try {
            if ($user->role !== 'guru') {
                abort(404);
            }

            $user->delete();
            return redirect()->route('user-management.index')->with('message', 'Akun guru berhasil dihapus');

        } catch (\Illuminate\Database\QueryException $e) {
            return redirect()->route('user-management.index')
                ->with('error', 'Terjadi kesalahan database saat menghapus akun guru.');
        } catch (\Exception $e) {
            return redirect()->route('user-management.index')
                ->with('error', 'Terjadi kesalahan saat menghapus akun guru. Silakan coba lagi.');
        }
    }
}
