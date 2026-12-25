<?php

namespace App\Http\Resources;

use App\Enums\RequestStatus;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin \App\Models\PickupRequest */
class PickupRequestResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $batch = $this->relationLoaded('batch') ? $this->batch : null;
        $needsPickup = $this->needs_pickup === null ? true : (bool) $this->needs_pickup;
        $pickupLocation = $needsPickup
            ? ($this->pickup_location ?: $this->lokasi)
            : null;

        return [
            'id' => $this->id,
            'kode' => $this->kode(),
            'nim' => $this->whenLoaded('student', fn () => $this->student->identifier),
            'nama' => $this->whenLoaded('student', fn () => $this->student->name),
            'asrama' => $this->whenLoaded('student', fn () => $this->student->asrama),
            'keluhan' => $this->keluhan,
            'needs_pickup' => $needsPickup,
            'pickup_location' => $pickupLocation,
            'lokasi' => $needsPickup ? ($pickupLocation ?: $this->lokasi) : 'Datang Mandiri ke Klinik',
            'waktu' => $this->requested_at->format('H:i'),
            'tanggal' => $this->requested_at->translatedFormat('d M Y'),
            'nomor_antrean' => $this->nomor_antrean,
            'nomor_antrean_label' => $this->antreanLabel(),
            'status' => $this->status->value,
            'status_label' => $this->status->label(),
            'can_cancel' => $this->status->isCancellable(),
            'batch' => $batch ? [
                'id' => $batch->id,
                'label' => $batch->label(),
                'status' => $batch->status->value,
                'jumlah_anggota' => $batch->requests()->count(),
                'kapasitas' => (int) config('medicare.batch_max_members'),
                'driver_id' => $batch->driver_id,
                'driver' => $batch->relationLoaded('driver') ? $batch->driver?->name : null,
                'estimasi_tiba' => $batch->estimasi_tiba?->format('H:i'),
            ] : null,
            'surat' => $this->whenLoaded('letter', fn () => $this->letter?->nomor),
            'alur' => $this->alur($needsPickup),
        ];
    }

    /** Alur status untuk halaman "Status & Antrean": done | current | pending. */
    private function alur(bool $needsPickup): array
    {
        $current = $this->status;
        $steps = $needsPickup ? RequestStatus::flowSteps() : RequestStatus::directFlowSteps();

        return array_map(fn (RequestStatus $step) => [
            'status' => $step->value,
            'label' => $step->label(),
            'state' => match (true) {
                $step === $current => 'current',
                $step->order() < $current->order() => 'done',
                default => 'pending',
            },
        ], $steps);
    }
}
