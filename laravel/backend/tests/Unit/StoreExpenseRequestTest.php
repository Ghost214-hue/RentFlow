<?php

declare(strict_types=1);

use App\Http\Requests\StoreExpenseRequest;
use Illuminate\Support\Facades\Validator;

it('validates a correct expense payload with a standard category', function (): void {
    $rules = (new StoreExpenseRequest())->rules();

    $validator = Validator::make([
        'amount' => '3500.00',
        'category' => 'security',
        'date' => '2026-11-23',
        'paid_to' => 'Security Guard John',
        'description' => 'November wages',
        'receipt' => 'MPESA123',
    ], $rules);

    expect($validator->passes())->toBeTrue();
});

it('accepts custom category strings up to 50 characters', function (): void {
    $rules = (new StoreExpenseRequest())->rules();

    $validator = Validator::make([
        'amount' => 1200,
        'category' => 'Garbage Collection',
        'date' => '2026-11-23',
    ], $rules);

    expect($validator->passes())->toBeTrue();
});

it('fails when amount is missing or negative', function (): void {
    $rules = (new StoreExpenseRequest())->rules();

    $validator = Validator::make([
        'amount' => '-50',
        'category' => 'maintenance',
        'date' => '2026-11-23',
    ], $rules);

    expect($validator->fails())->toBeTrue()
        ->and($validator->errors()->has('amount'))->toBeTrue();
});

it('fails when date is missing', function (): void {
    $rules = (new StoreExpenseRequest())->rules();

    $validator = Validator::make([
        'amount' => '500',
        'category' => 'maintenance',
    ], $rules);

    expect($validator->fails())->toBeTrue()
        ->and($validator->errors()->has('date'))->toBeTrue();
});
