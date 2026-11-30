import { useForm } from '@inertiajs/react';
import { useState } from 'react';
import { normaliseMoneyInput } from '@/lib/money';
import type { RenterOption } from '@/types';

const PRIORITIES = ['low', 'medium', 'high', 'urgent'];
const CATEGORIES = [
    'General',
    'Plumbing',
    'Electrical',
    'Carpentry',
    'Masonry / Civil',
    'Painting',
    'Cleaning & Compound',
    'Security / Gate',
    'Water & Tanks',
    'Appliance',
];

const fieldClass =
    'w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-sm';

interface Props {
    renters: RenterOption[];
    properties?: Array<{ id: number; name: string }>;
    canBroadcast: boolean;
    isRenter: boolean;
    onClose: () => void;
}

function Field({
    id,
    label,
    error,
    required = false,
    children,
}: {
    id: string;
    label: string;
    error?: string;
    required?: boolean;
    children: React.ReactNode;
}) {
    return (
        <div>
            <label htmlFor={id} className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1.5">
                {label}
                {required && <span className="text-red-500 ml-1 font-bold">*</span>}
            </label>
            {children}
            {error && (
                <p className="mt-1 text-xs text-red-600 dark:text-red-400 flex items-center gap-1">
                    <i className="fas fa-circle-exclamation text-[10px]" aria-hidden="true" />
                    {error}
                </p>
            )}
        </div>
    );
}

/**
 * Raise a maintenance request or log property repairs.
 *
 * For Renters:
 *   Reports issues against their own assigned unit.
 *
 * For Staff (Caretakers & Owners):
 *   Allows logging maintenance independently for a selected tenant/unit,
 *   OR overall building/property maintenance, complete with costs and vendor tracking.
 */
export default function MaintenanceModal({
    renters,
    properties = [],
    canBroadcast,
    isRenter,
    onClose,
}: Props) {
    const [scope, setScope] = useState<'tenant' | 'overall'>('tenant');
    const [showVendorDetails, setShowVendorDetails] = useState(false);

    const { data, setData, post, processing, errors } = useForm({
        title: '',
        description: '',
        category: 'General',
        priority: 'medium',
        tenant_id: '',
        property_id: properties[0]?.id ? String(properties[0].id) : '',
        cost: '',
        cost_notes: '',
        assigned_to: '',
        vendor_name: '',
        vendor_phone: '',
        recipient_type: 'individual',
        recipient_ids: [] as number[],
    });

    function submit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        post('/maintenance', {
            preserveScroll: true,
            onSuccess: () => onClose(),
        });
    }

    function handleScopeChange(newScope: 'tenant' | 'overall') {
        setScope(newScope);
        if (newScope === 'overall') {
            setData('tenant_id', '');
        }
    }

    function toggleRecipient(id: number) {
        setData(
            'recipient_ids',
            data.recipient_ids.includes(id)
                ? data.recipient_ids.filter((r) => r !== id)
                : [...data.recipient_ids, id],
        );
    }

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm"
            onClick={(e) => {
                if (e.target === e.currentTarget) onClose();
            }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="maintenance-modal-title"
        >
            <div
                className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto p-6 border border-slate-200 dark:border-slate-800"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header */}
                <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-100 dark:border-slate-800">
                    <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center text-base shrink-0">
                            <i className="fas fa-tools" aria-hidden="true" />
                        </div>
                        <div>
                            <h3 id="maintenance-modal-title" className="text-base font-bold text-slate-900 dark:text-white">
                                {isRenter
                                    ? 'New Maintenance Request'
                                    : canBroadcast
                                    ? 'Log Maintenance or Broadcast Notice'
                                    : 'Log Maintenance & Repairs'}
                            </h3>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                                {isRenter
                                    ? 'Submit a problem with your unit for staff review'
                                    : 'Track unit repairs or overall property maintenance'}
                            </p>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors rounded-lg"
                        aria-label="Close"
                    >
                        <i className="fas fa-times text-lg" aria-hidden="true" />
                    </button>
                </div>

                {/* Form Errors Notification Banner */}
                {Object.keys(errors).length > 0 && (
                    <div className="mb-4 p-3.5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200/80 dark:border-red-800 text-xs text-red-700 dark:text-red-300">
                        <p className="font-semibold flex items-center gap-1.5 mb-1">
                            <i className="fas fa-circle-exclamation" aria-hidden="true" />
                            Please correct the following errors:
                        </p>
                        <ul className="list-disc pl-4 space-y-0.5">
                            {Object.entries(errors).map(([field, msg]) => (
                                <li key={field}>{msg}</li>
                            ))}
                        </ul>
                    </div>
                )}

                <form onSubmit={submit} className="space-y-4" noValidate>
                    {/* Maintenance Scope Selector (Staff only: Owner & Caretaker) */}
                    {!isRenter && (
                        <div className="space-y-3 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-700/60">
                            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                                Maintenance Target
                            </label>
                            <div className="grid grid-cols-2 gap-2">
                                <button
                                    type="button"
                                    onClick={() => handleScopeChange('tenant')}
                                    className={`py-2 px-3 text-xs font-semibold rounded-lg flex items-center justify-center gap-2 border transition-all ${
                                        scope === 'tenant'
                                            ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                                            : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
                                    }`}
                                >
                                    <i className="fas fa-user text-xs" aria-hidden="true" />
                                    Specific Tenant
                                </button>
                                <button
                                    type="button"
                                    onClick={() => handleScopeChange('overall')}
                                    className={`py-2 px-3 text-xs font-semibold rounded-lg flex items-center justify-center gap-2 border transition-all ${
                                        scope === 'overall'
                                            ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                                            : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
                                    }`}
                                >
                                    <i className="fas fa-building text-xs" aria-hidden="true" />
                                    Overall Property
                                </button>
                            </div>

                            {/* If Tenant Scope: Select Specific Tenant */}
                            {scope === 'tenant' ? (
                                <Field id="maintTenant" label="Tenant / Unit" error={errors.tenant_id} required>
                                    <select
                                        id="maintTenant"
                                        value={data.tenant_id}
                                        onChange={(e) => setData('tenant_id', e.target.value)}
                                        className={fieldClass}
                                        required
                                    >
                                        <option value="">Select a tenant...</option>
                                        {renters.map((r) => (
                                            <option key={r.id} value={r.id}>
                                                {r.name}
                                            </option>
                                        ))}
                                    </select>
                                </Field>
                            ) : (
                                <div className="space-y-3">
                                    <div className="text-xs text-slate-500 dark:text-slate-400 flex items-start gap-1.5">
                                        <i className="fas fa-circle-info text-blue-500 mt-0.5 shrink-0" aria-hidden="true" />
                                        <span>
                                            Overall maintenance applies to common areas, security, pumps, gates, and compound repairs not tied to an individual tenant.
                                        </span>
                                    </div>
                                    {properties.length > 1 && (
                                        <Field id="maintProperty" label="Target Property" error={errors.property_id}>
                                            <select
                                                id="maintProperty"
                                                value={data.property_id}
                                                onChange={(e) => setData('property_id', e.target.value)}
                                                className={fieldClass}
                                            >
                                                {properties.map((p) => (
                                                    <option key={p.id} value={p.id}>
                                                        {p.name}
                                                    </option>
                                                ))}
                                            </select>
                                        </Field>
                                    )}
                                </div>
                            )}
                        </div>
                    )}

                    {/* Title */}
                    <Field id="maintTitle" label="Request / Task Title" error={errors.title} required>
                        <input
                            id="maintTitle"
                            value={data.title}
                            onChange={(e) => setData('title', e.target.value)}
                            className={fieldClass}
                            placeholder="e.g. Bathroom sink pipe leaking / Compound floodlight repair"
                            required
                        />
                    </Field>

                    {/* Category & Priority */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <Field id="maintCategory" label="Category" error={errors.category}>
                            <select
                                id="maintCategory"
                                value={data.category}
                                onChange={(e) => setData('category', e.target.value)}
                                className={fieldClass}
                            >
                                {CATEGORIES.map((cat) => (
                                    <option key={cat} value={cat}>
                                        {cat}
                                    </option>
                                ))}
                            </select>
                        </Field>

                        <Field id="maintPriority" label="Priority" error={errors.priority}>
                            <select
                                id="maintPriority"
                                value={data.priority}
                                onChange={(e) => setData('priority', e.target.value)}
                                className={fieldClass}
                            >
                                {PRIORITIES.map((p) => (
                                    <option key={p} value={p}>
                                        {p.charAt(0).toUpperCase() + p.slice(1)}
                                    </option>
                                ))}
                            </select>
                        </Field>
                    </div>

                    {/* Description */}
                    <Field id="maintDescription" label="Description / Details" error={errors.description} required>
                        <textarea
                            id="maintDescription"
                            rows={3}
                            value={data.description}
                            onChange={(e) => setData('description', e.target.value)}
                            className={fieldClass}
                            placeholder="Describe the issue, location, and requirements in detail..."
                            required
                        />
                    </Field>

                    {/* Financial & Assignment (Staff only: Owner & Caretaker) */}
                    {!isRenter && (
                        <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-4">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <Field id="maintCost" label="Maintenance Cost (KES)" error={errors.cost}>
                                    <input
                                        id="maintCost"
                                        inputMode="decimal"
                                        value={data.cost}
                                        onChange={(e) => setData('cost', normaliseMoneyInput(e.target.value))}
                                        className={fieldClass}
                                        placeholder="0.00"
                                    />
                                </Field>

                                <Field id="maintAssigned" label="Assigned To" error={errors.assigned_to}>
                                    <input
                                        id="maintAssigned"
                                        value={data.assigned_to}
                                        onChange={(e) => setData('assigned_to', e.target.value)}
                                        className={fieldClass}
                                        placeholder="e.g. Caretaker / Plumber"
                                    />
                                </Field>
                            </div>

                            {/* Contractor / Vendor details toggle */}
                            <div>
                                <button
                                    type="button"
                                    onClick={() => setShowVendorDetails(!showVendorDetails)}
                                    className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1.5"
                                >
                                    <i className={`fas fa-chevron-${showVendorDetails ? 'up' : 'down'} text-[10px]`} aria-hidden="true" />
                                    {showVendorDetails ? 'Hide Contractor / Vendor Details' : '+ Add Contractor / Vendor Information'}
                                </button>

                                {showVendorDetails && (
                                    <div className="mt-3 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-700/60 space-y-3">
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                            <Field id="maintVendorName" label="Vendor / Contractor Name" error={errors.vendor_name}>
                                                <input
                                                    id="maintVendorName"
                                                    value={data.vendor_name}
                                                    onChange={(e) => setData('vendor_name', e.target.value)}
                                                    className={fieldClass}
                                                    placeholder="e.g. Quickfix Plumbing"
                                                />
                                            </Field>
                                            <Field id="maintVendorPhone" label="Vendor Phone" error={errors.vendor_phone}>
                                                <input
                                                    id="maintVendorPhone"
                                                    type="tel"
                                                    value={data.vendor_phone}
                                                    onChange={(e) => setData('vendor_phone', e.target.value)}
                                                    className={fieldClass}
                                                    placeholder="+254 7XX XXX XXX"
                                                />
                                            </Field>
                                        </div>
                                        <Field id="maintCostNotes" label="Receipt / Cost Notes" error={errors.cost_notes}>
                                            <input
                                                id="maintCostNotes"
                                                value={data.cost_notes}
                                                onChange={(e) => setData('cost_notes', e.target.value)}
                                                className={fieldClass}
                                                placeholder="Receipt #, parts replaced, invoice references"
                                            />
                                        </Field>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Broadcast Notice (Owner only) */}
                    {canBroadcast && (
                        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-3">
                            <Field id="maintRecipientType" label="Broadcast Audience" error={errors.recipient_type}>
                                <select
                                    id="maintRecipientType"
                                    value={data.recipient_type}
                                    onChange={(e) => setData('recipient_type', e.target.value)}
                                    className={fieldClass}
                                >
                                    <option value="individual">No broadcast (Logged directly)</option>
                                    <option value="property">Notify everyone in property</option>
                                    <option value="all">Broadcast notice to all renters</option>
                                </select>
                            </Field>

                            {data.recipient_type === 'property' && (
                                <fieldset className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700">
                                    <legend className="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-2">
                                        Select Renters to Notify
                                    </legend>
                                    <div className="space-y-2 max-h-32 overflow-y-auto pr-1">
                                        {renters.map((r) => (
                                            <label key={r.id} className="flex items-center gap-2 cursor-pointer text-xs text-slate-700 dark:text-slate-300">
                                                <input
                                                    type="checkbox"
                                                    checked={data.recipient_ids.includes(r.id)}
                                                    onChange={() => toggleRecipient(r.id)}
                                                    className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                                                />
                                                <span>{r.name}</span>
                                            </label>
                                        ))}
                                    </div>
                                </fieldset>
                            )}
                        </div>
                    )}

                    {/* Actions */}
                    <div className="flex justify-end gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={processing}
                            className="px-5 py-2.5 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-semibold rounded-xl shadow-lg shadow-blue-500/25 hover:shadow-blue-500/35 transition-all text-sm disabled:opacity-60 disabled:cursor-not-allowed inline-flex items-center gap-2"
                        >
                            {processing ? (
                                <>
                                    <i className="fas fa-spinner fa-spin text-xs" aria-hidden="true" />
                                    <span>Saving...</span>
                                </>
                            ) : (
                                <>
                                    <i className="fas fa-check text-xs" aria-hidden="true" />
                                    <span>{isRenter ? 'Submit Request' : 'Save Maintenance'}</span>
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
