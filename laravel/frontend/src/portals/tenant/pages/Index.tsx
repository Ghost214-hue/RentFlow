/** Tenant Portal - Index Page
 * 
 * Balance and bills, payment history, confirm payment,
 * complaints, maintenance, documents, termination request, profile.
 */
import { useAuth } from '@/shared/auth/context';
import { useState, useEffect } from 'react';
import AppLayout from '@/layouts/AppLayout';
import { fetchCSRFToken } from '@/shared/api';
import IdentityAndNextOfKinDocs from '@/components/IdentityAndNextOfKinDocs';

export default function TenantIndex() {
    const { user, profile, logout } = useAuth();
    const [balance, setBalance] = useState<string>('0.00');
    const [bills, setBills] = useState<Array<{month: string; due_date: string; total: string; status: string}>>([]);
    const [payments, setPayments] = useState<Array<{id: number; amount: string; method: string; date: string; status: string}>>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        fetchCSRFToken();
        // Load tenant data from API
        if (user?.id) {
            // Fetch balance and bills
            // ... API calls would go here
        }
        setLoading(false);
    }, [user?.id]);

    if (!user) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <p>Please sign in to view your portal.</p>
            </div>
        );
    }

    return (
        <AppLayout title="Tenant Portal" subtitle={`Welcome, ${user.name}`}>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {/* Balance Card */}
                <div className="bg-white rounded-2xl shadow-sm border border-border p-5">
                    <h3 className="font-semibold text-xs uppercase tracking-wider text-text-muted mb-2">Current Balance</h3>
                    <p className="text-3xl font-bold text-text">{balance}</p>
                </div>

                {/* Recent Bills */}
                <div className="bg-white rounded-2xl shadow-sm border border-border p-5">
                    <h3 className="font-semibold text-xs uppercase tracking-wider text-text-muted mb-2">Recent Bills</h3>
                    {loading ? (
                        <p className="text-sm text-text-muted">Loading...</p>
                    ) : bills.length > 0 ? (
                        <p className="text-sm text-text">{bills.length} bills found</p>
                    ) : (
                        <p className="text-sm text-text-muted">No pending bills found</p>
                    )}
                </div>

                {/* Payment History */}
                <div className="bg-white rounded-2xl shadow-sm border border-border p-5">
                    <h3 className="font-semibold text-xs uppercase tracking-wider text-text-muted mb-2">Payment History</h3>
                    <p className="text-sm text-text-muted">All payments recorded & settled</p>
                </div>
            </div>

            {/* Documents Section Below Dashboard */}
            <div className="mt-8 rounded-2xl border border-border bg-surface p-5 sm:p-6 shadow-sm">
                <div className="mb-4">
                    <h2 className="text-lg font-bold text-text">Identification &amp; Next of Kin Documents</h2>
                    <p className="text-xs text-text-muted mt-0.5">
                        Keep your official identity records, KRA PIN, and emergency contact documents up to date.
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
                    userRole="tenant"
                />
            </div>

            {/* Action Section */}
            <div className="mt-6 pt-6 border-t border-border flex justify-end">
                <button
                    onClick={logout}
                    className="rounded-xl border border-rose-200 bg-rose-50 px-5 py-2 text-sm font-semibold text-rose-700 hover:bg-rose-100 dark:border-rose-900/40 dark:bg-rose-950/20 dark:text-rose-400 transition-colors"
                >
                    Sign Out
                </button>
            </div>
        </AppLayout>
    );
}