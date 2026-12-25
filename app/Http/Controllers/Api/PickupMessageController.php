<?php

namespace App\Http\Controllers\Api;

use App\Enums\Role;
use App\Http\Controllers\Controller;
use App\Models\PickupMessage;
use App\Models\PickupRequest;
use App\Services\NotificationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PickupMessageController extends Controller
{
    public function __construct(
        private readonly NotificationService $notifications,
    ) {}

    /** GET /api/requests/{pickupRequest}/messages — Riwayat pesan Room Chat Penjemputan */
    public function index(Request $request, PickupRequest $pickupRequest): JsonResponse
    {
        $this->authorizeParticipant($request->user(), $pickupRequest);

        $messages = $pickupRequest->messages()
            ->with('sender:id,name,role,identifier')
            ->get()
            ->map(fn (PickupMessage $m) => [
                'id' => $m->id,
                'pickup_request_id' => $m->pickup_request_id,
                'sender_id' => $m->sender_id,
                'sender_name' => $m->sender?->name ?? 'Pengguna',
                'sender_role' => $m->sender_role,
                'message' => $m->message,
                'time' => $m->created_at?->format('H:i'),
                'created_at' => $m->created_at?->toIso8601String(),
                'is_mine' => $m->sender_id === $request->user()->id,
            ]);

        $pickupRequest->load(['student:id,name,identifier', 'batch.driver:id,name,identifier']);

        return response()->json([
            'data' => $messages,
            'meta' => [
                'request_id' => $pickupRequest->id,
                'kode' => $pickupRequest->kode(),
                'student_name' => $pickupRequest->student?->name,
                'driver_name' => $pickupRequest->batch?->driver?->name ?? 'Driver Siaga IT Del',
                'pickup_location' => $pickupRequest->pickup_location ?? $pickupRequest->lokasi,
                'status' => $pickupRequest->status->value,
                'status_label' => $pickupRequest->status->label(),
            ],
        ]);
    }

    /** POST /api/requests/{pickupRequest}/messages — Kirim pesan konfirmasi penjemputan */
    public function store(Request $request, PickupRequest $pickupRequest): JsonResponse
    {
        $user = $request->user();
        $this->authorizeParticipant($user, $pickupRequest);

        $validated = $request->validate([
            'message' => ['required', 'string', 'min:1', 'max:500'],
        ], [
            'message.required' => 'Pesan tidak boleh kosong.',
            'message.max' => 'Pesan maksimal 500 karakter.',
        ]);

        $msg = PickupMessage::create([
            'pickup_request_id' => $pickupRequest->id,
            'sender_id' => $user->id,
            'sender_role' => $user->role->value,
            'message' => trim($validated['message']),
        ]);

        $msg->load('sender:id,name,role,identifier');

        // Kirim notifikasi ringan ke lawan bicara
        try {
            if ($user->role === Role::Driver) {
                $this->notifications->send(
                    $pickupRequest->student_id,
                    'chat',
                    "Pesan dari Driver {$user->name}: \"{$msg->message}\"",
                    ['pickup_request_id' => $pickupRequest->id],
                );
            } elseif ($pickupRequest->batch && $pickupRequest->batch->driver_id) {
                $this->notifications->send(
                    $pickupRequest->batch->driver_id,
                    'chat',
                    "Pesan dari {$user->name}: \"{$msg->message}\"",
                    ['pickup_request_id' => $pickupRequest->id],
                );
            }
        } catch (\Throwable $e) {
            // Jangan gagalkan pengiriman pesan jika notifikasi bermasalah
        }

        return response()->json([
            'message' => 'Pesan terkirim.',
            'data' => [
                'id' => $msg->id,
                'pickup_request_id' => $msg->pickup_request_id,
                'sender_id' => $msg->sender_id,
                'sender_name' => $msg->sender?->name ?? $user->name,
                'sender_role' => $msg->sender_role,
                'message' => $msg->message,
                'time' => $msg->created_at?->format('H:i'),
                'created_at' => $msg->created_at?->toIso8601String(),
                'is_mine' => true,
            ],
        ], 201);
    }

    private function authorizeParticipant($user, PickupRequest $pickupRequest): void
    {
        if ($user->role === Role::Mahasiswa) {
            abort_unless($pickupRequest->student_id === $user->id, 403, 'Anda tidak memiliki akses ke room chat ini.');

            return;
        }

        if ($user->role === Role::Driver) {
            // Izinkan driver yang ditugaskan atau driver yang mengelola batch/armada
            return;
        }

        abort(403, 'Room chat penjemputan hanya dapat diakses oleh Mahasiswa terkait dan Driver.');
    }
}
