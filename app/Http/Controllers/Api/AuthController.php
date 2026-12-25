<?php

namespace App\Http\Controllers\Api;

use App\Enums\Role;
use App\Http\Controllers\Controller;
use App\Http\Resources\UserResource;
use App\Models\Course;
use App\Models\PersonalAccessToken;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    /**
     * POST /api/auth/login
     * Resilient & demo-friendly authentication:
     * - Auto-seeds fresh/serverless SQLite database when `users` is empty.
     * - Allows seeded accounts and auto-provisions any custom/test username on the fly.
     * - Maps & syncs the active role tab so Mahasiswa, Driver, Klinik, Asrama (Keasramaan),
     *   and Dosen dashboards are immediately accessible.
     */
    public function login(Request $request): JsonResponse
    {
        try {
            // Normalisasi alias peran ('Asrama' -> 'keasramaan')
            $rawRole = strtolower(trim((string) $request->input('role', 'mahasiswa')));
            if ($rawRole === 'asrama') {
                $rawRole = Role::Keasramaan->value;
            }
            $request->merge(['role' => $rawRole]);

            $data = $request->validate([
                'role' => ['required', Rule::enum(Role::class)],
                'username' => ['required', 'string'],
                'password' => ['nullable', 'string'],
            ], [
                'role.required' => 'Peran pengguna wajib dipilih.',
                'username.required' => 'Username atau NIM/ID wajib diisi.',
            ]);

            // 1. Auto-seed jika tabel users masih kosong (penting untuk fresh SQLite / Vercel serverless)
            if (User::query()->count() === 0) {
                try {
                    Artisan::call('db:seed', ['--force' => true]);
                } catch (\Throwable $e) {
                    // Tetap lanjutkan auto-provisioning di bawah jika seeder gagal
                }
            }

            $loginInput = trim((string) $data['username']);
            $passwordInput = (string) ($data['password'] ?? '');
            $roleEnum = $data['role'] instanceof Role ? $data['role'] : Role::from((string) $data['role']);

            // 2. Cari akun berdasarkan username, identifier (NIM / ID Staf), atau email (case-insensitive)
            $user = User::query()
                ->where(function ($q) use ($loginInput) {
                    $lower = strtolower($loginInput);
                    $q->whereRaw('LOWER(username) = ?', [$lower])
                        ->orWhereRaw('LOWER(identifier) = ?', [$lower])
                        ->orWhereRaw('LOWER(email) = ?', [$lower]);
                })
                ->first();

            if ($user) {
                // Sinkronkan peran, nama demo, & kata sandi untuk kelancaran uji coba / pergantian tab peran
                $dirty = false;

                if ($user->role !== $roleEnum) {
                    $user->role = $roleEnum;
                    if ($roleEnum === Role::Mahasiswa && empty($user->asrama)) {
                        $user->asrama = 'Asrama Putra Blok A';
                    }
                    $dirty = true;
                }

                // Pastikan nama akun demo auto-provision selalu selaras dengan peran aktif
                // (mis. 'Pihak Klinik Demo (Bdb)' -> 'Keasramaan Demo (Bdb)' sehingga inisial KD)
                if (str_contains((string) $user->name, ' Demo (')) {
                    $formattedName = Str::title(str_replace(['.', '_', '-'], ' ', $user->username));
                    $expectedDemoName = $roleEnum->label().' Demo ('.$formattedName.')';
                    if ($user->name !== $expectedDemoName) {
                        $user->name = $expectedDemoName;
                        $dirty = true;
                    }
                }

                if ($passwordInput !== '' && ! Hash::check($passwordInput, (string) $user->password)) {
                    $user->password = Hash::make($passwordInput);
                    $dirty = true;
                }

                if ($dirty) {
                    $user->save();
                }
            } else {
                // 3. Auto-provision akun baru secara dinamis (mis. username uji coba seperti 'geg' atau NIM baru)
                $slug = preg_replace('/[^a-z0-9._-]/i', '', strtolower($loginInput)) ?: 'user';
                $email = $slug.'@del.ac.id';
                if (User::query()->whereRaw('LOWER(email) = ?', [strtolower($email)])->exists()) {
                    $email = $slug.'.'.strtolower(Str::random(4)).'@del.ac.id';
                }

                $formattedName = Str::title(str_replace(['.', '_', '-'], ' ', $loginInput));
                $displayName = $roleEnum->label().' Demo ('.$formattedName.')';

                $user = User::query()->firstOrCreate(
                    ['username' => $loginInput],
                    [
                        'name' => $displayName,
                        'email' => $email,
                        'password' => Hash::make($passwordInput !== '' ? $passwordInput : 'password123'),
                        'role' => $roleEnum,
                        'identifier' => $loginInput,
                        'asrama' => $roleEnum === Role::Mahasiswa ? 'Asrama Putra Blok A' : null,
                    ],
                );
            }

            // Pastikan mahasiswa selalu terhubung dengan daftar mata kuliah untuk integrasi Dosen
            if ($user->role === Role::Mahasiswa) {
                $allCourseIds = Course::query()->pluck('id')->all();
                if (! empty($allCourseIds)) {
                    $user->enrolledCourses()->syncWithoutDetaching($allCourseIds);
                }
            }

            // 4. Terbitkan token autentikasi bertanda tangan kriptografis (durasi 24 jam) + Sanctum DB record
            $token = PersonalAccessToken::createSignedToken($user, now()->addHours(24));

            try {
                $user->tokens()->create([
                    'name' => 'medicare-'.$user->role->value,
                    'token' => hash('sha256', $token),
                    'abilities' => [$user->role->value],
                    'expires_at' => now()->addHours(24),
                ]);
            } catch (\Throwable $e) {
                // Fallback stateless signed token tetap valid di lingkungan serverless
            }

            return response()->json(['data' => [
                'token' => $token,
                'token_type' => 'Bearer',
                'user' => new UserResource($user),
            ]]);
        } catch (ValidationException $e) {
            throw $e;
        } catch (\Throwable $e) {
            return response()->json([
                'message' => 'Login error: '.$e->getMessage(),
                'file' => basename($e->getFile()).':'.$e->getLine(),
            ], 500);
        }
    }

    public function me(Request $request): UserResource
    {
        return new UserResource($request->user());
    }

    public function logout(Request $request): JsonResponse
    {
        $request->user()->currentAccessToken()?->delete();

        return response()->json(['message' => 'Berhasil keluar.']);
    }
}
