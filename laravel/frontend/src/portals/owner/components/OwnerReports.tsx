/** Owner Portal - Reports Component & Hook
 * 
 * Provides aggregated reporting shortcuts connecting Bills, Payments, Expenses, and Dashboard
 * to detailed financial and portfolio reports.
 */
import { useAuth } from '@/shared/auth/context';
import { useState, useEffect } from 'react';
import { Link } from '@inertiajs/react';

export function useOwnerReports() {
    const { user } = useAuth();
    const [reports, setReports] = useState<Array<{id: number; type: string; title: string; data: any; generated: string}>>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        setLoading(false);
    }, [user?.id]);

    return {
        reports,
        setReports,
        loading,
        error,
        refresh: () => {
            setLoading(true);
            setLoading(false);
        }
    };
}

export default function OwnerReports() {
    const { user } = useAuth();
    if (!user) {
        return null;
    }

    const sections = [
        {
            title: 'Revenue & Rent Receipts',
            desc: 'Consolidated collections, M-Pesa receipts, and rent inflows',
            href: '/reports?tab=revenue&filter=month_collected',
            icon: 'fa-money-bill-trend-up',
            tone: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
            badge: 'Inflows',
            related: [
                { label: 'View All Payments', href: '/payments' },
                { label: 'Lifetime Revenue', href: '/reports?tab=revenue&filter=all_collected' },
            ],
        },
        {
            title: 'Operating Expenses & Costs',
            desc: 'Maintenance work orders, utility costs, and portfolio expenses',
            href: '/reports?tab=revenue&filter=month_expenses',
            icon: 'fa-wallet',
            tone: 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20',
            badge: 'Outflows',
            related: [
                { label: 'Manage Expenses', href: '/expenses' },
                { label: 'All-Time Costs', href: '/reports?tab=revenue&filter=all_expenses' },
            ],
        },
        {
            title: 'Billing & Collection Ledger',
            desc: 'Per-unit bill breakdown, paid in full status, and past-due arrears',
            href: '/reports?tab=billing',
            icon: 'fa-file-invoice-dollar',
            tone: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20',
            badge: 'Invoicing',
            related: [
                { label: 'Outstanding Balances', href: '/reports?tab=billing&filter=outstanding' },
                { label: 'Past-Due Arrears', href: '/reports?tab=billing&filter=overdue' },
            ],
        },
        {
            title: 'Occupancy & Vacancy Directory',
            desc: 'Unit saturation, tenant tenancies, pending vacate notices, and lost rent',
            href: '/reports?tab=occupancy',
            icon: 'fa-building-user',
            tone: 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20',
            badge: 'Tenancy',
            related: [
                { label: 'Occupied Units', href: '/reports?tab=occupancy&filter=occupied' },
                { label: 'Vacant Units', href: '/reports?tab=occupancy&filter=vacant' },
            ],
        },
    ];

    return (
        <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <div>
                    <h3 className="text-base font-bold text-text">Owner Reports & Financial Summary</h3>
                    <p className="text-xs text-text-muted">Direct navigation and summarized links to portfolio analytics</p>
                </div>
                <Link
                    href="/reports"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-primary/30 bg-primary/10 px-3 py-1.5 text-xs font-semibold text-primary hover:bg-primary/20 transition-colors w-fit"
                >
                    <span>Open Full Reports Suite</span>
                    <i className="fas fa-arrow-right text-[10px]" />
                </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {sections.map((sec) => (
                    <div key={sec.title} className="rounded-2xl border border-border bg-surface p-4 shadow-sm hover:border-primary/40 transition-all">
                        <div className="flex items-start justify-between gap-3">
                            <div className="flex items-center gap-3">
                                <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${sec.tone}`}>
                                    <i className={`fas ${sec.icon} text-sm`} />
                                </span>
                                <div>
                                    <Link href={sec.href} className="font-bold text-sm text-text hover:text-primary transition-colors">
                                        {sec.title}
                                    </Link>
                                    <p className="text-xs text-text-muted mt-0.5">{sec.desc}</p>
                                </div>
                            </div>
                            <span className="shrink-0 rounded-full bg-surface-raised px-2 py-0.5 text-[11px] font-semibold text-text-muted border border-border">
                                {sec.badge}
                            </span>
                        </div>
                        <div className="mt-3 pt-3 border-t border-border/60 flex items-center gap-4 text-xs">
                            {sec.related.map((rel) => (
                                <Link
                                    key={rel.label}
                                    href={rel.href}
                                    className="font-semibold text-primary hover:underline text-[11px]"
                                >
                                    {rel.label} →
                                </Link>
                            ))}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
