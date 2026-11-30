import { Head, useForm } from '@inertiajs/react';
import { useEffect } from 'react';
import AppLayout from '@/layouts/AppLayout';
import { DocumentUploadBox } from '@/components/ui';
import { formatMoney } from '@/lib/money';
import type { RenterProfileProps } from '@/types';

const fieldClass =
    'w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/60 text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:bg-white dark:focus:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-sm';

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
            <label
                htmlFor={id}
                className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1.5"
            >
                {label}
                {required && <span className="text-red-500 ml-1 font-bold">*</span>}
            </label>
            {children}
            {error && (
                <p className="mt-1.5 text-xs text-red-600 dark:text-red-400 flex items-center gap-1.5">
                    <i className="fas fa-circle-exclamation text-[11px]" aria-hidden="true" />
                    {error}
                </p>
            )}
        </div>
    );
}

/**
 * The renter's own profile.
 *
 * Contact details and emergency contacts are editable; tenancy details (unit,
 * rent, status, lease dates) are displayed read-only as managed by the owner.
 */
export default function RenterProfile({ renter, flash }: RenterProfileProps) {
    const { data, setData, put, processing, errors } = useForm({
        name: renter.name,
        email: renter.email,
        phone: renter.phone ?? '',
        id_number: renter.id_number ?? '',
        id_type: renter.id_type ?? 'National ID',
        next_of_kin_name: renter.next_of_kin_name ?? '',
        next_of_kin_phone: renter.next_of_kin_phone ?? '',
        next_of_kin_email: renter.next_of_kin_email ?? '',
        current_password: '',
        password: '',
        password_confirmation: '',
        id_document: null as File | string | null,
        kra_document: null as File | string | null,
        next_of_kin_id_document: null as File | string | null,
        next_of_kin_kra_document: null as File | string | null,
    });

    // Re-sync after a successful save so the form reflects stored values.
    useEffect(() => {
        setData((prev) => ({
            ...prev,
            name: renter.name,
            email: renter.email,
            phone: renter.phone ?? '',
            id_number: renter.id_number ?? '',
            id_type: renter.id_type ?? 'National ID',
            next_of_kin_name: renter.next_of_kin_name ?? '',
            next_of_kin_phone: renter.next_of_kin_phone ?? '',
            next_of_kin_email: renter.next_of_kin_email ?? '',
        }));
    }, [renter, setData]);

    function submit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        put('/renter/profile', { preserveScroll: true });
    }

    return (
        <>
            <Head title="My Profile" />

            <AppLayout
                title="My Profile"
                actions={
                    <div>
                        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">My Profile</h1>
                        <p className="text-slate-500 dark:text-slate-400 mt-1">
                            Manage your personal details, emergency contacts, and account security
                        </p>
                    </div>
                }
            >
                {flash?.success && (
                    <div
                        role="status"
                        className="mb-6 px-4 py-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 text-sm border border-emerald-200/80 dark:border-emerald-800/50 flex items-center gap-3 shadow-sm"
                    >
                        <i className="fas fa-circle-check text-emerald-600 dark:text-emerald-400 text-base shrink-0" aria-hidden="true" />
                        <span className="font-medium">{flash.success}</span>
                    </div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Left Column: Form Sections */}
                    <div className="lg:col-span-2 space-y-6">
                        <form onSubmit={submit} className="space-y-6" noValidate>
                            {/* Card 1: Contact Details & Identification */}
                            <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm p-6 sm:p-7 space-y-5 transition-shadow hover:shadow-md">
                                <div className="flex items-center gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
                                    <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center text-lg shrink-0">
                                        <i className="fas fa-user" aria-hidden="true" />
                                    </div>
                                    <div>
                                        <h2 className="text-base font-bold text-slate-900 dark:text-white">Contact Details</h2>
                                        <p className="text-xs text-slate-500 dark:text-slate-400">
                                            Your primary contact and identification information
                                        </p>
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <Field id="profileName" label="Full Name" error={errors.name} required>
                                        <input
                                            id="profileName"
                                            value={data.name}
                                            onChange={(e) => setData('name', e.target.value)}
                                            className={fieldClass}
                                            placeholder="e.g. John Doe"
                                            required
                                        />
                                    </Field>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <Field id="profileEmail" label="Email Address" error={errors.email} required>
                                            <input
                                                id="profileEmail"
                                                type="email"
                                                value={data.email}
                                                onChange={(e) => setData('email', e.target.value)}
                                                className={fieldClass}
                                                placeholder="you@example.com"
                                                required
                                            />
                                        </Field>
                                        <Field id="profilePhone" label="Phone Number" error={errors.phone}>
                                            <input
                                                id="profilePhone"
                                                type="tel"
                                                value={data.phone}
                                                onChange={(e) => setData('phone', e.target.value)}
                                                className={fieldClass}
                                                placeholder="+254 7XX XXX XXX"
                                            />
                                        </Field>
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <Field id="profileIdType" label="ID Document Type" error={errors.id_type}>
                                            <input
                                                id="profileIdType"
                                                value={data.id_type}
                                                onChange={(e) => setData('id_type', e.target.value)}
                                                className={fieldClass}
                                                placeholder="National ID / Passport"
                                            />
                                        </Field>
                                        <Field id="profileIdNumber" label="ID Number" error={errors.id_number}>
                                            <input
                                                id="profileIdNumber"
                                                value={data.id_number}
                                                onChange={(e) => setData('id_number', e.target.value)}
                                                className={fieldClass}
                                                placeholder="e.g. 12345678"
                                            />
                                        </Field>
                                    </div>

                                    {/* Identification Document Uploads */}
                                    <div className="mt-5 pt-5 border-t border-slate-100 dark:border-slate-800">
                                        <div className="mb-3.5">
                                            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                                                <i className="fas fa-file-lines text-blue-500" aria-hidden="true" />
                                                Identification Documents
                                            </h3>
                                            <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
                                                Upload your National ID and KRA PIN certificates for account verification.
                                            </p>
                                        </div>
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                            <DocumentUploadBox
                                                label="ID Document"
                                                promptText="Click to upload ID scan"
                                                sublabel="PDF, PNG or JPG up to 10MB"
                                                value={data.id_document}
                                                onChange={(file) => setData('id_document', file)}
                                            />
                                            <DocumentUploadBox
                                                label="KRA PIN Document"
                                                promptText="Click to upload KRA PIN"
                                                sublabel="PDF, PNG or JPG up to 10MB"
                                                value={data.kra_document}
                                                onChange={(file) => setData('kra_document', file)}
                                            />
                                        </div>
                                    </div>
                                </div>
                            </section>

                            {/* Card 2: Emergency Contact (Next of Kin) */}
                            <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm p-6 sm:p-7 space-y-5 transition-shadow hover:shadow-md">
                                <div className="flex items-center gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
                                    <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center text-lg shrink-0">
                                        <i className="fas fa-users" aria-hidden="true" />
                                    </div>
                                    <div>
                                        <h2 className="text-base font-bold text-slate-900 dark:text-white">Emergency Contact</h2>
                                        <p className="text-xs text-slate-500 dark:text-slate-400">
                                            Next of kin to reach in case of an emergency or urgent matter
                                        </p>
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <Field id="kinName" label="Contact Full Name" error={errors.next_of_kin_name}>
                                        <input
                                            id="kinName"
                                            value={data.next_of_kin_name}
                                            onChange={(e) => setData('next_of_kin_name', e.target.value)}
                                            className={fieldClass}
                                            placeholder="e.g. Jane Doe"
                                        />
                                    </Field>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <Field id="kinPhone" label="Contact Phone" error={errors.next_of_kin_phone}>
                                            <input
                                                id="kinPhone"
                                                type="tel"
                                                value={data.next_of_kin_phone}
                                                onChange={(e) => setData('next_of_kin_phone', e.target.value)}
                                                className={fieldClass}
                                                placeholder="+254 7XX XXX XXX"
                                            />
                                        </Field>
                                        <Field id="kinEmail" label="Contact Email" error={errors.next_of_kin_email}>
                                            <input
                                                id="kinEmail"
                                                type="email"
                                                value={data.next_of_kin_email}
                                                onChange={(e) => setData('next_of_kin_email', e.target.value)}
                                                className={fieldClass}
                                                placeholder="kin@example.com"
                                            />
                                        </Field>
                                    </div>

                                    {/* Next of Kin Document Uploads */}
                                    <div className="mt-5 pt-5 border-t border-slate-100 dark:border-slate-800">
                                        <div className="mb-3.5">
                                            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                                                <i className="fas fa-file-shield text-emerald-500" aria-hidden="true" />
                                                Emergency Contact Documents
                                            </h3>
                                            <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
                                                Emergency contact identification and KRA records.
                                            </p>
                                        </div>
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                            <DocumentUploadBox
                                                label="Next of Kin ID Document"
                                                promptText="Upload ID Document"
                                                sublabel="PDF, PNG or JPG up to 10MB"
                                                value={data.next_of_kin_id_document}
                                                onChange={(file) => setData('next_of_kin_id_document', file)}
                                            />
                                            <DocumentUploadBox
                                                label="Next of Kin KRA PIN"
                                                promptText="Upload KRA PIN"
                                                sublabel="PDF, PNG or JPG up to 10MB"
                                                value={data.next_of_kin_kra_document}
                                                onChange={(file) => setData('next_of_kin_kra_document', file)}
                                            />
                                        </div>
                                    </div>
                                </div>
                            </section>

                            {/* Card 3: Security & Password */}
                            <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm p-6 sm:p-7 space-y-5 transition-shadow hover:shadow-md">
                                <div className="flex items-center gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
                                    <div className="w-10 h-10 rounded-xl bg-violet-50 dark:bg-violet-950/60 text-violet-600 dark:text-violet-400 flex items-center justify-center text-lg shrink-0">
                                        <i className="fas fa-lock" aria-hidden="true" />
                                    </div>
                                    <div>
                                        <h2 className="text-base font-bold text-slate-900 dark:text-white">Security &amp; Password</h2>
                                        <p className="text-xs text-slate-500 dark:text-slate-400">
                                            Leave password fields blank to keep your current password
                                        </p>
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <Field id="currentPassword" label="Current Password" error={errors.current_password}>
                                        <input
                                            id="currentPassword"
                                            type="password"
                                            value={data.current_password}
                                            onChange={(e) => setData('current_password', e.target.value)}
                                            className={fieldClass}
                                            placeholder="Enter your existing password"
                                            autoComplete="current-password"
                                        />
                                    </Field>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <Field id="newPassword" label="New Password" error={errors.password}>
                                            <input
                                                id="newPassword"
                                                type="password"
                                                value={data.password}
                                                onChange={(e) => setData('password', e.target.value)}
                                                className={fieldClass}
                                                placeholder="At least 8 characters"
                                                autoComplete="new-password"
                                            />
                                        </Field>
                                        <Field id="confirmPassword" label="Confirm New Password" error={errors.password_confirmation}>
                                            <input
                                                id="confirmPassword"
                                                type="password"
                                                value={data.password_confirmation}
                                                onChange={(e) => setData('password_confirmation', e.target.value)}
                                                className={fieldClass}
                                                placeholder="Re-enter new password"
                                                autoComplete="new-password"
                                            />
                                        </Field>
                                    </div>
                                </div>
                            </section>

                            {/* Submit Button */}
                            <div className="flex items-center justify-end gap-3 pt-2">
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="px-6 py-2.5 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-semibold rounded-xl shadow-lg shadow-blue-500/25 hover:shadow-blue-500/35 transition-all inline-flex items-center gap-2 text-sm disabled:opacity-60 disabled:cursor-not-allowed"
                                >
                                    {processing ? (
                                        <>
                                            <i className="fas fa-spinner fa-spin text-sm" aria-hidden="true" />
                                            <span>Saving Changes...</span>
                                        </>
                                    ) : (
                                        <>
                                            <i className="fas fa-check text-sm" aria-hidden="true" />
                                            <span>Save Changes</span>
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>

                    {/* Right Column: Tenancy Overview Sidebar */}
                    <aside className="space-y-6">
                        <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm overflow-hidden sticky top-6">
                            {/* Tenancy Header Banner */}
                            <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-5 text-white">
                                <div className="flex items-center justify-between mb-3">
                                    <span className="text-[11px] font-semibold uppercase tracking-wider text-blue-100 flex items-center gap-1.5">
                                        <i className="fas fa-house-chimney text-xs" aria-hidden="true" />
                                        Your Tenancy
                                    </span>
                                    <span
                                        className={`px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize ${
                                            renter.status === 'active'
                                                ? 'bg-emerald-400/20 text-emerald-100 border border-emerald-400/40'
                                                : 'bg-amber-400/20 text-amber-100 border border-amber-400/40'
                                        }`}
                                    >
                                        <i
                                            className={`fas ${renter.status === 'active' ? 'fa-circle-check' : 'fa-clock'} mr-1 text-[10px]`}
                                            aria-hidden="true"
                                        />
                                        {renter.status}
                                    </span>
                                </div>
                                <h3 className="text-xl font-bold">
                                    {renter.house_unit ? `Unit ${renter.house_unit}` : 'Assigned Unit'}
                                </h3>
                                <p className="text-xs text-blue-100 mt-0.5 font-medium">
                                    {renter.property_name ?? 'Property details'}
                                </p>
                            </div>

                            {/* Details List */}
                            <div className="p-5 sm:p-6 space-y-4">
                                <dl className="space-y-3 text-sm">
                                    <div className="flex items-center justify-between py-1.5 border-b border-slate-100 dark:border-slate-800">
                                        <dt className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wide">
                                            Property
                                        </dt>
                                        <dd className="font-semibold text-slate-900 dark:text-slate-100 text-right text-sm">
                                            {renter.property_name ?? '-'}
                                        </dd>
                                    </div>
                                    <div className="flex items-center justify-between py-1.5 border-b border-slate-100 dark:border-slate-800">
                                        <dt className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wide">
                                            Unit
                                        </dt>
                                        <dd className="font-semibold text-slate-900 dark:text-slate-100 text-right text-sm">
                                            {renter.house_unit ?? '-'}
                                        </dd>
                                    </div>
                                    <div className="flex items-center justify-between py-1.5 border-b border-slate-100 dark:border-slate-800">
                                        <dt className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wide">
                                            Lease Start
                                        </dt>
                                        <dd className="font-medium text-slate-700 dark:text-slate-300 text-right text-sm">
                                            {renter.lease_start ?? '-'}
                                        </dd>
                                    </div>
                                    <div className="flex items-center justify-between py-1.5 border-b border-slate-100 dark:border-slate-800">
                                        <dt className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wide">
                                            Lease End
                                        </dt>
                                        <dd className="font-medium text-slate-700 dark:text-slate-300 text-right text-sm">
                                            {renter.lease_end ?? '-'}
                                        </dd>
                                    </div>
                                    <div className="flex items-center justify-between py-1.5 border-b border-slate-100 dark:border-slate-800">
                                        <dt className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wide">
                                            Deposit Paid
                                        </dt>
                                        <dd className="font-semibold text-slate-900 dark:text-slate-100 text-right text-sm">
                                            {formatMoney(renter.deposit)}
                                        </dd>
                                    </div>
                                    <div className="flex items-center justify-between py-1.5 border-b border-slate-100 dark:border-slate-800">
                                        <dt className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wide">
                                            Outstanding
                                        </dt>
                                        <dd
                                            className={`font-semibold text-right text-sm ${
                                                Number(renter.balance) > 0
                                                    ? 'text-rose-600 dark:text-rose-400'
                                                    : 'text-slate-900 dark:text-slate-100'
                                            }`}
                                        >
                                            {formatMoney(renter.balance)}
                                        </dd>
                                    </div>
                                    <div className="flex items-center justify-between py-1.5">
                                        <dt className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wide">
                                            Account Credit
                                        </dt>
                                        <dd className="font-semibold text-emerald-600 dark:text-emerald-400 text-right text-sm">
                                            {formatMoney(renter.credit)}
                                        </dd>
                                    </div>
                                </dl>

                                <div className="mt-4 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/60 flex items-start gap-2.5 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                                    <i className="fas fa-circle-info text-blue-500 mt-0.5 shrink-0 text-sm" aria-hidden="true" />
                                    <span>
                                        Tenancy terms and pricing are managed by your property owner. Contact your landlord or caretaker to make updates.
                                    </span>
                                </div>
                            </div>
                        </section>
                    </aside>
                </div>
            </AppLayout>
        </>
    );
}
