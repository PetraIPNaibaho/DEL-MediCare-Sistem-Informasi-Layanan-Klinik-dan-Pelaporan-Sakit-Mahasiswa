<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StorePickupRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // akses dibatasi middleware role:mahasiswa
    }

    protected function prepareForValidation(): void
    {
        $needsPickup = $this->has('needs_pickup')
            ? filter_var($this->input('needs_pickup'), FILTER_VALIDATE_BOOLEAN, FILTER_NULL_ON_FAILURE)
            : true;

        $needsPickup = $needsPickup ?? true;

        $rawLocation = $this->input('pickup_location') ?? $this->input('lokasi');
        $customLocation = trim((string) $this->input('pickup_location_custom', ''));

        if ($needsPickup && $rawLocation === 'Lainnya' && $customLocation !== '') {
            $resolvedLocation = $customLocation;
        } elseif ($needsPickup) {
            $resolvedLocation = $rawLocation === 'Lainnya' ? '' : trim((string) $rawLocation);
        } else {
            $resolvedLocation = 'Datang Mandiri ke Klinik';
        }

        $this->merge([
            'needs_pickup' => $needsPickup,
            'pickup_location' => $needsPickup ? $resolvedLocation : null,
            'lokasi' => $resolvedLocation,
        ]);
    }

    public function rules(): array
    {
        return [
            'keluhan' => ['required', 'string', 'min:3', 'max:1000'],
            'needs_pickup' => ['required', 'boolean'],
            'pickup_location' => ['nullable', 'required_if:needs_pickup,true', 'string', 'min:2', 'max:255'],
            'lokasi' => ['required', 'string', 'min:2', 'max:255'],
            'last_queue_number' => ['nullable', 'integer', 'min:0', 'max:9999'],
        ];
    }

    public function messages(): array
    {
        return [
            'keluhan.required' => 'Keluhan yang dirasakan wajib diisi.',
            'keluhan.min' => 'Mohon jelaskan keluhan minimal 3 karakter.',
            'pickup_location.required_if' => 'Titik lokasi penjemputan wajib dipilih atau diisi apabila membutuhkan jemputan armada.',
            'lokasi.required' => 'Lokasi penjemputan wajib diisi.',
        ];
    }
}
