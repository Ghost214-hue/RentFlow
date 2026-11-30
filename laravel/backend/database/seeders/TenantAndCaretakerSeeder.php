<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Enums\BillStatus;
use App\Enums\RenterStatus;
use App\Models\Bill;
use App\Models\BillItem;
use App\Models\Caretaker;
use App\Models\House;
use App\Models\Owner;
use App\Models\Property;
use App\Models\Renter;
use App\Support\TenantContext;
use Carbon\CarbonImmutable;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class TenantAndCaretakerSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Resolve or create Owner
        $owner = Owner::find(7) ?? Owner::first();

        if (! $owner) {
            $owner = Owner::create([
                'id' => 7,
                'name' => 'Jacob Mbuthia',
                'email' => 'owner@rentalflow.com',
                'password' => Hash::make('password123'),
                'status' => 'active',
                'phone' => '+254700000000',
                'avatar' => 'OW',
            ]);
            $this->command?->info("Created default owner: owner@rentalflow.com");
        } else {
            // Update owner password so the user can easily log in as owner if needed
            $owner->password = Hash::make('password123');
            $owner->save();
            $this->command?->info("Updated Owner ({$owner->email}) password to 'password123'.");
        }

        // Set tenant context for scoped queries
        TenantContext::set((int) $owner->id);

        // 2. Resolve or create Property
        $property = Property::withoutOwnerScope()->where('owner_id', $owner->id)->first();
        if (! $property) {
            $property = Property::create([
                'owner_id' => $owner->id,
                'name' => 'Jakes Apartments',
                'address' => 'Nairobi, Kenya',
                'type' => 'residential',
            ]);
        }

        // 3. Seed Caretaker
        $caretakerEmail = 'caretaker@rentalflow.com';
        $caretaker = Caretaker::withoutOwnerScope()->where('email', $caretakerEmail)->first();

        if (! $caretaker) {
            $caretaker = new Caretaker();
            $caretaker->owner_id = (int) $owner->id;
            $caretaker->email = $caretakerEmail;
        }

        $caretaker->name = 'Demo Caretaker';
        $caretaker->phone = '+254700112233';
        $caretaker->id_number = '12345678';
        $caretaker->password = Hash::make('password123');
        $caretaker->avatar = 'CT';
        $caretaker->assigned_properties = (string) $property->id;
        $caretaker->save();

        // Sync pivot table caretaker_property
        $caretaker->properties()->syncWithPivotValues(
            [$property->id],
            ['owner_id' => $owner->id]
        );

        $this->command?->info("Caretaker seeded: {$caretakerEmail} (password: password123)");

        // 4. Resolve or create House Unit for Tenant
        $house = House::withoutOwnerScope()
            ->where('property_id', $property->id)
            ->where('unit', 'D1')
            ->first();

        if (! $house) {
            $house = House::create([
                'owner_id' => $owner->id,
                'property_id' => $property->id,
                'unit' => 'D1',
                'type' => '1 Bedroom',
                'rent' => '7500.00',
                'status' => 'occupied',
                'water_meter' => 'WM-1001',
                'elec_meter' => 'EM-2001',
            ]);
        } else {
            $house->status = 'occupied';
            $house->save();
        }

        // 5. Seed Tenant (Renter)
        $tenantEmail = 'tenant@rentalflow.com';
        $renter = Renter::withoutOwnerScope()->where('email', $tenantEmail)->first();

        if (! $renter) {
            $renter = new Renter();
            $renter->owner_id = (int) $owner->id;
            $renter->email = $tenantEmail;
        }

        $renter->name = 'Demo Tenant';
        $renter->property_id = $property->id;
        $renter->house_id = $house->id;
        $renter->password = Hash::make('password123');
        $renter->phone = '+254711223344';
        $renter->id_number = '87654321';
        $renter->next_of_kin_name = 'Jane Kin';
        $renter->next_of_kin_phone = '+254722334455';
        $renter->next_of_kin_email = 'kin@example.com';
        $renter->id_type = 'National ID';
        $renter->lease_start = CarbonImmutable::now()->subMonths(3)->startOfMonth();
        $renter->lease_end = CarbonImmutable::now()->addMonths(9)->endOfMonth();
        $renter->deposit = '7500.00';
        $renter->balance = '0.00';
        $renter->credit = '0.00';
        $renter->water_balance = '0.00';
        $renter->elec_balance = '0.00';
        $renter->status = RenterStatus::Active;
        $renter->save();

        // Assign tenant to house
        $house->tenant_id = $renter->id;
        $house->save();

        // 6. Create sample bill for Tenant so dashboard has data
        $month = CarbonImmutable::now()->format('Y-m');
        $existingBill = Bill::withoutOwnerScope()
            ->where('tenant_id', $renter->id)
            ->where('month', $month)
            ->first();

        if (! $existingBill) {
            $bill = Bill::create([
                'owner_id' => $owner->id,
                'house_id' => $house->id,
                'tenant_id' => $renter->id,
                'month' => $month,
                'type' => 'monthly',
                'description' => "Rent and utilities for {$month}",
                'rent' => '7500.00',
                'water' => '500.00',
                'electricity' => '1000.00',
                'total' => '9000.00',
                'status' => BillStatus::Pending,
                'due_date' => CarbonImmutable::now()->endOfMonth(),
            ]);

            BillItem::create([
                'bill_id' => $bill->id,
                'type' => 'rent',
                'description' => 'Monthly Rent',
                'amount' => '7500.00',
                'paid' => '0.00',
                'status' => 'pending',
            ]);
            BillItem::create([
                'bill_id' => $bill->id,
                'type' => 'water',
                'description' => 'Water Bill',
                'amount' => '500.00',
                'paid' => '0.00',
                'status' => 'pending',
            ]);
            BillItem::create([
                'bill_id' => $bill->id,
                'type' => 'electricity',
                'description' => 'Electricity Bill',
                'amount' => '1000.00',
                'paid' => '0.00',
                'status' => 'pending',
            ]);
        }

        $this->command?->info("Tenant seeded: {$tenantEmail} (password: password123, House: {$house->unit})");
    }
}
