<?php

namespace App\Providers;

use Illuminate\Support\Facades\URL;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        // Daftarkan model token kustom agar autentikasi token bertahan 24 jam & stateless di Vercel serverless
        \Laravel\Sanctum\Sanctum::usePersonalAccessTokenModel(\App\Models\PersonalAccessToken::class);

        if ($this->app->environment('production') || config('app.env') === 'production') {
            URL::forceScheme('https');
        }

        // Failsafe skema untuk environment SQLite / serverless agar kolom needs_pickup, pickup_location, & pickup_messages selalu tersedia
        try {
            if (\Illuminate\Support\Facades\Schema::hasTable('pickup_requests')) {
                if (! \Illuminate\Support\Facades\Schema::hasColumn('pickup_requests', 'needs_pickup')) {
                    \Illuminate\Support\Facades\Schema::table('pickup_requests', function (\Illuminate\Database\Schema\Blueprint $table) {
                        $table->boolean('needs_pickup')->default(true);
                    });
                }
                if (! \Illuminate\Support\Facades\Schema::hasColumn('pickup_requests', 'pickup_location')) {
                    \Illuminate\Support\Facades\Schema::table('pickup_requests', function (\Illuminate\Database\Schema\Blueprint $table) {
                        $table->string('pickup_location')->nullable();
                    });
                }
            }
            if (! \Illuminate\Support\Facades\Schema::hasTable('pickup_messages')) {
                \Illuminate\Support\Facades\Schema::create('pickup_messages', function (\Illuminate\Database\Schema\Blueprint $table) {
                    $table->id();
                    $table->foreignId('pickup_request_id')->constrained('pickup_requests')->cascadeOnDelete();
                    $table->foreignId('sender_id')->constrained('users')->cascadeOnDelete();
                    $table->string('sender_role', 32);
                    $table->text('message');
                    $table->timestamps();
                });
            }
        } catch (\Throwable $e) {
            // Abaikan saat artisan migrate belum membentuk tabel awal
        }
    }
}
