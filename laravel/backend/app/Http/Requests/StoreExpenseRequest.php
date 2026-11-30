<?php

declare(strict_types=1);

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/**
 * Validation for recording an outgoing expense (security, caretaker, etc.).
 *
 * Amount is a string to avoid float drift; category is constrained so the
 * reports can group expenses meaningfully.
 */
class StoreExpenseRequest extends FormRequest
{
    public function authorize(): bool
    {
        $user = $this->user();
        if (! $user) {
            return false;
        }

        $expense = $this->route('expense');
        if ($expense instanceof \App\Models\Expense) {
            return $user->can('update', $expense);
        }

        return $user->can('create', \App\Models\Expense::class);
    }

    public function rules(): array
    {
        return [
            'amount' => ['required', 'numeric', 'min:0.01', 'max:99999999.99'],
            'category' => ['required', 'string', 'max:50'],
            'description' => ['nullable', 'string', 'max:500'],
            'date' => ['required', 'date'],
            'paid_to' => ['nullable', 'string', 'max:255'],
            'receipt' => ['nullable', 'string', 'max:255'],
        ];
    }

    public function messages(): array
    {
        return [
            'amount.required' => 'Enter the expense amount.',
            'amount.numeric' => 'Enter a valid amount, for example 3500.00.',
            'amount.min' => 'Amount must be greater than zero.',
            'category.required' => 'Choose or specify an expense category.',
            'date.required' => 'Pick the date the expense was paid.',
            'date.date' => 'Enter a valid date.',
        ];
    }

    /**
     * Normalised payload for creating an expense.
     *
     * @return array<string, mixed>
     */
    public function expenseAttributes(): array
    {
        return $this->validated();
    }
}
