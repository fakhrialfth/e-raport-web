<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

class User extends Authenticatable
{
    /** @use HasFactory<\Database\Factories\UserFactory> */
    use HasFactory, Notifiable;

    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'name',
        'email',
        'password',
        'role',
        'teacher_id',
        'school_id',
    ];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var list<string>
     */
    protected $hidden = [
        'password',
        'remember_token',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
        ];
    }

    /**
     * Check if user is admin
     */
    public function isAdmin(): bool
    {
        return $this->role === 'admin';
    }

    /**
     * Check if user is guru
     */
    public function isGuru(): bool
    {
        return $this->role === 'guru';
    }

    /**
     * Get the school that owns the user
     */
    public function school()
    {
        return $this->belongsTo(School::class);
    }

    /**
     * Get the teacher associated with the user
     */
    public function teacher()
    {
        return $this->belongsTo(Teacher::class);
    }

    /**
     * Get the classes where this user is wali kelas
     */
    public function managedClasses()
    {
        return $this->hasOneThrough(
            ClassRoom::class,
            Teacher::class,
            'id', // Foreign key on teachers table
            'wali_kelas_id', // Foreign key on class_rooms table
            'teacher_id', // Local key on users table
            'id' // Local key on teachers table
        );
    }

    /**
     * Get all classes managed by this user (if guru)
     */
    public function getManagedClasses()
    {
        if ($this->isAdmin()) {
            return ClassRoom::all();
        }

        if ($this->isGuru() && $this->teacher) {
            return ClassRoom::where('wali_kelas_id', $this->teacher->id)->get();
        }

        return collect();
    }
}
