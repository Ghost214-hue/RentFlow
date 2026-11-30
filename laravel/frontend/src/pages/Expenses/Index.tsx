import { Head, router, useForm } from '@inertiajs/react';
import { useState } from 'react';
import AppLayout from '@/layouts/AppLayout';
import { formatMoney } from '@/lib/money';
import type { Expense, Paginated } from '@/types';

interface Props {
    expenses: Paginated<Expense>;
    filters: { category: string | null; from: string | null; to: string | null };
    flash?: { success?: string | null; error?: string | null };
}

const CATEGORIES = [
    { value: 'security', label: 'Security Guard' },
    { value: 'caretaker', label: 'Caretaker Payment' },
    { value: 'maintenance', label: 'Maintenance' },
    { value: 'utilities', label: 'Utilities' },
    { value: 'other', label: 'Other' },
] as const;

export default function ExpensesIndex({ expenses, filters, flash }: Props) {
    const [showModal, setShowModal] = useState(false);
    const [editing, setEditing] = useState<Expense | null>(null);

    function applyFilter(category: string, from: string, to: string) {
        router.get('/expenses', { category: category || undefined, from: from || undefined, to: to || undefined }, { preserveState: true });
    }

    function removeExpense(expense: Expense) {
        if (!window.confirm(`Remove the ${expense.category} expense of ${formatMoney(expense.amount)}?`)) return;
        router.delete(`/expenses/${expense.id}`, { preserveScroll: true });
    }

    function categoryTone(category: string) {
        const t: Record<string, string> = {
            security: 'bg-rose-50 text-rose-700', caretaker: 'bg-amber-50 text-amber-700',
            maintenance: 'bg-blue-50 text-blue-700', utilities: 'bg-violet-50 text-violet-700',
            other: 'bg-slate-50 text-slate-600',
        };
        return t[category] ?? t.other;
    }

    return (
        <>
            <Head title="Expenses" />
            <AppLayout title="Expenses" actions={
                <>
                    <div>
                        <h1 className="text-2xl font-bold text-slate-900">Expenses</h1>
                        <p className="text-slate-500 mt-1">Money going out — security, caretaker, maintenance, utilities</p>
                    </div>
                    <button type="button" onClick={() => { setEditing(null); setShowModal(true); }} className="px-5 py-2.5 bg-gradient-to-r from-blue-600 to-blue-700 text-white font-semibold rounded-xl shadow-lg shadow-blue-500/30 hover:shadow-blue-500/40 transition-all inline-flex items-center gap-2">
                        <i className="fas fa-plus" aria-hidden="true" /> Add Expense
                    </button>
                </>
            }>
                {flash?.success && (
                    <div role="status" className="mb-4 px-4 py-3 rounded-xl bg-emerald-50 text-emerald-700 text-sm border border-emerald-100">{flash.success}</div>
                )}
                {flash?.error && (
                    <div role="alert" className="mb-4 px-4 py-3 rounded-xl bg-rose-50 text-rose-700 text-sm border border-rose-100">{flash.error}</div>
                )}
                <div className="mb-4 flex flex-col sm:flex-row gap-3">
                    <select value={filters.category ?? ''} onChange={(e) => applyFilter(e.target.value, filters.from ?? '', filters.to ?? '')} aria-label="Filter by category" className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm">
                        <option value="">All categories</option>{CATEGORIES.map((c) => (<option key={c.value} value={c.value}>{c.label}</option>))}
                    </select>
                    <input type="date" value={filters.from ?? ''} onChange={(e) => applyFilter(filters.category ?? '', e.target.value, filters.to ?? '')} aria-label="From date" className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm" />
                    <input type="date" value={filters.to ?? ''} onChange={(e) => applyFilter(filters.category ?? '', filters.from ?? '', e.target.value)} aria-label="To date" className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm" />
                </div>
                <div className="bg-white rounded-2xl shadow-sm border border-blue-100/50 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider border-b border-blue-50 bg-blue-50/50">
                                    <th className="px-6 py-4">Date</th>
                                    <th className="px-6 py-4">Category</th>
                                    <th className="px-6 py-4">Amount</th>
                                    <th className="px-6 py-4">Paid To</th>
                                    <th className="px-6 py-4">Description</th>
                                    <th className="px-6 py-4">Receipt</th>
                                    <th className="px-6 py-4">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-blue-50">
                                {expenses.data.length === 0 ? (
                                    <tr><td colSpan={7} className="px-6 py-12 text-center text-slate-400">No expenses recorded yet.</td></tr>
                                ) : (
                                    expenses.data.map((expense) => (
                                        <tr key={expense.id} className="hover:bg-blue-50/30 transition-colors">
                                            <td className="px-6 py-4 text-sm text-slate-700">{expense.date ?? '-'}</td>
                                            <td className="px-6 py-4 text-sm"><span className={`px-2 py-1 rounded-full text-xs font-medium ${categoryTone(expense.category)}`}>{expense.category.charAt(0).toUpperCase() + expense.category.slice(1)}</span></td>
                                            <td className="px-6 py-4 text-sm font-medium text-rose-600">-{formatMoney(expense.amount)}</td>
                                            <td className="px-6 py-4 text-sm text-slate-600">{expense.paid_to ?? '-'}</td>
                                            <td className="px-6 py-4 text-sm text-slate-600">{expense.description ?? '-'}</td>
                                            <td className="px-6 py-4 text-sm text-slate-500">{expense.receipt ?? '-'}</td>
                                            <td className="px-6 py-4"><div className="flex items-center gap-1">
                                                <button type="button" onClick={() => { setEditing(expense); setShowModal(true); }} className="p-1.5 text-slate-400 hover:text-blue-600 transition-colors" aria-label={`Edit ${expense.category} expense`}><i className="fas fa-pen" aria-hidden="true" /></button>
                                                <button type="button" onClick={() => removeExpense(expense)} className="p-1.5 text-slate-400 hover:text-red-600 transition-colors" aria-label={`Remove ${expense.category} expense`}><i className="fas fa-trash" aria-hidden="true" /></button>
                                            </div></td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                    {expenses.meta.last_page > 1 && (
                        <nav className="p-4 flex items-center justify-between border-t border-blue-50" aria-label="Pagination">
                            <p className="text-sm text-slate-500">Page {expenses.meta.current_page} of {expenses.meta.last_page} ({expenses.meta.total} expenses)</p>
                            <div className="flex gap-2">
                                {expenses.links.prev && (
                                    <a href={expenses.links.prev} onClick={(e) => { e.preventDefault(); router.get(expenses.links.prev!, { preserveScroll: true }); }} className="px-3 py-1.5 text-sm rounded-lg border border-slate-200 hover:bg-slate-50">Previous</a>
                                )}
                                {expenses.links.next && (
                                    <a href={expenses.links.next} onClick={(e) => { e.preventDefault(); router.get(expenses.links.next!, { preserveScroll: true }); }} className="px-3 py-1.5 text-sm rounded-lg border border-slate-200 hover:bg-slate-50">Next</a>
                                )}
                            </div>
                        </nav>
                    )}
                </div>
                {showModal && <ExpenseModal expense={editing} onClose={() => { setShowModal(false); setEditing(null); }} />}
            </AppLayout>
        </>
    );
}

function ExpenseModal({ expense, onClose }: { expense: Expense | null; onClose: () => void }) {
    const isEditing = !!expense;
    const isCustomInitial = !!expense?.category && !CATEGORIES.some((c) => c.value === expense.category);

    const { data, setData, post, put, processing, errors, clearErrors, transform } = useForm({
        amount: expense?.amount !== undefined ? String(expense.amount) : '',
        category: expense ? (isCustomInitial ? 'other' : expense.category) : 'maintenance',
        customCategory: isCustomInitial ? expense!.category : '',
        description: expense?.description ?? '',
        date: expense?.date ?? new Date().toISOString().slice(0, 10),
        paid_to: expense?.paid_to ?? '',
        receipt: expense?.receipt ?? '',
    });

    const isCustom = data.category === 'other';

    function submit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        clearErrors();

        const resolvedCategory = isCustom && data.customCategory.trim()
            ? data.customCategory.trim().toLowerCase()
            : data.category;

        transform((currentData) => ({
            amount: currentData.amount,
            category: resolvedCategory,
            description: currentData.description || null,
            date: currentData.date,
            paid_to: currentData.paid_to || null,
            receipt: currentData.receipt || null,
        }));

        if (isEditing && expense) {
            put(`/expenses/${expense.id}`, {
                preserveScroll: true,
                onSuccess: () => onClose(),
            });
        } else {
            post('/expenses', {
                preserveScroll: true,
                onSuccess: () => onClose(),
            });
        }
    }

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm"
            onClick={(e) => { if (e.target === e.currentTarget && !processing) onClose(); }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="expense-modal-title"
        >
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto p-6" onClick={(e) => e.stopPropagation()}>
                <div className="flex items-center justify-between mb-4">
                    <h3 id="expense-modal-title" className="text-lg font-bold text-slate-900">{isEditing ? 'Edit Expense' : 'Add Expense'}</h3>
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={processing}
                        className="text-slate-400 hover:text-slate-600 disabled:opacity-50"
                        aria-label="Close"
                    >
                        <i className="fas fa-times text-xl" aria-hidden="true" />
                    </button>
                </div>

                {Object.keys(errors).length > 0 && (
                    <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-700 flex items-start gap-2">
                        <i className="fas fa-exclamation-circle mt-0.5 text-rose-500 shrink-0" aria-hidden="true" />
                        <div>
                            <p className="font-semibold text-rose-800">Please correct the following errors:</p>
                            <ul className="mt-1 list-disc list-inside text-xs space-y-0.5 text-rose-700">
                                {Object.values(errors).map((err, i) => (
                                    <li key={i}>{err}</li>
                                ))}
                            </ul>
                        </div>
                    </div>
                )}

                <form onSubmit={submit} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">
                                Amount (KES) <span className="text-rose-500">*</span>
                            </label>
                            <input
                                type="text"
                                inputMode="decimal"
                                value={data.amount}
                                onChange={(e) => setData('amount', e.target.value)}
                                className={`w-full px-4 py-2.5 rounded-xl border bg-white text-sm focus:outline-none focus:ring-2 ${
                                    errors.amount
                                        ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-200'
                                        : 'border-slate-200 focus:border-blue-500 focus:ring-blue-100'
                                }`}
                                placeholder="3500.00"
                                required
                            />
                            {errors.amount && <p className="mt-1 text-xs text-rose-600 font-medium">{errors.amount}</p>}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">
                                Category <span className="text-rose-500">*</span>
                            </label>
                            <select
                                value={data.category}
                                onChange={(e) => setData('category', e.target.value)}
                                className={`w-full px-4 py-2.5 rounded-xl border bg-white text-sm focus:outline-none focus:ring-2 ${
                                    errors.category
                                        ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-200'
                                        : 'border-slate-200 focus:border-blue-500 focus:ring-blue-100'
                                }`}
                            >
                                {CATEGORIES.map((c) => (
                                    <option key={c.value} value={c.value}>{c.label}</option>
                                ))}
                            </select>
                            {errors.category && <p className="mt-1 text-xs text-rose-600 font-medium">{errors.category}</p>}
                        </div>

                        {isCustom && (
                            <div className="sm:col-span-2">
                                <label className="block text-sm font-medium text-slate-700 mb-1">
                                    Custom Category Name <span className="text-rose-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    value={data.customCategory}
                                    onChange={(e) => setData('customCategory', e.target.value)}
                                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:border-blue-500 focus:ring-blue-100"
                                    placeholder="e.g. Garbage Collection, Cleaner, Legal"
                                    required={isCustom}
                                />
                                <p className="text-xs text-slate-500 mt-1">Specify what this expense category is.</p>
                            </div>
                        )}

                        <div className={isCustom ? "sm:col-span-2" : ""}>
                            <label className="block text-sm font-medium text-slate-700 mb-1">
                                Date <span className="text-rose-500">*</span>
                            </label>
                            <input
                                type="date"
                                value={data.date}
                                onChange={(e) => setData('date', e.target.value)}
                                className={`w-full px-4 py-2.5 rounded-xl border bg-white text-sm focus:outline-none focus:ring-2 ${
                                    errors.date
                                        ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-200'
                                        : 'border-slate-200 focus:border-blue-500 focus:ring-blue-100'
                                }`}
                                required
                            />
                            {errors.date && <p className="mt-1 text-xs text-rose-600 font-medium">{errors.date}</p>}
                        </div>

                        <div className="sm:col-span-2">
                            <label className="block text-sm font-medium text-slate-700 mb-1">Paid To (optional)</label>
                            <input
                                type="text"
                                value={data.paid_to}
                                onChange={(e) => setData('paid_to', e.target.value)}
                                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:border-blue-500 focus:ring-blue-100"
                                placeholder="e.g. John Mwangi (Caretaker) or Nairobi Water"
                            />
                            {errors.paid_to && <p className="mt-1 text-xs text-rose-600 font-medium">{errors.paid_to}</p>}
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Description (optional)</label>
                        <input
                            type="text"
                            value={data.description}
                            onChange={(e) => setData('description', e.target.value)}
                            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:border-blue-500 focus:ring-blue-100"
                            placeholder="e.g. October gatekeeping wages"
                        />
                        {errors.description && <p className="mt-1 text-xs text-rose-600 font-medium">{errors.description}</p>}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Receipt / Reference (optional)</label>
                        <input
                            type="text"
                            value={data.receipt}
                            onChange={(e) => setData('receipt', e.target.value)}
                            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:border-blue-500 focus:ring-blue-100"
                            placeholder="e.g. M-Pesa confirmation code / Receipt #"
                        />
                        {errors.receipt && <p className="mt-1 text-xs text-rose-600 font-medium">{errors.receipt}</p>}
                    </div>

                    <div className="flex justify-end gap-3 pt-2">
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={processing}
                            className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-medium hover:bg-slate-50 disabled:opacity-50"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={processing}
                            className={processing
                                ? "px-5 py-2.5 bg-gray-300 text-gray-500 font-medium rounded-xl shadow-sm cursor-not-allowed inline-flex items-center gap-2"
                                : "px-5 py-2.5 bg-gradient-to-r from-blue-600 to-blue-700 text-white font-semibold rounded-xl shadow-lg shadow-blue-500/30 hover:shadow-blue-500/40 transition-all inline-flex items-center gap-2"
                            }
                        >
                            {processing ? (
                                <span className="flex items-center gap-2">
                                    <i className="fas fa-spinner fa-spin" aria-hidden="true" />
                                    <span>{isEditing ? 'Saving Changes...' : 'Recording Expense...'}</span>
                                </span>
                            ) : (isEditing ? 'Save Changes' : 'Record Expense')}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}