<?php

namespace App\Http\Controllers\Traits;

use App\Models\ClassRoom;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;

/**
 * Akses kelas berdasarkan user yang login.
 * school_id selalu diambil dari data user di server (tidak dari input request).
 */
trait ManagesKelasAccess
{
    /**
     * Sekolah milik user. Akun guru lama mungkin belum punya school_id,
     * sehingga dipakai school_id dari data gurunya.
     */
    protected function schoolIdFor(User $user): ?int
    {
        return $user->school_id ?? $user->teacher?->school_id;
    }

    /**
     * Query kelas yang boleh dikelola user:
     * admin = semua kelas di sekolahnya, guru = kelas yang dia wakili.
     */
    protected function accessibleKelasQuery(User $user): Builder
    {
        $query = ClassRoom::query()->where('school_id', $this->schoolIdFor($user));

        if (!$user->isAdmin()) {
            $teacherId = $user->teacher?->id;

            if (!$teacherId) {
                return $query->whereRaw('1 = 0');
            }

            $query->where('wali_kelas_id', $teacherId);
        }

        return $query;
    }

    /**
     * Ambil kelas yang boleh dikelola user, atau 403.
     */
    protected function findAccessibleKelasOrFail(User $user, $kelasId): ClassRoom
    {
        $kelas = $this->accessibleKelasQuery($user)->find($kelasId);

        if (!$kelas) {
            abort(403, 'Anda tidak memiliki akses ke kelas ini.');
        }

        return $kelas;
    }
}
