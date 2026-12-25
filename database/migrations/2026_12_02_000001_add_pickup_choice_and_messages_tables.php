<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('pickup_requests')) {
            Schema::table('pickup_requests', function (Blueprint $table) {
                if (! Schema::hasColumn('pickup_requests', 'needs_pickup')) {
                    $table->boolean('needs_pickup')->default(true)->after('keluhan');
                }
                if (! Schema::hasColumn('pickup_requests', 'pickup_location')) {
                    $table->string('pickup_location')->nullable()->after('lokasi');
                }
            });
        }

        if (! Schema::hasTable('pickup_messages')) {
            Schema::create('pickup_messages', function (Blueprint $table) {
                $table->id();
                $table->foreignId('pickup_request_id')->constrained('pickup_requests')->cascadeOnDelete();
                $table->foreignId('sender_id')->constrained('users')->cascadeOnDelete();
                $table->string('sender_role', 32);
                $table->text('message');
                $table->timestamps();

                $table->index(['pickup_request_id', 'created_at']);
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('pickup_messages');

        if (Schema::hasTable('pickup_requests')) {
            Schema::table('pickup_requests', function (Blueprint $table) {
                if (Schema::hasColumn('pickup_requests', 'pickup_location')) {
                    $table->dropColumn('pickup_location');
                }
                if (Schema::hasColumn('pickup_requests', 'needs_pickup')) {
                    $table->dropColumn('needs_pickup');
                }
            });
        }
    }
};
