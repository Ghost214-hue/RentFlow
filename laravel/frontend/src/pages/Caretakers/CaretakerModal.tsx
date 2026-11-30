import { useEffect, useState } from 'react';
import { useForm } from '@inertiajs/react';
import { DocumentUploadBox } from '@/components/ui';
import type { Caretaker, PropertyOption } from '@/types';

const fieldClass = 'w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white dark:bg-slate-800 dark:border-slate-700 dark:text-white';

const ID_TYPES = ['National ID', 'Passport', 'Driving License', 'Alien ID'];

interface Props {
    editing: Caretaker | null;
    properties: PropertyOption[];
    onClose: () => void;
}

function Field({ id, label, error, children }: {
    id: string; label: string; error?: string; children: React.ReactNode;
}) {
    return (
        <div>
            <label htmlFor={id} className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">{label}</label>
            {children}
            {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
        </div>
    );
}

export default function CaretakerModal({ editing, properties, onClose }: Props) {
    const [tab, setTab] = useState<'general' | 'id' | 'next_of_kin'>('general');

    const { data, setData, post, put, processing, errors, clearErrors } = useForm({
        name: '',
        email: '',
        phone: '',
        id_type: 'National ID',
        id_number: '',
        kra_pin: '',
        id_document: null as File | null,
        kra_document: null as File | null,
        next_of_kin_name: '',
        next_of_kin_phone: '',
        next_of_kin_email: '',
        next_of_kin_id_document: null as File | null,
        next_of_kin_kra_document: null as File | null,
        password: '',
        assigned_properties: [] as number[],
    });

    useEffect(() => {
        if (editing === null) return;

        setData({
            name: editing.name,
            email: editing.email,
            phone: editing.phone ?? '',
            id_type: 'National ID',
            id_number: editing.id_number ?? '',
            kra_pin: (editing as any).kra_pin ?? '',
            id_document: null,
            kra_document: null,
            next_of_kin_name: (editing as any).next_of_kin_name ?? '',
            next_of_kin_phone: (editing as any).next_of_kin_phone ?? '',
            next_of_kin_email: (editing as any).next_of_kin_email ?? '',
            next_of_kin_id_document: null,
            next_of_kin_kra_document: null,
            password: '',
            assigned_properties: editing.assigned_properties,
        });
    }, [editing, setData]);

    function toggleProperty(id: number) {
        setData(
            'assigned_properties',
            data.assigned_properties.includes(id)
                ? data.assigned_properties.filter((p) => p !== id)
                : [...data.assigned_properties, id],
        );
    }

    function submit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        clearErrors();

        const options = { preserveScroll: true };

        if (editing) {
            put(`/caretakers/${editing.id}`, options)
                .then(() => onClose())
                .catch((error: any) => {
                    // @ts-ignore
                    if (error?.status === 422) {
                        // @ts-ignore
                        Object.keys(error.errors).forEach((key: string) => {
                            // @ts-ignore
                            setErrors({ ...errors, [key]: error.errors[key][0] });
                        });
                    }
                });
            return;
        }

        post('/caretakers', options)
            .then(() => onClose())
            .catch((error: any) => {
                console.error('Error creating caretaker:', error);
            });
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm"
            onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
            role="dialog" aria-modal="true" aria-labelledby="caretaker-modal-title">
            <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl w-full max-w-xl max-h-[90vh] overflow-y-auto p-6"
                onClick={(e) => e.stopPropagation()}>
                <div className="flex items-center justify-between mb-4">
                    <div>
                        <h3 id="caretaker-modal-title" className="text-xl font-bold text-slate-900 dark:text-white">
                            {editing ? `Edit ${editing.name}` : 'Add Employee / Caretaker'}
                        </h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                            Staff profile, identification and supporting documents
                        </p>
                    </div>
                    <button type="button" onClick={onClose} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200" aria-label="Close">
                        <i className="fas fa-times text-xl" aria-hidden="true" />
                    </button>
                </div>

                {/* Tab selector */}
                <div className="flex gap-2 border-b border-slate-200 dark:border-slate-800 pb-3 mb-5">
                    <button
                        type="button"
                        onClick={() => setTab('general')}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                            tab === 'general'
                                ? 'bg-blue-600 text-white shadow-sm'
                                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
                        }`}
                    >
                        <i className="fas fa-user-gear text-xs" /> General
                    </button>
                    <button
                        type="button"
                        onClick={() => setTab('id')}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                            tab === 'id'
                                ? 'bg-emerald-600 text-white shadow-sm'
                                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
                        }`}
                    >
                        <i className="fas fa-id-card text-xs" /> Identification
                    </button>
                    <button
                        type="button"
                        onClick={() => setTab('next_of_kin')}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                            tab === 'next_of_kin'
                                ? 'bg-teal-600 text-white shadow-sm'
                                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
                        }`}
                    >
                        <i className="fas fa-users text-xs" /> Next of Kin
                    </button>
                </div>

                <form onSubmit={submit} className="space-y-4" noValidate>
                    {/* TAB 1: GENERAL */}
                    {tab === 'general' && (
                        <div className="space-y-4">
                            <Field id="caretakerName" label="Full Name" error={errors.name}>
                                <input id="caretakerName" value={data.name}
                                    onChange={(e) => setData('name', e.target.value)} className={fieldClass} required />
                            </Field>

                            <Field id="caretakerEmail" label="Email" error={errors.email}>
                                <input id="caretakerEmail" type="email" value={data.email}
                                    onChange={(e) => setData('email', e.target.value)} className={fieldClass} required />
                            </Field>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <Field id="caretakerPhone" label="Phone" error={errors.phone}>
                                    <input id="caretakerPhone" value={data.phone}
                                        onChange={(e) => setData('phone', e.target.value)} className={fieldClass} />
                                </Field>
                                <Field id="caretakerIdNumber" label="ID Number" error={errors.id_number}>
                                    <input id="caretakerIdNumber" value={data.id_number}
                                        onChange={(e) => setData('id_number', e.target.value)} className={fieldClass} />
                                </Field>
                            </div>

                            {!editing && (
                                <Field id="caretakerPassword" label="Password (optional)" error={errors.password}>
                                    <input id="caretakerPassword" type="password" value={data.password}
                                        onChange={(e) => setData('password', e.target.value)}
                                        className={fieldClass}
                                        placeholder="Leave blank to send a setup link" />
                                </Field>
                            )}

                            <fieldset>
                                <legend className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                                    Assigned properties
                                </legend>

                                {properties.length === 0 ? (
                                    <p className="text-sm text-slate-400">No properties available.</p>
                                ) : (
                                    <div className="space-y-2 max-h-40 overflow-y-auto">
                                        {properties.map((p) => (
                                            <label key={p.id} className="flex items-center gap-2 cursor-pointer">
                                                <input
                                                    type="checkbox"
                                                    checked={data.assigned_properties.includes(p.id)}
                                                    onChange={() => toggleProperty(p.id)}
                                                    className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                                                />
                                                <span className="text-sm text-slate-700 dark:text-slate-300">{p.name}</span>
                                            </label>
                                        ))}
                                    </div>
                                )}
                            </fieldset>
                        </div>
                    )}

                    {/* TAB 2: IDENTIFICATION */}
                    {tab === 'id' && (
                        <div className="rounded-2xl border border-emerald-100/90 bg-emerald-50/40 dark:border-emerald-900/30 dark:bg-emerald-950/10 p-5 space-y-4">
                            <div className="flex items-center gap-3 mb-2">
                                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm">
                                    <i className="fas fa-id-card text-base" aria-hidden="true" />
                                </div>
                                <div>
                                    <h4 className="font-bold text-slate-900 dark:text-slate-100 text-sm">Identification</h4>
                                    <p className="text-xs text-slate-500 dark:text-slate-400">ID details and supporting documents</p>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <Field id="caretakerIdType" label="ID Type">
                                    <div className="relative">
                                        <i className="fas fa-tag absolute left-3.5 top-3.5 text-slate-400 text-sm" aria-hidden="true" />
                                        <select
                                            id="caretakerIdType"
                                            value={data.id_type}
                                            onChange={(e) => setData('id_type', e.target.value)}
                                            className={`${fieldClass} pl-10`}
                                        >
                                            {ID_TYPES.map((t) => (
                                                <option key={t} value={t}>{t}</option>
                                            ))}
                                        </select>
                                    </div>
                                </Field>

                                <Field id="caretakerIdNum" label="ID Number *">
                                    <div className="relative">
                                        <span className="absolute left-3.5 top-2.5 text-slate-400 font-bold text-sm">#</span>
                                        <input
                                            id="caretakerIdNum"
                                            value={data.id_number}
                                            onChange={(e) => setData('id_number', e.target.value)}
                                            className={`${fieldClass} pl-9`}
                                            placeholder="384696495"
                                        />
                                    </div>
                                </Field>
                            </div>

                            <div>
                                <Field id="caretakerKraPin" label="KRA PIN">
                                    <div className="relative">
                                        <span className="absolute left-3.5 top-2.5 text-slate-400 font-bold text-sm">#</span>
                                        <input
                                            id="caretakerKraPin"
                                            value={data.kra_pin}
                                            onChange={(e) => setData('kra_pin', e.target.value)}
                                            className={`${fieldClass} pl-9`}
                                            placeholder="e.g. A123456789B"
                                        />
                                    </div>
                                </Field>
                                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5">
                                    Enter the employee's KRA PIN manually. You can also upload the KRA document below.
                                </p>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                                <DocumentUploadBox
                                    label="ID Document"
                                    promptText="Click to upload ID scan"
                                    value={data.id_document}
                                    onChange={(file) => setData('id_document', file)}
                                />
                                <DocumentUploadBox
                                    label="KRA Pin Document"
                                    promptText="Click to upload KRA pin"
                                    value={data.kra_document}
                                    onChange={(file) => setData('kra_document', file)}
                                />
                            </div>
                        </div>
                    )}

                    {/* TAB 3: NEXT OF KIN */}
                    {tab === 'next_of_kin' && (
                        <div className="rounded-2xl border border-teal-100/90 bg-teal-50/40 dark:border-teal-900/30 dark:bg-teal-950/10 p-5 space-y-4">
                            <div className="flex items-center gap-3 mb-2">
                                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-teal-600 text-white shadow-sm">
                                    <i className="fas fa-users text-base" aria-hidden="true" />
                                </div>
                                <div>
                                    <h4 className="font-bold text-slate-900 dark:text-slate-100 text-sm">Next of Kin</h4>
                                    <p className="text-xs text-slate-500 dark:text-slate-400">Emergency contact person details</p>
                                </div>
                            </div>

                            <Field id="caretakerKinName" label="Full Name">
                                <div className="relative">
                                    <i className="fas fa-user absolute left-3.5 top-3.5 text-slate-400 text-sm" aria-hidden="true" />
                                    <input
                                        id="caretakerKinName"
                                        value={data.next_of_kin_name}
                                        onChange={(e) => setData('next_of_kin_name', e.target.value)}
                                        className={`${fieldClass} pl-10`}
                                        placeholder="Cosmus Mbai Mutuku"
                                    />
                                </div>
                            </Field>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <Field id="caretakerKinPhone" label="Phone Number">
                                    <div className="relative">
                                        <i className="fas fa-phone absolute left-3.5 top-3.5 text-slate-400 text-sm" aria-hidden="true" />
                                        <input
                                            id="caretakerKinPhone"
                                            type="tel"
                                            value={data.next_of_kin_phone}
                                            onChange={(e) => setData('next_of_kin_phone', e.target.value)}
                                            className={`${fieldClass} pl-10`}
                                            placeholder="0729066730"
                                        />
                                    </div>
                                </Field>
                                <Field id="caretakerKinEmail" label="Email Address">
                                    <div className="relative">
                                        <i className="fas fa-envelope absolute left-3.5 top-3.5 text-slate-400 text-sm" aria-hidden="true" />
                                        <input
                                            id="caretakerKinEmail"
                                            type="email"
                                            value={data.next_of_kin_email}
                                            onChange={(e) => setData('next_of_kin_email', e.target.value)}
                                            className={`${fieldClass} pl-10`}
                                            placeholder="cosmbai@gmail.com"
                                        />
                                    </div>
                                </Field>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                                <DocumentUploadBox
                                    label="Next of Kin ID Document"
                                    promptText="Upload ID"
                                    value={data.next_of_kin_id_document}
                                    onChange={(file) => setData('next_of_kin_id_document', file)}
                                />
                                <DocumentUploadBox
                                    label="Next of Kin KRA Pin"
                                    promptText="Upload KRA Pin"
                                    value={data.next_of_kin_kra_document}
                                    onChange={(file) => setData('next_of_kin_kra_document', file)}
                                />
                            </div>
                        </div>
                    )}

                    <div className="flex justify-between items-center gap-3 pt-3 border-t border-slate-200 dark:border-slate-800">
                        <div className="flex gap-2">
                            {tab !== 'general' && (
                                <button
                                    type="button"
                                    onClick={() => setTab(tab === 'next_of_kin' ? 'id' : 'general')}
                                    className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-medium hover:bg-slate-50 text-xs inline-flex items-center gap-1.5"
                                >
                                    <i className="fas fa-arrow-left text-xs" /> Back
                                </button>
                            )}
                            {tab !== 'next_of_kin' && (
                                <button
                                    type="button"
                                    onClick={() => setTab(tab === 'general' ? 'id' : 'next_of_kin')}
                                    className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-medium hover:bg-slate-200 text-xs inline-flex items-center gap-1.5"
                                >
                                    Next <i className="fas fa-arrow-right text-xs" />
                                </button>
                            )}
                        </div>

                        <div className="flex gap-2">
                            <button type="button" onClick={onClose}
                                className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-medium hover:bg-slate-50 text-sm">
                                Cancel
                            </button>
                            <button type="submit" disabled={processing}
                                className="px-5 py-2.5 bg-gradient-to-r from-blue-600 to-blue-700 text-white font-semibold rounded-xl shadow-lg shadow-blue-500/30 hover:shadow-blue-500/40 transition-all disabled:opacity-60 text-sm">
                                {processing ? 'Saving...' : editing ? 'Save Changes' : 'Add Employee'}
                            </button>
                        </div>
                    </div>
                </form>
            </div>
        </div>
    );
}