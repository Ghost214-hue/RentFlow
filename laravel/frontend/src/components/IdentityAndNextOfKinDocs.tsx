import { useState } from 'react';
import { DocumentUploadBox } from '@/components/ui';

interface IdentityAndNextOfKinDocsProps {
    initialData?: {
        id_type?: string;
        id_number?: string;
        kra_pin?: string;
        id_document?: string | File | null;
        kra_document?: string | File | null;
        next_of_kin_name?: string;
        next_of_kin_phone?: string;
        next_of_kin_email?: string;
        next_of_kin_id_document?: string | File | null;
        next_of_kin_kra_document?: string | File | null;
    };
    onSave?: (data: any) => Promise<void> | void;
    userRole?: 'tenant' | 'employee';
}

const ID_TYPES = ['National ID', 'Passport', 'Driving License', 'Alien ID', 'Birth Certificate'];

export function IdentityAndNextOfKinDocs({
    initialData = {},
    onSave,
    userRole = 'tenant',
}: IdentityAndNextOfKinDocsProps) {
    const [activeTab, setActiveTab] = useState<'id' | 'next_of_kin'>('id');
    const [idType, setIdType] = useState(initialData.id_type || 'National ID');
    const [idNumber, setIdNumber] = useState(initialData.id_number || '');
    const [kraPin, setKraPin] = useState(initialData.kra_pin || '');
    const [idDocument, setIdDocument] = useState<File | string | null>(initialData.id_document || null);
    const [kraDocument, setKraDocument] = useState<File | string | null>(initialData.kra_document || null);

    const [nextOfKinName, setNextOfKinName] = useState(initialData.next_of_kin_name || '');
    const [nextOfKinPhone, setNextOfKinPhone] = useState(initialData.next_of_kin_phone || '');
    const [nextOfKinEmail, setNextOfKinEmail] = useState(initialData.next_of_kin_email || '');
    const [nextOfKinIdDocument, setNextOfKinIdDocument] = useState<File | string | null>(
        initialData.next_of_kin_id_document || null
    );
    const [nextOfKinKraDocument, setNextOfKinKraDocument] = useState<File | string | null>(
        initialData.next_of_kin_kra_document || null
    );

    const [isSaving, setIsSaving] = useState(false);
    const [saveSuccess, setSaveSuccess] = useState(false);

    const roleName = userRole === 'employee' ? 'employee' : 'tenant';

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSaving(true);
        setSaveSuccess(false);

        try {
            if (onSave) {
                await onSave({
                    id_type: idType,
                    id_number: idNumber,
                    kra_pin: kraPin,
                    id_document: idDocument,
                    kra_document: kraDocument,
                    next_of_kin_name: nextOfKinName,
                    next_of_kin_phone: nextOfKinPhone,
                    next_of_kin_email: nextOfKinEmail,
                    next_of_kin_id_document: nextOfKinIdDocument,
                    next_of_kin_kra_document: nextOfKinKraDocument,
                });
            } else {
                // Simulate quick save feedback if no explicit handler is passed
                await new Promise((r) => setTimeout(r, 600));
            }
            setSaveSuccess(true);
            setTimeout(() => setSaveSuccess(false), 3500);
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="w-full">
            {/* Step navigation / Tab pill switcher */}
            <div className="flex items-center justify-between border-b border-border/80 pb-3 mb-5">
                <div className="flex items-center gap-2">
                    <button
                        type="button"
                        onClick={() => setActiveTab('id')}
                        className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs sm:text-sm font-bold transition-all ${
                            activeTab === 'id'
                                ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20'
                                : 'bg-surface text-text-muted hover:text-text border border-border'
                        }`}
                    >
                        <span className={`flex h-5 w-5 items-center justify-center rounded-full text-xs ${
                            activeTab === 'id' ? 'bg-white/20 text-white' : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                        }`}>
                            1
                        </span>
                        <span>Identification</span>
                    </button>

                    <button
                        type="button"
                        onClick={() => setActiveTab('next_of_kin')}
                        className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs sm:text-sm font-bold transition-all ${
                            activeTab === 'next_of_kin'
                                ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20'
                                : 'bg-surface text-text-muted hover:text-text border border-border'
                        }`}
                    >
                        <span className={`flex h-5 w-5 items-center justify-center rounded-full text-xs ${
                            activeTab === 'next_of_kin' ? 'bg-white/20 text-white' : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                        }`}>
                            2
                        </span>
                        <span>Next of Kin</span>
                    </button>
                </div>

                {saveSuccess && (
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-3 py-1 rounded-full border border-emerald-200">
                        <i className="fas fa-check-circle" /> Documents Updated
                    </span>
                )}
            </div>

            <form onSubmit={handleSave} noValidate>
                {/* TAB 1: IDENTIFICATION */}
                {activeTab === 'id' && (
                    <div className="rounded-2xl border border-emerald-100/90 bg-emerald-50/40 dark:border-emerald-900/30 dark:bg-emerald-950/10 p-5 sm:p-6 shadow-sm">
                        <div className="flex items-center gap-3 mb-5">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm">
                                <i className="fas fa-id-card text-lg" aria-hidden="true" />
                            </div>
                            <div>
                                <h4 className="font-bold text-slate-900 dark:text-slate-100 text-base">Identification</h4>
                                <p className="text-xs text-slate-500 dark:text-slate-400">ID details and supporting documents</p>
                            </div>
                        </div>

                        <div className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label htmlFor="docIdType" className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                                        ID Type
                                    </label>
                                    <div className="relative">
                                        <i className="fas fa-tag absolute left-3.5 top-3.5 text-slate-400 text-sm" aria-hidden="true" />
                                        <select
                                            id="docIdType"
                                            value={idType}
                                            onChange={(e) => setIdType(e.target.value)}
                                            className="w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 py-2.5 text-sm text-slate-800 shadow-sm focus:border-emerald-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                                        >
                                            {ID_TYPES.map((t) => (
                                                <option key={t} value={t}>{t}</option>
                                            ))}
                                        </select>
                                    </div>
                                </div>

                                <div>
                                    <label htmlFor="docIdNumber" className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                                        ID Number <span className="text-rose-500">*</span>
                                    </label>
                                    <div className="relative">
                                        <span className="absolute left-3.5 top-2.5 text-slate-400 font-bold text-sm">#</span>
                                        <input
                                            id="docIdNumber"
                                            value={idNumber}
                                            onChange={(e) => setIdNumber(e.target.value)}
                                            placeholder="384696495"
                                            required
                                            className="w-full rounded-xl border border-slate-200 bg-white pl-9 pr-4 py-2.5 text-sm text-slate-800 shadow-sm focus:border-emerald-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div>
                                <label htmlFor="docKraPin" className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                                    KRA PIN
                                </label>
                                <div className="relative">
                                    <span className="absolute left-3.5 top-2.5 text-slate-400 font-bold text-sm">#</span>
                                    <input
                                        id="docKraPin"
                                        value={kraPin}
                                        onChange={(e) => setKraPin(e.target.value)}
                                        placeholder="e.g. A123456789B"
                                        className="w-full rounded-xl border border-slate-200 bg-white pl-9 pr-4 py-2.5 text-sm text-slate-800 shadow-sm focus:border-emerald-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                                    />
                                </div>
                                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5">
                                    Enter the {roleName}'s KRA PIN manually. You can also upload the KRA document below.
                                </p>
                            </div>

                            {/* Supporting document uploads */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                                <DocumentUploadBox
                                    label="ID Document"
                                    promptText="Click to upload ID scan"
                                    value={idDocument}
                                    onChange={(file) => setIdDocument(file)}
                                />
                                <DocumentUploadBox
                                    label="KRA Pin Document"
                                    promptText="Click to upload KRA pin"
                                    value={kraDocument}
                                    onChange={(file) => setKraDocument(file)}
                                />
                            </div>
                        </div>

                        <div className="flex justify-between items-center gap-3 mt-6 pt-4 border-t border-emerald-100 dark:border-slate-700">
                            <span className="text-xs text-slate-500">Step 1 of 2</span>
                            <div className="flex gap-2">
                                <button
                                    type="button"
                                    onClick={() => setActiveTab('next_of_kin')}
                                    className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl text-sm shadow-sm inline-flex items-center gap-2 transition-all"
                                >
                                    <span>Next</span>
                                    <i className="fas fa-arrow-right text-xs" />
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* TAB 2: NEXT OF KIN */}
                {activeTab === 'next_of_kin' && (
                    <div className="rounded-2xl border border-emerald-100/90 bg-emerald-50/40 dark:border-emerald-900/30 dark:bg-emerald-950/10 p-5 sm:p-6 shadow-sm">
                        <div className="flex items-center gap-3 mb-5">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm">
                                <i className="fas fa-users text-lg" aria-hidden="true" />
                            </div>
                            <div>
                                <h4 className="font-bold text-slate-900 dark:text-slate-100 text-base">Next of Kin</h4>
                                <p className="text-xs text-slate-500 dark:text-slate-400">Emergency contact person details</p>
                            </div>
                        </div>

                        <div className="space-y-4">
                            <div>
                                <label htmlFor="docKinName" className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                                    Full Name <span className="text-rose-500">*</span>
                                </label>
                                <div className="relative">
                                    <i className="fas fa-user absolute left-3.5 top-3.5 text-slate-400 text-sm" aria-hidden="true" />
                                    <input
                                        id="docKinName"
                                        value={nextOfKinName}
                                        onChange={(e) => setNextOfKinName(e.target.value)}
                                        placeholder="Cosmus Mbai Mutuku"
                                        required
                                        className="w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 py-2.5 text-sm text-slate-800 shadow-sm focus:border-emerald-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label htmlFor="docKinPhone" className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                                        Phone Number <span className="text-rose-500">*</span>
                                    </label>
                                    <div className="relative">
                                        <i className="fas fa-phone absolute left-3.5 top-3.5 text-slate-400 text-sm" aria-hidden="true" />
                                        <input
                                            id="docKinPhone"
                                            type="tel"
                                            value={nextOfKinPhone}
                                            onChange={(e) => setNextOfKinPhone(e.target.value)}
                                            placeholder="0729066730"
                                            required
                                            className="w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 py-2.5 text-sm text-slate-800 shadow-sm focus:border-emerald-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label htmlFor="docKinEmail" className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                                        Email Address
                                    </label>
                                    <div className="relative">
                                        <i className="fas fa-envelope absolute left-3.5 top-3.5 text-slate-400 text-sm" aria-hidden="true" />
                                        <input
                                            id="docKinEmail"
                                            type="email"
                                            value={nextOfKinEmail}
                                            onChange={(e) => setNextOfKinEmail(e.target.value)}
                                            placeholder="cosmbai@gmail.com"
                                            className="w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 py-2.5 text-sm text-slate-800 shadow-sm focus:border-emerald-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Supporting document uploads */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                                <DocumentUploadBox
                                    label="Next of Kin ID Document"
                                    promptText="Upload ID"
                                    value={nextOfKinIdDocument}
                                    onChange={(file) => setNextOfKinIdDocument(file)}
                                />
                                <DocumentUploadBox
                                    label="Next of Kin KRA Pin"
                                    promptText="Upload KRA Pin"
                                    value={nextOfKinKraDocument}
                                    onChange={(file) => setNextOfKinKraDocument(file)}
                                />
                            </div>
                        </div>

                        <div className="flex justify-between items-center gap-3 mt-6 pt-4 border-t border-emerald-100 dark:border-slate-700">
                            <button
                                type="button"
                                onClick={() => setActiveTab('id')}
                                className="px-4 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-semibold rounded-xl text-sm shadow-sm inline-flex items-center gap-2 hover:bg-slate-50 transition-all"
                            >
                                <i className="fas fa-arrow-left text-xs" />
                                <span>Back</span>
                            </button>

                            <button
                                type="submit"
                                disabled={isSaving}
                                className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl text-sm shadow-sm inline-flex items-center gap-2 disabled:opacity-60 transition-all"
                            >
                                {isSaving ? (
                                    <>
                                        <i className="fas fa-spinner fa-spin text-xs" />
                                        <span>Saving Documents...</span>
                                    </>
                                ) : (
                                    <>
                                        <i className="fas fa-check text-xs" />
                                        <span>Save Documents</span>
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                )}
            </form>
        </div>
    );
}

export default IdentityAndNextOfKinDocs;
