/** Caretaker Portal - Profile Page
 * 
 * Displays caretaker profile and assigned properties overview.
 */
import { useAuth } from '@/shared/auth/context';
import { useState } from 'react';
import AppLayout from '@/layouts/AppLayout';
import IdentityAndNextOfKinDocs from '@/components/IdentityAndNextOfKinDocs';

export default function CaretakerProfile() {
    const { user, profile } = useAuth();
    const [editing, setEditing] = useState(false);

    if (!user) {
        return <p>Please sign in to view your profile.</p>;
    }

    return (
        <AppLayout title="My Profile" subtitle="RentFlow">
            <div className="max-w-2xl mx-auto space-y-6">
                <div className="rounded-2xl border border-border bg-surface p-5 sm:p-6 shadow-sm">
                    <div className="mb-4">
                        <h2 className="text-xl font-bold text-text mb-1">Employee Profile</h2>
                        <p className="text-xs text-text-muted">
                            <strong>Role:</strong> {profile?.charAt(0).toUpperCase() + profile?.slice(1) ?? 'Caretaker / Staff'}
                        </p>
                    </div>

                    <form className="space-y-4">
                        <div>
                            <label className="block text-sm font-semibold text-text mb-1">Full Name</label>
                            <input
                                className="w-full px-4 py-2.5 rounded-xl border border-border bg-surface text-text"
                                type="text"
                                value={user.name || ''}
                                onChange={(e) => {/* would save */}}
                                disabled={editing}
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-semibold text-text mb-1">Email Address</label>
                            <input
                                className="w-full px-4 py-2.5 rounded-xl border border-border bg-surface text-text"
                                type="email"
                                value={user.email || ''}
                                onChange={(e) => {/* would save */}}
                                disabled={editing}
                            />
                        </div>

                        {editing ? (
                            <div className="mt-4 flex justify-end space-x-2">
                                <button
                                    onClick={() => setEditing(false)}
                                    className="px-4 py-2 bg-surface-raised border border-border text-text rounded-xl hover:bg-surface"
                                >
                                    Cancel
                                </button>
                            </div>
                        ) : (
                            <div className="mt-4 flex justify-end">
                                <button
                                    onClick={() => setEditing(true)}
                                    className="px-5 py-2.5 bg-primary text-white font-semibold rounded-xl hover:bg-primary/90"
                                >
                                    Edit Contact
                                </button>
                            </div>
                        )}
                    </form>
                </div>

                {/* Identification & Next of Kin Documents for Employee Profile */}
                <div className="rounded-2xl border border-border bg-surface p-5 sm:p-6 shadow-sm">
                    <div className="mb-4">
                        <h2 className="text-lg font-bold text-text">Employee Verification &amp; Next of Kin</h2>
                        <p className="text-xs text-text-muted mt-0.5">
                            Upload your official National ID scan, KRA PIN document, and emergency contact records.
                        </p>
                    </div>

                    <IdentityAndNextOfKinDocs
                        initialData={{
                            id_number: (user as any)?.id_number ?? '',
                            kra_pin: (user as any)?.kra_pin ?? '',
                            next_of_kin_name: (user as any)?.next_of_kin_name ?? '',
                            next_of_kin_phone: (user as any)?.next_of_kin_phone ?? '',
                            next_of_kin_email: (user as any)?.next_of_kin_email ?? '',
                        }}
                        userRole="employee"
                    />
                </div>
            </div>
        </AppLayout>
    );
}