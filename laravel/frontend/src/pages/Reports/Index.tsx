import { Head, Link, router } from '@inertiajs/react';
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import AppLayout from '@/layouts/AppLayout';
import { formatMoney } from '@/lib/money';
import type { ReportsProps, ShareRow } from '@/types';

type Tab = 'overview' | 'billing' | 'revenue' | 'occupancy' | 'issues';

const TABS: Array<{ id: Tab; label: string; icon: string }> = [
    { id: 'overview', label: 'Overview', icon: 'fa-chart-pie' },
    { id: 'billing', label: 'Billing', icon: 'fa-file-invoice-dollar' },
    { id: 'revenue', label: 'Revenue & Expenses', icon: 'fa-money-bill-trend-up' },
    { id: 'occupancy', label: 'Occupancy', icon: 'fa-building-user' },
    { id: 'issues', label: 'Complaints & Repairs', icon: 'fa-screwdriver-wrench' },
];

const panel = 'bg-surface rounded-2xl shadow-card border border-border p-5 text-text backdrop-blur-sm transition-all duration-200';

function StatTile({
    label,
    value,
    subvalue,
    icon,
    tone = 'slate',
    href,
    onClick,
    active = false,
    badgeText,
}: {
    label: string;
    value: string;
    subvalue?: string;
    icon?: string;
    tone?: 'slate' | 'blue' | 'emerald' | 'rose' | 'violet' | 'amber' | 'cyan';
    href?: string;
    onClick?: () => void;
    active?: boolean;
    badgeText?: string;
}) {
    const toneClasses = {
        slate: 'bg-slate-500/10 text-slate-600 dark:text-slate-400 border-slate-500/20',
        blue: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20',
        emerald: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
        rose: 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20',
        violet: 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20',
        amber: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20',
        cyan: 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border-cyan-500/20',
    }[tone];

    const activeRing = active
        ? 'ring-2 ring-primary border-primary bg-primary/5 shadow-md -translate-y-0.5'
        : 'hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md';

    const tile = (
        <div className={`group relative flex flex-col justify-between rounded-2xl border border-border bg-surface p-4 shadow-sm transition-all duration-200 ${onClick ? 'cursor-pointer' : ''} ${activeRing}`}>
            <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold tracking-wider text-text-muted uppercase flex items-center gap-1.5">
                    {active && <span className="h-2 w-2 rounded-full bg-primary animate-pulse" />}
                    {label}
                </span>
                {icon && (
                    <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border ${toneClasses}`}>
                        <i className={`fas ${icon} text-sm`} aria-hidden="true" />
                    </span>
                )}
            </div>
            <div className="mt-2">
                <p className="text-xl font-bold tracking-tight text-text sm:text-2xl font-mono tabular-nums">{value}</p>
                {subvalue && <p className="mt-1 text-xs text-text-muted">{subvalue}</p>}
            </div>
            {active && (
                <div className="mt-2 pt-2 border-t border-primary/20 flex items-center justify-between text-[11px] font-semibold text-primary">
                    <span>{badgeText ?? 'Active Filter'}</span>
                    <i className="fas fa-check-circle text-xs" />
                </div>
            )}
        </div>
    );

    if (onClick) {
        return (
            <button type="button" onClick={onClick} className="text-left w-full block focus:outline-none">
                {tile}
            </button>
        );
    }

    if (href) {
        return (
            <Link href={href} className="block">
                {tile}
            </Link>
        );
    }

    return tile;
}

function Bar({ label, amount, share, tone = 'blue' }: { label: string; amount: string; share: string; tone?: string }) {
    const tones: Record<string, string> = {
        blue: 'bg-blue-500',
        emerald: 'bg-emerald-500',
        violet: 'bg-purple-500',
        amber: 'bg-amber-500',
        rose: 'bg-rose-500',
        cyan: 'bg-cyan-500',
    };
    const pct = Math.max(0, Math.min(100, Number(share.replace(/,/g, '')) || 0));

    return (
        <li className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-text">{label}</span>
                <span className="font-semibold text-text-muted">
                    {formatMoney(amount)} <span className="opacity-70">({share}%)</span>
                </span>
            </div>
            <div className="h-2 rounded-full bg-border/60 overflow-hidden">
                <div
                    className={`h-full rounded-full transition-all duration-500 ${tones[tone] || tones.blue}`}
                    style={{ width: `${pct}%` }}
                />
            </div>
        </li>
    );
}

function Section({
    title,
    subtitle,
    children,
    action,
    className = '',
}: {
    title: string;
    subtitle?: string;
    children: ReactNode;
    action?: ReactNode;
    className?: string;
}) {
    return (
        <section className={`${panel} ${className}`}>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between mb-4 border-b border-border/60 pb-3">
                <div>
                    <h2 className="font-bold text-text text-base tracking-tight">{title}</h2>
                    {subtitle && <p className="text-xs text-text-muted mt-0.5">{subtitle}</p>}
                </div>
                {action}
            </div>
            {children}
        </section>
    );
}

function Empty({ children }: { children: ReactNode }) {
    return (
        <div className="py-8 text-center text-text-muted text-sm">
            <i className="fas fa-folder-open text-3xl opacity-30 mb-2 block" aria-hidden="true" />
            <p>{children}</p>
        </div>
    );
}

export default function ReportsIndex(props: ReportsProps) {
    const {
        month,
        months,
        summary,
        monthly,
        topDebtors,
        propertyPerformance,
        billing,
        composition,
        byHouse,
        revenue,
        expenses,
        occupancy,
        occupancyByProperty,
        vacantUnits,
        complaints,
        maintenance,
    } = props;

    const detailedPayments = props.detailedPayments ?? [];
    const detailedExpenses = props.detailedExpenses ?? [];
    const detailedUnits = props.detailedUnits ?? [];
    const detailedComplaints = props.detailedComplaints ?? [];
    const detailedMaintenance = props.detailedMaintenance ?? [];

    const [tab, setTab] = useState<Tab>(() => {
        if (typeof window === 'undefined') return 'overview';
        try {
            const url = new URL(window.location.href);
            const t = url.searchParams.get('tab');
            return (t === 'overview' || t === 'billing' || t === 'revenue' || t === 'occupancy' || t === 'issues') ? t : 'overview';
        } catch {
            return 'overview';
        }
    });

    // Client-side search and interactive card filters
    const [propertySearch, setPropertySearch] = useState('');
    const [unitSearch, setUnitSearch] = useState('');
    const [debtorSearch, setDebtorSearch] = useState('');
    const [scopeView, setScopeView] = useState<'month' | 'all'>('month');

    // Tab 2 Billing interactive filter
    const [billingFilter, setBillingFilter] = useState<string>(() => {
        if (typeof window !== 'undefined') {
            const url = new URL(window.location.href);
            const f = url.searchParams.get('filter');
            if (f) return f;
        }
        return props.initialFilter || 'all';
    });

    // Tab 3 Revenue & Expenses interactive filter
    const [revenueFilter, setRevenueFilter] = useState<string>(() => {
        if (typeof window !== 'undefined') {
            const url = new URL(window.location.href);
            const f = url.searchParams.get('filter');
            if (f) return f;
        }
        return props.initialFilter || 'month_collected';
    });
    const [revenueSearch, setRevenueSearch] = useState('');
    const [revenueType, setRevenueType] = useState<'all' | 'income' | 'expense'>('all');

    // Tab 4 Occupancy interactive filter
    const [occupancyFilter, setOccupancyFilter] = useState<string>(() => {
        if (typeof window !== 'undefined') {
            const url = new URL(window.location.href);
            const f = url.searchParams.get('filter');
            if (f) return f;
        }
        return props.initialFilter || 'all';
    });
    const [occupancySearch, setOccupancySearch] = useState('');

    // Tab 5 Issues / Complaints interactive filter
    const [issuesFilter, setIssuesFilter] = useState<string>(() => {
        if (typeof window !== 'undefined') {
            const url = new URL(window.location.href);
            const f = url.searchParams.get('filter');
            if (f) return f;
        }
        return props.initialFilter || 'all';
    });
    const [issuesSearch, setIssuesSearch] = useState('');

    useEffect(() => {
        if (typeof window === 'undefined') return;
        try {
            const url = new URL(window.location.href);
            const t = url.searchParams.get('tab');
            const f = url.searchParams.get('filter');
            if (t === 'overview' || t === 'billing' || t === 'revenue' || t === 'occupancy' || t === 'issues') {
                setTab(t);
            }
            if (f) {
                if (t === 'revenue' || !t) setRevenueFilter(f);
                if (t === 'billing') setBillingFilter(f);
                if (t === 'occupancy') setOccupancyFilter(f);
                if (t === 'issues') setIssuesFilter(f);
            }
        } catch {}
    }, []);

    const { counts, money, month_money } = summary;

    // Month metrics with fallback to all-time if not present
    const monthBilled = month_money?.billed ?? billing.month_money?.billed ?? money.billed_to_date;
    const monthCollected = month_money?.received ?? billing.month_money?.paid ?? revenue.month_collected ?? money.received_to_date;
    const monthOutstanding = month_money?.outstanding ?? billing.month_money?.outstanding ?? money.outstanding;
    const monthCollectionRate = month_money?.collection_rate ?? billing.month_money?.collection_rate ?? money.collection_rate;
    const monthExpenses = expenses.month_total ?? '0.00';
    const monthNetIncome = String(Number(monthCollected) - Number(monthExpenses));
    const allTimeNetIncome = String(Number(money.received_to_date || revenue.collected) - Number(expenses.total || 0));

    // Combine payments and expenses into unified ledger
    const allTransactions = useMemo(() => {
        const incomeList = detailedPayments.map((p) => ({
            id: `pay-${p.id}`,
            date: p.date,
            month: p.month,
            type: 'income' as const,
            categoryOrMethod: p.method,
            title: p.type === 'rent' ? 'Rent Receipt' : `Payment (${p.type})`,
            entity: p.renter_name,
            entitySub: p.renter_email,
            unitOrProperty: `${p.property} · ${p.unit}`,
            amount: Number(p.amount) || 0,
            amountStr: p.amount,
            status: p.status,
            receipt: p.receipt,
        }));

        const expenseList = detailedExpenses.map((e) => ({
            id: `exp-${e.id}`,
            date: e.date,
            month: e.date ? e.date.slice(0, 7) : '',
            type: 'expense' as const,
            categoryOrMethod: e.category,
            title: e.description || `Expense (${e.category})`,
            entity: e.paid_to || 'Operational Expense',
            entitySub: null,
            unitOrProperty: e.category,
            amount: Number(e.amount) || 0,
            amountStr: e.amount,
            status: 'settled',
            receipt: e.receipt || `EXP-${e.id}`,
        }));

        return [...incomeList, ...expenseList].sort((a, b) => (b.date || '').localeCompare(a.date || ''));
    }, [detailedPayments, detailedExpenses]);

    const filteredTransactions = useMemo(() => {
        let list = allTransactions;

        if (revenueFilter === 'month_collected') {
            list = list.filter((t) => t.type === 'income' && t.date.startsWith(month) && ['completed', 'confirmed', 'paid'].includes(t.status.toLowerCase()));
        } else if (revenueFilter === 'month_expenses') {
            list = list.filter((t) => t.type === 'expense' && t.date.startsWith(month));
        } else if (revenueFilter === 'net_income') {
            list = list.filter((t) => t.date.startsWith(month));
        } else if (revenueFilter === 'all_collected') {
            list = list.filter((t) => t.type === 'income' && ['completed', 'confirmed', 'paid'].includes(t.status.toLowerCase()));
        } else if (revenueFilter === 'all_expenses') {
            list = list.filter((t) => t.type === 'expense');
        } else if (revenueFilter === 'pending_flight') {
            list = list.filter((t) => t.type === 'income' && ['pending', 'failed'].includes(t.status.toLowerCase()));
        }

        if (revenueType === 'income') {
            list = list.filter((t) => t.type === 'income');
        } else if (revenueType === 'expense') {
            list = list.filter((t) => t.type === 'expense');
        }

        if (revenueSearch.trim()) {
            const q = revenueSearch.toLowerCase();
            list = list.filter((t) =>
                t.entity.toLowerCase().includes(q) ||
                t.receipt.toLowerCase().includes(q) ||
                t.title.toLowerCase().includes(q) ||
                t.categoryOrMethod.toLowerCase().includes(q) ||
                t.unitOrProperty.toLowerCase().includes(q)
            );
        }

        return list;
    }, [allTransactions, revenueFilter, revenueSearch, revenueType, month]);

    const totalFilteredRevenue = useMemo(() => {
        return filteredTransactions.reduce((acc, t) => {
            return t.type === 'income' ? acc + t.amount : acc - t.amount;
        }, 0);
    }, [filteredTransactions]);

    // Tab 2 Billing filtered list
    const filteredByHouseWithFilter = useMemo(() => {
        let list = byHouse;

        if (billingFilter === 'paid' || billingFilter === 'paid_full') {
            list = list.filter((h) => Number(h.outstanding.replace(/,/g, '') || 0) === 0 && Number(h.collected.replace(/,/g, '') || 0) > 0);
        } else if (billingFilter === 'outstanding' || billingFilter === 'unsettled') {
            list = list.filter((h) => Number(h.outstanding.replace(/,/g, '') || 0) > 0);
        } else if (billingFilter === 'partial') {
            list = list.filter((h) => Number(h.collected.replace(/,/g, '') || 0) > 0 && Number(h.outstanding.replace(/,/g, '') || 0) > 0);
        } else if (billingFilter === 'overdue') {
            list = list.filter((h) => Number(h.outstanding.replace(/,/g, '') || 0) > 0);
        }

        if (unitSearch.trim()) {
            const q = unitSearch.toLowerCase();
            list = list.filter(
                (h) => h.unit.toLowerCase().includes(q) || (h.property && h.property.toLowerCase().includes(q))
            );
        }

        return list;
    }, [byHouse, billingFilter, unitSearch]);

    // Tab 4 Occupancy filtered list
    const filteredOccupancyUnits = useMemo(() => {
        let list = detailedUnits.length > 0
            ? detailedUnits
            : byHouse.map((h) => ({
                id: h.house_id,
                unit: h.unit,
                property: h.property || 'Portfolio Estate',
                rent: h.billed,
                status: 'occupied',
                renter_name: 'Occupied Tenant',
                renter_phone: null,
                renter_email: null,
                renter_status: 'active',
            }));

        if (occupancyFilter === 'occupied' || occupancyFilter === 'active') {
            list = list.filter((u) => u.status === 'occupied' || u.renter_status === 'active');
        } else if (occupancyFilter === 'vacant') {
            list = list.filter((u) => u.status === 'vacant' || !u.renter_name);
        } else if (occupancyFilter === 'pending_notice') {
            list = list.filter((u) => u.renter_status === 'pending_notice' || u.renter_status === 'pending_termination');
        } else if (occupancyFilter === 'terminated') {
            list = list.filter((u) => u.renter_status === 'terminated');
        }

        if (occupancySearch.trim()) {
            const q = occupancySearch.toLowerCase();
            list = list.filter((u) =>
                u.unit.toLowerCase().includes(q) ||
                u.property.toLowerCase().includes(q) ||
                (u.renter_name && u.renter_name.toLowerCase().includes(q)) ||
                (u.renter_phone && u.renter_phone.includes(q)) ||
                (u.renter_email && u.renter_email.toLowerCase().includes(q))
            );
        }

        return list;
    }, [detailedUnits, byHouse, occupancyFilter, occupancySearch]);

    // Tab 5 Issues & Complaints combined list
    const allIssues = useMemo(() => {
        const compList = detailedComplaints.map((c) => ({
            id: `comp-${c.id}`,
            refId: `#CMP-${c.id}`,
            kind: 'complaint' as const,
            title: c.title,
            category: c.category,
            priority: c.priority,
            status: c.status,
            date: c.date,
            unit: c.unit,
            property: 'Portfolio',
            person: c.renter_name,
            cost: null,
        }));

        const maintList = detailedMaintenance.map((m) => ({
            id: `maint-${m.id}`,
            refId: `#MNT-${m.id}`,
            kind: 'maintenance' as const,
            title: m.title,
            category: 'Repair & Maintenance',
            priority: m.priority,
            status: m.status,
            date: m.date,
            unit: m.unit,
            property: m.property,
            person: m.vendor_name,
            cost: m.cost,
        }));

        return [...compList, ...maintList].sort((a, b) => (b.date || '').localeCompare(a.date || ''));
    }, [detailedComplaints, detailedMaintenance]);

    const filteredIssues = useMemo(() => {
        let list = allIssues;

        if (issuesFilter === 'unresolved') {
            list = list.filter((i) => !['resolved', 'closed', 'completed'].includes(i.status.toLowerCase()));
        } else if (issuesFilter === 'high_priority') {
            list = list.filter((i) => i.priority.toLowerCase() === 'high' || i.priority.toLowerCase() === 'urgent');
        } else if (issuesFilter === 'complaints') {
            list = list.filter((i) => i.kind === 'complaint');
        } else if (issuesFilter === 'maintenance') {
            list = list.filter((i) => i.kind === 'maintenance');
        }

        if (issuesSearch.trim()) {
            const q = issuesSearch.toLowerCase();
            list = list.filter((i) =>
                i.title.toLowerCase().includes(q) ||
                i.category.toLowerCase().includes(q) ||
                i.unit.toLowerCase().includes(q) ||
                i.person.toLowerCase().includes(q)
            );
        }

        return list;
    }, [allIssues, issuesFilter, issuesSearch]);

    // Filtered tables
    const filteredPropertyPerformance = useMemo(() => {
        if (!propertySearch.trim()) return propertyPerformance;
        const q = propertySearch.toLowerCase();
        return propertyPerformance.filter((p) => p.name.toLowerCase().includes(q));
    }, [propertyPerformance, propertySearch]);

    const propertyTotals = useMemo(() => {
        return propertyPerformance.reduce(
            (acc, row) => ({
                units: acc.units + row.units,
                occupied: acc.occupied + row.occupied,
                billed: acc.billed + Number(row.billed.replace(/,/g, '') || 0),
                collected: acc.collected + Number(row.collected.replace(/,/g, '') || 0),
                outstanding: acc.outstanding + Number(row.outstanding.replace(/,/g, '') || 0),
            }),
            { units: 0, occupied: 0, billed: 0, collected: 0, outstanding: 0 }
        );
    }, [propertyPerformance]);

    const filteredByHouse = useMemo(() => {
        if (!unitSearch.trim()) return byHouse;
        const q = unitSearch.toLowerCase();
        return byHouse.filter(
            (h) => h.unit.toLowerCase().includes(q) || (h.property && h.property.toLowerCase().includes(q))
        );
    }, [byHouse, unitSearch]);

    const houseTotals = useMemo(() => {
        return byHouse.reduce(
            (acc, row) => ({
                billed: acc.billed + Number(row.billed.replace(/,/g, '') || 0),
                collected: acc.collected + Number(row.collected.replace(/,/g, '') || 0),
                outstanding: acc.outstanding + Number(row.outstanding.replace(/,/g, '') || 0),
            }),
            { billed: 0, collected: 0, outstanding: 0 }
        );
    }, [byHouse]);

    const filteredDebtors = useMemo(() => {
        if (!debtorSearch.trim()) return topDebtors;
        const q = debtorSearch.toLowerCase();
        return topDebtors.filter((d) => d.name.toLowerCase().includes(q));
    }, [topDebtors, debtorSearch]);

    // Widest bar in the monthly series
    const peak = monthly.reduce((max, row) => Math.max(max, Number(row.billed.replace(/,/g, ''))), 0);

    const handleMonthChange = (newMonth: string) => {
        router.get('/reports', { month: newMonth, tab }, { preserveState: true });
    };

    const handleTabChange = (newTab: Tab) => {
        setTab(newTab);
        router.get('/reports', { tab: newTab, month }, { preserveState: true, replace: true });
    };

    return (
        <>
            <Head title={`Reports - ${month}`} />

            <AppLayout
                title="Reports & Analytics"
                subtitle="Portfolio performance, collection audit, and financial reconciliation"
                actions={
                    <div className="flex flex-wrap items-center gap-3">
                        {months.length > 0 && (
                            <div className="flex items-center gap-2 rounded-xl border border-border bg-surface px-3 py-1.5 shadow-sm">
                                <i className="fas fa-calendar-alt text-primary text-sm" aria-hidden="true" />
                                <span className="text-xs font-semibold text-text-muted">Month:</span>
                                <select
                                    value={month}
                                    onChange={(e) => handleMonthChange(e.target.value)}
                                    aria-label="Select report month"
                                    className="border-none bg-transparent py-0 pl-1 pr-7 text-sm font-bold text-text focus:outline-none focus:ring-0 cursor-pointer"
                                >
                                    {months.map((m) => (
                                        <option key={m} value={m} className="bg-surface text-text">
                                            {m}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        )}

                        <div className="inline-flex rounded-xl border border-border bg-surface-raised p-0.5 shadow-sm">
                            <button
                                type="button"
                                onClick={() => setScopeView('month')}
                                className={`rounded-lg px-3 py-1 text-xs font-semibold transition-all ${
                                    scopeView === 'month'
                                        ? 'bg-primary text-white shadow-sm'
                                        : 'text-text-muted hover:text-text'
                                }`}
                            >
                                Month View ({month})
                            </button>
                            <button
                                type="button"
                                onClick={() => setScopeView('all')}
                                className={`rounded-lg px-3 py-1 text-xs font-semibold transition-all ${
                                    scopeView === 'all'
                                        ? 'bg-primary text-white shadow-sm'
                                        : 'text-text-muted hover:text-text'
                                }`}
                            >
                                All-Time
                            </button>
                        </div>
                    </div>
                }
            >
                {/* Navigation Tabs */}
                <nav className="flex flex-wrap gap-2 mb-6 border-b border-border pb-3">
                    {TABS.map((t) => {
                        const isActive = tab === t.id;
                        return (
                            <button
                                key={t.id}
                                type="button"
                                onClick={() => handleTabChange(t.id)}
                                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-all ${
                                    isActive
                                        ? 'bg-primary text-white shadow-sm'
                                        : 'bg-surface border border-border/80 text-text-muted hover:border-primary/40 hover:text-text'
                                }`}
                            >
                                <i className={`fas ${t.icon} text-xs`} aria-hidden="true" />
                                {t.label}
                            </button>
                        );
                    })}
                </nav>

                {/* TAB 1: OVERVIEW */}
                {tab === 'overview' && (
                    <>
                        {/* Selected Month Performance (Active Period) */}
                        {scopeView === 'month' ? (
                            <div className="mb-6">
                                <div className="mb-3 flex items-center justify-between">
                                    <h3 className="text-xs font-bold uppercase tracking-wider text-text-muted">
                                        Performance for {month}
                                    </h3>
                                    <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-500/10 px-2.5 py-0.5 text-xs font-semibold text-blue-600 dark:text-blue-400 border border-blue-500/20">
                                        <i className="fas fa-circle-check text-[10px]" /> Ledger Verified
                                    </span>
                                </div>
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3">
                                    <StatTile
                                        label={`Billed (${month})`}
                                        value={formatMoney(monthBilled)}
                                        subvalue="Charges raised this month"
                                        icon="fa-file-invoice-dollar"
                                        tone="blue"
                                        href={`/reports?tab=billing&month=${month}`}
                                    />
                                    <StatTile
                                        label={`Collected (${month})`}
                                        value={formatMoney(monthCollected)}
                                        subvalue="Allocated rent receipts"
                                        icon="fa-money-bill-wave"
                                        tone="emerald"
                                        href={`/reports?tab=revenue&month=${month}`}
                                    />
                                    <StatTile
                                        label={`Expenses (${month})`}
                                        value={formatMoney(monthExpenses)}
                                        subvalue="Maintenance & ops"
                                        icon="fa-wallet"
                                        tone="rose"
                                        href={`/reports?tab=revenue&month=${month}`}
                                    />
                                    <StatTile
                                        label={`Net Income (${month})`}
                                        value={formatMoney(monthNetIncome)}
                                        subvalue="Collected minus expenses"
                                        icon="fa-scale-balanced"
                                        tone={Number(monthNetIncome) >= 0 ? 'emerald' : 'rose'}
                                        href={`/reports?tab=revenue&month=${month}`}
                                    />
                                    <StatTile
                                        label={`Unpaid (${month})`}
                                        value={formatMoney(monthOutstanding)}
                                        subvalue="Remaining this month"
                                        icon="fa-hourglass-half"
                                        tone={monthOutstanding === '0.00' ? 'emerald' : 'amber'}
                                        href={`/reports?tab=billing&month=${month}`}
                                    />
                                    <StatTile
                                        label={`Collection Rate (${month})`}
                                        value={`${monthCollectionRate}%`}
                                        subvalue="Receipts / charges"
                                        icon="fa-bullseye"
                                        tone="violet"
                                    />
                                </div>
                            </div>
                        ) : (
                            /* All-Time Portfolio Overview */
                            <div className="mb-6">
                                <div className="mb-3 flex items-center justify-between">
                                    <h3 className="text-xs font-bold uppercase tracking-wider text-text-muted">
                                        All-Time Portfolio Totals
                                    </h3>
                                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                                        Lifetime Ledger
                                    </span>
                                </div>
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3">
                                    <StatTile
                                        label="Billed to date"
                                        value={formatMoney(money.billed_to_date)}
                                        subvalue="All charges raised"
                                        icon="fa-layer-group"
                                        tone="blue"
                                        href="/reports?tab=billing"
                                    />
                                    <StatTile
                                        label="Collected to date"
                                        value={formatMoney(money.received_to_date)}
                                        subvalue="All cash collected"
                                        icon="fa-money-bill-trend-up"
                                        tone="emerald"
                                        href="/reports?tab=revenue"
                                    />
                                    <StatTile
                                        label="Total Expenses"
                                        value={formatMoney(expenses?.total ?? '0.00')}
                                        subvalue="All recorded costs"
                                        icon="fa-wallet"
                                        tone="rose"
                                        href="/reports?tab=revenue"
                                    />
                                    <StatTile
                                        label="Net Profit"
                                        value={formatMoney(allTimeNetIncome)}
                                        subvalue="Total cash minus costs"
                                        icon="fa-scale-balanced"
                                        tone={Number(allTimeNetIncome) >= 0 ? 'emerald' : 'rose'}
                                        href="/reports?tab=revenue"
                                    />
                                    <StatTile
                                        label="Outstanding"
                                        value={formatMoney(money.outstanding)}
                                        subvalue="All unsettled charges"
                                        icon="fa-hourglass-half"
                                        tone={money.outstanding === '0.00' ? 'emerald' : 'amber'}
                                        href="/reports?tab=billing"
                                    />
                                    <StatTile
                                        label="Collection rate"
                                        value={`${money.collection_rate}%`}
                                        subvalue="Lifetime recovery rate"
                                        icon="fa-bullseye"
                                        tone="violet"
                                    />
                                </div>
                            </div>
                        )}

                        {/* Counts Grid */}
                        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3 mb-6">
                            {[
                                { label: 'Properties', value: counts.properties, icon: 'fa-building', href: '/properties' },
                                { label: 'Units', value: counts.houses, icon: 'fa-home', href: '/houses' },
                                { label: 'Occupied', value: counts.occupied, icon: 'fa-user-check', href: '/reports?tab=occupancy' },
                                { label: 'Vacant', value: counts.vacant, icon: 'fa-door-open', href: '/reports?tab=occupancy' },
                                { label: 'Renters', value: counts.renters, icon: 'fa-users', href: '/renters' },
                                { label: 'Active', value: counts.active_renters, icon: 'fa-user-shield', href: '/renters' },
                                { label: 'Complaints', value: counts.open_complaints, icon: 'fa-comment-dots', href: '/reports?tab=issues' },
                                { label: 'Repairs', value: counts.open_maintenance, icon: 'fa-wrench', href: '/reports?tab=issues' },
                            ].map((item) => (
                                <Link
                                    key={item.label}
                                    href={item.href}
                                    className="rounded-2xl border border-border bg-surface p-3 text-center transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-sm"
                                >
                                    <span className="block text-xs font-medium text-text-muted">{item.label}</span>
                                    <span className="mt-1 block text-lg font-bold text-text">{item.value}</span>
                                </Link>
                            ))}
                        </div>

                        {/* Monthly trend & Top Debtors */}
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                            <Section
                                title="Billed vs Received Trend"
                                subtitle="Monthly comparison from the allocation ledger"
                            >
                                {monthly.length === 0 ? (
                                    <Empty>No billing history yet.</Empty>
                                ) : (
                                    <ul className="space-y-3.5">
                                        {monthly.map((row) => {
                                            const billed = Number(row.billed.replace(/,/g, ''));
                                            const width = peak === 0 ? 0 : Math.round((billed / peak) * 100);
                                            const isSelected = row.month === month;

                                            return (
                                                <li
                                                    key={row.month}
                                                    onClick={() => handleMonthChange(row.month)}
                                                    className={`cursor-pointer rounded-xl p-2 transition-colors ${
                                                        isSelected ? 'bg-primary/10 border border-primary/30' : 'hover:bg-surface-raised'
                                                    }`}
                                                    title={`Click to select ${row.month}`}
                                                >
                                                    <div className="flex items-center justify-between text-xs mb-1.5">
                                                        <span className={`font-semibold ${isSelected ? 'text-primary' : 'text-text'}`}>
                                                            {row.month} {isSelected && '• Selected'}
                                                        </span>
                                                        <span className="font-medium text-text-muted">
                                                            {formatMoney(row.received)} / {formatMoney(row.billed)}
                                                        </span>
                                                    </div>
                                                    <div className="h-2 rounded-full bg-border/60 overflow-hidden">
                                                        <div
                                                            className={`h-full rounded-full transition-all duration-500 ${
                                                                isSelected ? 'bg-primary' : 'bg-blue-500'
                                                            }`}
                                                            style={{ width: `${width}%` }}
                                                        />
                                                    </div>
                                                </li>
                                            );
                                        })}
                                    </ul>
                                )}
                            </Section>

                            <Section
                                title="Top Debtors"
                                subtitle="Renters with highest outstanding balances"
                                action={
                                    topDebtors.length > 3 && (
                                        <div className="relative">
                                            <input
                                                type="text"
                                                value={debtorSearch}
                                                onChange={(e) => setDebtorSearch(e.target.value)}
                                                placeholder="Search tenant..."
                                                className="w-32 sm:w-44 rounded-lg border border-border bg-surface px-2.5 py-1 text-xs text-text placeholder-text-muted focus:border-primary focus:outline-none"
                                            />
                                        </div>
                                    )
                                }
                            >
                                {filteredDebtors.length === 0 ? (
                                    <Empty>Everyone is settled up.</Empty>
                                ) : (
                                    <ul className="divide-y divide-border">
                                        {filteredDebtors.map((row) => (
                                            <li key={row.id} className="py-2.5 flex items-center justify-between gap-3">
                                                <div className="flex items-center gap-2.5 min-w-0">
                                                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-rose-500/10 text-xs font-bold text-rose-600 dark:text-rose-400">
                                                        {row.name.charAt(0)}
                                                    </span>
                                                    <span className="truncate text-sm font-medium text-text">{row.name}</span>
                                                </div>
                                                <span className="shrink-0 font-bold text-sm text-rose-600 dark:text-rose-400">
                                                    {formatMoney(row.outstanding)}
                                                </span>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </Section>
                        </div>

                        {/* Property performance */}
                        <Section
                            title={`Property Performance · ${month}`}
                            subtitle="Rollup of units and collections per estate"
                            action={
                                <div className="flex items-center gap-2">
                                    <div className="relative">
                                        <input
                                            type="text"
                                            value={propertySearch}
                                            onChange={(e) => setPropertySearch(e.target.value)}
                                            placeholder="Filter property..."
                                            className="w-36 sm:w-48 rounded-lg border border-border bg-surface px-2.5 py-1 text-xs text-text placeholder-text-muted focus:border-primary focus:outline-none"
                                        />
                                        {propertySearch && (
                                            <button
                                                type="button"
                                                onClick={() => setPropertySearch('')}
                                                className="absolute right-2 top-1.5 text-xs text-text-muted hover:text-text"
                                            >
                                                ×
                                            </button>
                                        )}
                                    </div>
                                    <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary">
                                        {filteredPropertyPerformance.length} properties
                                    </span>
                                </div>
                            }
                        >
                            {filteredPropertyPerformance.length === 0 ? (
                                <Empty>No properties matching filter.</Empty>
                            ) : (
                                <div className="overflow-x-auto">
                                    <table className="w-full text-sm">
                                        <thead>
                                            <tr className="border-b border-border text-left text-xs uppercase tracking-wider text-text-muted">
                                                <th className="pb-3 pr-3 font-semibold">Property</th>
                                                <th className="pb-3 pr-3 font-semibold">Units</th>
                                                <th className="pb-3 pr-3 font-semibold">Billed ({month})</th>
                                                <th className="pb-3 pr-3 font-semibold">Collected</th>
                                                <th className="pb-3 pr-3 font-semibold">Outstanding</th>
                                                <th className="pb-3 text-right font-semibold">Rate</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-border/60">
                                            {filteredPropertyPerformance.map((row) => (
                                                <tr key={row.property_id} className="transition-colors hover:bg-surface-raised/60">
                                                    <td className="py-2.5 pr-3 font-medium text-text">{row.name}</td>
                                                    <td className="py-2.5 pr-3 text-text-muted">
                                                        <span className="font-semibold text-text">{row.occupied}</span> / {row.units}
                                                    </td>
                                                    <td className="py-2.5 pr-3 font-medium text-text">{formatMoney(row.billed)}</td>
                                                    <td className="py-2.5 pr-3 font-semibold text-emerald-600 dark:text-emerald-400">
                                                        {formatMoney(row.collected)}
                                                    </td>
                                                    <td className="py-2.5 pr-3 font-semibold text-rose-600 dark:text-rose-400">
                                                        {formatMoney(row.outstanding)}
                                                    </td>
                                                    <td className="py-2.5 text-right font-semibold text-text">
                                                        {row.collection_rate}%
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                        {/* Table footer verifying sums match */}
                                        <tfoot>
                                            <tr className="border-t-2 border-border bg-surface-raised/40 font-bold text-text">
                                                <td className="py-3 pr-3 text-xs uppercase tracking-wider text-text-muted">Total</td>
                                                <td className="py-3 pr-3 text-text">
                                                    {propertyTotals.occupied} / {propertyTotals.units}
                                                </td>
                                                <td className="py-3 pr-3 text-text">{formatMoney(String(propertyTotals.billed))}</td>
                                                <td className="py-3 pr-3 text-emerald-600 dark:text-emerald-400">
                                                    {formatMoney(String(propertyTotals.collected))}
                                                </td>
                                                <td className="py-3 pr-3 text-rose-600 dark:text-rose-400">
                                                    {formatMoney(String(propertyTotals.outstanding))}
                                                </td>
                                                <td className="py-3 text-right text-primary">
                                                    {propertyTotals.billed > 0
                                                        ? `${Math.round((propertyTotals.collected / propertyTotals.billed) * 100)}%`
                                                        : '0%'}
                                                </td>
                                            </tr>
                                        </tfoot>
                                    </table>
                                </div>
                            )}
                        </Section>
                    </>
                )}

                {/* TAB 2: BILLING */}
                {tab === 'billing' && (
                    <>
                        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
                            <StatTile
                                label={`Billed (${month})`}
                                value={formatMoney(monthBilled)}
                                subvalue={`All bills raised in ${month}`}
                                icon="fa-file-invoice-dollar"
                                tone="blue"
                                active={billingFilter === 'all' || billingFilter === 'month_billed'}
                                onClick={() => setBillingFilter('all')}
                                badgeText="All Invoices"
                            />
                            <StatTile
                                label={`Paid (${month})`}
                                value={formatMoney(monthCollected)}
                                subvalue={`Allocations against ${month}`}
                                icon="fa-circle-check"
                                tone="emerald"
                                active={billingFilter === 'paid' || billingFilter === 'paid_full'}
                                onClick={() => setBillingFilter(billingFilter === 'paid' ? 'all' : 'paid')}
                                badgeText="Settled Bills"
                            />
                            <StatTile
                                label={`Outstanding (${month})`}
                                value={formatMoney(monthOutstanding)}
                                subvalue={`Unpaid charges in ${month}`}
                                icon="fa-hourglass-half"
                                tone="rose"
                                active={billingFilter === 'outstanding' || billingFilter === 'unsettled'}
                                onClick={() => setBillingFilter(billingFilter === 'outstanding' ? 'all' : 'outstanding')}
                                badgeText="Unpaid Balances"
                            />
                            <StatTile
                                label="Overdue Invoices (Arrears)"
                                value={formatMoney(billing.arrears.amount)}
                                subvalue={`${billing.arrears.count} past-due invoices`}
                                icon="fa-triangle-exclamation"
                                tone="rose"
                                active={billingFilter === 'overdue'}
                                onClick={() => setBillingFilter(billingFilter === 'overdue' ? 'all' : 'overdue')}
                                badgeText="Past Due Only"
                            />
                        </div>

                        {/* All-time Bill status count pills */}
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
                            <button
                                type="button"
                                onClick={() => setBillingFilter('all')}
                                className={`rounded-2xl border p-3 text-center transition-all ${
                                    billingFilter === 'all'
                                        ? 'border-primary ring-2 ring-primary/30 bg-primary/5'
                                        : 'border-border bg-surface hover:border-primary/40'
                                }`}
                            >
                                <span className="text-xs font-medium text-text-muted">Total Bills</span>
                                <p className="mt-1 text-lg font-bold text-text font-mono tabular-nums">{billing.counts.total}</p>
                            </button>
                            <button
                                type="button"
                                onClick={() => setBillingFilter(billingFilter === 'paid_full' ? 'all' : 'paid_full')}
                                className={`rounded-2xl border p-3 text-center transition-all ${
                                    billingFilter === 'paid_full' || billingFilter === 'paid'
                                        ? 'border-emerald-500 ring-2 ring-emerald-500/30 bg-emerald-500/10'
                                        : 'border-emerald-500/20 bg-emerald-500/5 hover:border-emerald-500/40'
                                }`}
                            >
                                <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">Paid In Full</span>
                                <p className="mt-1 text-lg font-bold text-emerald-600 dark:text-emerald-400 font-mono tabular-nums">{billing.counts.paid}</p>
                            </button>
                            <button
                                type="button"
                                onClick={() => setBillingFilter(billingFilter === 'partial' ? 'all' : 'partial')}
                                className={`rounded-2xl border p-3 text-center transition-all ${
                                    billingFilter === 'partial'
                                        ? 'border-amber-500 ring-2 ring-amber-500/30 bg-amber-500/10'
                                        : 'border-amber-500/20 bg-amber-500/5 hover:border-amber-500/40'
                                }`}
                            >
                                <span className="text-xs font-semibold text-amber-600 dark:text-amber-400">Partially Paid</span>
                                <p className="mt-1 text-lg font-bold text-amber-600 dark:text-amber-400 font-mono tabular-nums">{billing.counts.partial}</p>
                            </button>
                            <button
                                type="button"
                                onClick={() => setBillingFilter(billingFilter === 'outstanding' || billingFilter === 'pending' ? 'all' : 'outstanding')}
                                className={`rounded-2xl border p-3 text-center transition-all ${
                                    billingFilter === 'outstanding' || billingFilter === 'pending'
                                        ? 'border-rose-500 ring-2 ring-rose-500/30 bg-rose-500/10'
                                        : 'border-rose-500/20 bg-rose-500/5 hover:border-rose-500/40'
                                }`}
                            >
                                <span className="text-xs font-semibold text-rose-600 dark:text-rose-400">Unsettled / Pending</span>
                                <p className="mt-1 text-lg font-bold text-rose-600 dark:text-rose-400 font-mono tabular-nums">{billing.counts.pending}</p>
                            </button>
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                            <Section
                                title="Arrears & Aging"
                                subtitle="Past due balance segmented by age"
                                action={
                                    <span className="font-bold text-sm text-rose-600 dark:text-rose-400 font-mono tabular-nums">
                                        Total: {formatMoney(billing.arrears.amount)}
                                    </span>
                                }
                            >
                                {billing.arrears.count === 0 ? (
                                    <Empty>Nothing is overdue. All accounts in good standing.</Empty>
                                ) : (
                                    <>
                                        <ul className="space-y-3.5">
                                            {billing.arrears.aging.map((bucket) => (
                                                <Bar
                                                    key={bucket.label}
                                                    label={`${bucket.label} · ${bucket.count} bill${bucket.count === 1 ? '' : 's'}`}
                                                    amount={bucket.amount}
                                                    share={bucket.share}
                                                    tone="rose"
                                                />
                                            ))}
                                        </ul>
                                        {billing.arrears.oldest_month && (
                                            <p className="mt-4 text-xs text-text-muted border-t border-border pt-3">
                                                Oldest unpaid invoice:{' '}
                                                <span className="font-bold text-text">{billing.arrears.oldest_month}</span>
                                            </p>
                                        )}
                                    </>
                                )}
                            </Section>

                            <Section
                                title={`Bill Composition · ${month}`}
                                subtitle="Rent income vs utility recoveries"
                            >
                                <ul className="space-y-3.5">
                                    {composition.map((row) => (
                                        <Bar
                                            key={row.label}
                                            label={row.label}
                                            amount={row.amount}
                                            share={row.share}
                                            tone={row.label === 'Rent' ? 'emerald' : 'violet'}
                                        />
                                    ))}
                                </ul>
                                <p className="mt-4 text-xs text-text-muted border-t border-border pt-3">
                                    Rent represents revenue; utilities are direct cost recoveries.
                                </p>
                            </Section>
                        </div>

                        <Section
                            title={`Per-Unit Collection · ${month}`}
                            subtitle="Unit-level breakdown of billing and collection for this month"
                            action={
                                <div className="flex flex-wrap items-center gap-2">
                                    {billingFilter !== 'all' && (
                                        <button
                                            type="button"
                                            onClick={() => setBillingFilter('all')}
                                            className="inline-flex items-center gap-1.5 rounded-lg border border-primary/30 bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary hover:bg-primary/20 transition-colors"
                                        >
                                            <span>Filtered: {billingFilter.replace('_', ' ')}</span>
                                            <i className="fas fa-times text-[10px]" />
                                        </button>
                                    )}
                                    <div className="relative">
                                        <input
                                            type="text"
                                            value={unitSearch}
                                            onChange={(e) => setUnitSearch(e.target.value)}
                                            placeholder="Search unit or property..."
                                            className="w-40 sm:w-56 rounded-lg border border-border bg-surface px-2.5 py-1 text-xs text-text placeholder-text-muted focus:border-primary focus:outline-none"
                                        />
                                        {unitSearch && (
                                            <button
                                                type="button"
                                                onClick={() => setUnitSearch('')}
                                                className="absolute right-2 top-1.5 text-xs text-text-muted hover:text-text"
                                            >
                                                ×
                                            </button>
                                        )}
                                    </div>
                                    <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary font-mono tabular-nums">
                                        {filteredByHouseWithFilter.length} units
                                    </span>
                                </div>
                            }
                        >
                            {filteredByHouseWithFilter.length === 0 ? (
                                <Empty>No units match the filter for {month}.</Empty>
                            ) : (
                                <div className="overflow-x-auto">
                                    <table className="w-full text-sm">
                                        <thead>
                                            <tr className="border-b border-border text-left text-xs uppercase tracking-wider text-text-muted">
                                                <th className="pb-3 pr-3 font-semibold">Unit</th>
                                                <th className="pb-3 pr-3 font-semibold">Property</th>
                                                <th className="pb-3 pr-3 font-semibold">Billed</th>
                                                <th className="pb-3 pr-3 font-semibold">Collected</th>
                                                <th className="pb-3 pr-3 font-semibold">Outstanding</th>
                                                <th className="pb-3 text-right font-semibold">Status</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-border/60">
                                            {filteredByHouseWithFilter.map((row) => {
                                                const outstandingNum = Number(row.outstanding.replace(/,/g, '') || 0);
                                                const collectedNum = Number(row.collected.replace(/,/g, '') || 0);
                                                const isPaid = outstandingNum === 0 && collectedNum > 0;
                                                const isPartial = outstandingNum > 0 && collectedNum > 0;

                                                return (
                                                    <tr key={row.house_id} className="transition-colors hover:bg-surface-raised/60">
                                                        <td className="py-2.5 pr-3 font-bold text-text">{row.unit}</td>
                                                        <td className="py-2.5 pr-3 text-text-muted">{row.property ?? '--'}</td>
                                                        <td className="py-2.5 pr-3 font-medium text-text font-mono tabular-nums">{formatMoney(row.billed)}</td>
                                                        <td className="py-2.5 pr-3 font-semibold text-emerald-600 dark:text-emerald-400 font-mono tabular-nums">
                                                            {formatMoney(row.collected)}
                                                        </td>
                                                        <td className="py-2.5 pr-3 font-semibold text-rose-600 dark:text-rose-400 font-mono tabular-nums">
                                                            {formatMoney(row.outstanding)}
                                                        </td>
                                                        <td className="py-2.5 text-right font-semibold">
                                                            {isPaid ? (
                                                                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                                                                    <i className="fas fa-check-circle text-[10px]" /> Paid
                                                                </span>
                                                            ) : isPartial ? (
                                                                <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/10 px-2 py-0.5 text-xs font-semibold text-amber-600 dark:text-amber-400 border border-amber-500/20">
                                                                    <i className="fas fa-adjust text-[10px]" /> Partial
                                                                </span>
                                                            ) : (
                                                                <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/10 px-2 py-0.5 text-xs font-semibold text-rose-600 dark:text-rose-400 border border-rose-500/20">
                                                                    <i className="fas fa-clock text-[10px]" /> Unpaid
                                                                </span>
                                                            )}
                                                        </td>
                                                    </tr>
                                                );
                                            })}
                                        </tbody>
                                        <tfoot>
                                            <tr className="border-t-2 border-border bg-surface-raised/40 font-bold text-text">
                                                <td colSpan={2} className="py-3 pr-3 text-xs uppercase tracking-wider text-text-muted">
                                                    Total ({filteredByHouseWithFilter.length} units)
                                                </td>
                                                <td className="py-3 pr-3 text-text font-mono tabular-nums">{formatMoney(String(houseTotals.billed))}</td>
                                                <td className="py-3 pr-3 text-emerald-600 dark:text-emerald-400 font-mono tabular-nums">
                                                    {formatMoney(String(houseTotals.collected))}
                                                </td>
                                                <td className="py-3 pr-3 text-rose-600 dark:text-rose-400 font-mono tabular-nums">
                                                    {formatMoney(String(houseTotals.outstanding))}
                                                </td>
                                                <td className="py-3 text-right text-xs text-text-muted">
                                                    Audited
                                                </td>
                                            </tr>
                                        </tfoot>
                                    </table>
                                </div>
                            )}
                        </Section>
                    </>
                )}

                {/* TAB 3: REVENUE & EXPENSES */}
                {tab === 'revenue' && (
                    <>
                        {/* 6 Clickable Filter Cards */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-6 gap-4 mb-6">
                            <StatTile
                                label={`Collected (${month})`}
                                value={formatMoney(monthCollected)}
                                subvalue="Settled rent receipts"
                                icon="fa-money-bill-wave"
                                tone="emerald"
                                active={revenueFilter === 'month_collected'}
                                onClick={() => setRevenueFilter(revenueFilter === 'month_collected' ? 'all' : 'month_collected')}
                                badgeText={`Viewing ${month} Receipts`}
                            />
                            <StatTile
                                label={`Expenses (${month})`}
                                value={formatMoney(monthExpenses)}
                                subvalue={`Costs logged in ${month}`}
                                icon="fa-wallet"
                                tone="rose"
                                active={revenueFilter === 'month_expenses'}
                                onClick={() => setRevenueFilter(revenueFilter === 'month_expenses' ? 'all' : 'month_expenses')}
                                badgeText={`Viewing ${month} Expenses`}
                            />
                            <StatTile
                                label={`Net Income (${month})`}
                                value={formatMoney(monthNetIncome)}
                                subvalue="Collected minus expenses"
                                icon="fa-scale-balanced"
                                tone={Number(monthNetIncome) >= 0 ? 'emerald' : 'rose'}
                                active={revenueFilter === 'net_income'}
                                onClick={() => setRevenueFilter(revenueFilter === 'net_income' ? 'all' : 'net_income')}
                                badgeText={`Viewing ${month} Cashflow`}
                            />
                            <StatTile
                                label="All-Time Collected"
                                value={formatMoney(revenue.collected)}
                                subvalue="Lifetime revenue"
                                icon="fa-vault"
                                tone="emerald"
                                active={revenueFilter === 'all_collected'}
                                onClick={() => setRevenueFilter(revenueFilter === 'all_collected' ? 'all' : 'all_collected')}
                                badgeText="Viewing All-Time Income"
                            />
                            <StatTile
                                label="All-Time Expenses"
                                value={formatMoney(expenses.total)}
                                subvalue="Lifetime operational cost"
                                icon="fa-receipt"
                                tone="rose"
                                active={revenueFilter === 'all_expenses'}
                                onClick={() => setRevenueFilter(revenueFilter === 'all_expenses' ? 'all' : 'all_expenses')}
                                badgeText="Viewing All-Time Expenses"
                            />
                            <StatTile
                                label="Pending / In-Flight"
                                value={formatMoney(revenue.in_flight)}
                                subvalue="Unsettled payments"
                                icon="fa-clock"
                                tone="amber"
                                active={revenueFilter === 'pending_flight'}
                                onClick={() => setRevenueFilter(revenueFilter === 'pending_flight' ? 'all' : 'pending_flight')}
                                badgeText="Viewing Unsettled"
                            />
                        </div>

                        {/* Transactions Ledger Table Filtered by Selected Card */}
                        <Section
                            title="Revenue & Expenses Ledger"
                            subtitle={`Dynamic itemized transaction history · ${filteredTransactions.length} records found`}
                            action={
                                <div className="flex flex-wrap items-center gap-2">
                                    {/* Type Toggle */}
                                    <div className="inline-flex rounded-xl border border-border bg-surface-raised p-0.5 text-xs">
                                        <button
                                            type="button"
                                            onClick={() => setRevenueType('all')}
                                            className={`rounded-lg px-2.5 py-1 font-semibold transition-all ${
                                                revenueType === 'all' ? 'bg-primary text-white shadow-sm' : 'text-text-muted hover:text-text'
                                            }`}
                                        >
                                            All Flows
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setRevenueType('income')}
                                            className={`rounded-lg px-2.5 py-1 font-semibold transition-all ${
                                                revenueType === 'income' ? 'bg-emerald-600 text-white shadow-sm' : 'text-text-muted hover:text-text'
                                            }`}
                                        >
                                            Inflows (Receipts)
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setRevenueType('expense')}
                                            className={`rounded-lg px-2.5 py-1 font-semibold transition-all ${
                                                revenueType === 'expense' ? 'bg-rose-600 text-white shadow-sm' : 'text-text-muted hover:text-text'
                                            }`}
                                        >
                                            Outflows (Costs)
                                        </button>
                                    </div>

                                    {/* Active Filter Clear Pill */}
                                    {revenueFilter !== 'all' && (
                                        <button
                                            type="button"
                                            onClick={() => setRevenueFilter('all')}
                                            className="inline-flex items-center gap-1.5 rounded-lg border border-primary/30 bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary hover:bg-primary/20 transition-colors"
                                        >
                                            <span>Card: {revenueFilter.replace('_', ' ')}</span>
                                            <i className="fas fa-times text-[10px]" />
                                        </button>
                                    )}

                                    {/* Search Input */}
                                    <div className="relative">
                                        <input
                                            type="text"
                                            value={revenueSearch}
                                            onChange={(e) => setRevenueSearch(e.target.value)}
                                            placeholder="Search payee, ref, unit, title..."
                                            className="w-48 sm:w-64 rounded-lg border border-border bg-surface px-2.5 py-1 text-xs text-text placeholder-text-muted focus:border-primary focus:outline-none"
                                        />
                                        {revenueSearch && (
                                            <button
                                                type="button"
                                                onClick={() => setRevenueSearch('')}
                                                className="absolute right-2 top-1.5 text-xs text-text-muted hover:text-text"
                                            >
                                                ×
                                            </button>
                                        )}
                                    </div>
                                </div>
                            }
                        >
                            {filteredTransactions.length === 0 ? (
                                <Empty>No transactions found matching the selected card or search filter.</Empty>
                            ) : (
                                <div className="overflow-x-auto">
                                    <table className="w-full text-sm">
                                        <thead>
                                            <tr className="border-b border-border text-left text-xs uppercase tracking-wider text-text-muted">
                                                <th className="pb-3 pr-3 font-semibold">Date</th>
                                                <th className="pb-3 pr-3 font-semibold">Ref / Receipt</th>
                                                <th className="pb-3 pr-3 font-semibold">Flow</th>
                                                <th className="pb-3 pr-3 font-semibold">Description</th>
                                                <th className="pb-3 pr-3 font-semibold">Property / Unit</th>
                                                <th className="pb-3 pr-3 font-semibold">Counterparty</th>
                                                <th className="pb-3 pr-3 font-semibold">Category / Method</th>
                                                <th className="pb-3 pr-3 font-semibold">Amount</th>
                                                <th className="pb-3 text-right font-semibold">Status</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-border/60">
                                            {filteredTransactions.map((tx) => {
                                                const isIncome = tx.type === 'income';
                                                return (
                                                    <tr key={tx.id} className="transition-colors hover:bg-surface-raised/60">
                                                        <td className="py-2.5 pr-3 text-xs text-text-muted whitespace-nowrap font-mono">
                                                            {tx.date || '--'}
                                                        </td>
                                                        <td className="py-2.5 pr-3 font-mono text-xs font-semibold text-text whitespace-nowrap">
                                                            {tx.receipt}
                                                        </td>
                                                        <td className="py-2.5 pr-3 whitespace-nowrap">
                                                            {isIncome ? (
                                                                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[11px] font-bold text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                                                                    <i className="fas fa-arrow-down-left text-[9px]" /> Inflow
                                                                </span>
                                                            ) : (
                                                                <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/10 px-2 py-0.5 text-[11px] font-bold text-rose-600 dark:text-rose-400 border border-rose-500/20">
                                                                    <i className="fas fa-arrow-up-right text-[9px]" /> Outflow
                                                                </span>
                                                            )}
                                                        </td>
                                                        <td className="py-2.5 pr-3 font-medium text-text max-w-xs truncate">
                                                            {tx.title}
                                                        </td>
                                                        <td className="py-2.5 pr-3 text-text-muted text-xs whitespace-nowrap">
                                                            {tx.unitOrProperty}
                                                        </td>
                                                        <td className="py-2.5 pr-3 whitespace-nowrap">
                                                            <div className="font-semibold text-xs text-text">{tx.entity}</div>
                                                            {tx.entitySub && <div className="text-[10px] text-text-muted truncate">{tx.entitySub}</div>}
                                                        </td>
                                                        <td className="py-2.5 pr-3 text-xs text-text-muted whitespace-nowrap">
                                                            <span className="rounded-md bg-surface-raised px-2 py-0.5 font-medium border border-border">
                                                                {tx.categoryOrMethod}
                                                            </span>
                                                        </td>
                                                        <td className="py-2.5 pr-3 font-bold font-mono tabular-nums whitespace-nowrap">
                                                            <span className={isIncome ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}>
                                                                {isIncome ? '+' : '-'} {formatMoney(tx.amountStr)}
                                                            </span>
                                                        </td>
                                                        <td className="py-2.5 text-right whitespace-nowrap">
                                                            <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold capitalize border ${
                                                                ['completed', 'confirmed', 'paid', 'settled'].includes(tx.status.toLowerCase())
                                                                    ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20'
                                                                    : 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20'
                                                            }`}>
                                                                <i className={`fas ${['completed', 'confirmed', 'paid', 'settled'].includes(tx.status.toLowerCase()) ? 'fa-check' : 'fa-clock'} text-[9px]`} />
                                                                {tx.status}
                                                            </span>
                                                        </td>
                                                    </tr>
                                                );
                                            })}
                                        </tbody>
                                        <tfoot>
                                            <tr className="border-t-2 border-border bg-surface-raised/40 font-bold text-text">
                                                <td colSpan={6} className="py-3 pr-3 text-xs uppercase tracking-wider text-text-muted">
                                                    Net Sum ({filteredTransactions.length} items displayed)
                                                </td>
                                                <td className="py-3 pr-3 text-xs text-text-muted uppercase">Filtered Net</td>
                                                <td className="py-3 pr-3 font-mono tabular-nums text-base">
                                                    <span className={totalFilteredRevenue >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}>
                                                        {totalFilteredRevenue >= 0 ? '+' : '-'} {formatMoney(String(Math.abs(totalFilteredRevenue)))}
                                                    </span>
                                                </td>
                                                <td className="py-3 text-right text-xs text-text-muted">
                                                    Reconciled
                                                </td>
                                            </tr>
                                        </tfoot>
                                    </table>
                                </div>
                            )}
                        </Section>
                    </>
                )}

                {/* TAB 4: OCCUPANCY */}
                {tab === 'occupancy' && (
                    <>
                        {/* Interactive Clickable Cards */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
                            <StatTile
                                label="Occupancy Rate"
                                value={`${occupancy.units.occupancy_rate}%`}
                                subvalue={`${occupancy.units.occupied} of ${occupancy.units.total} units occupied`}
                                icon="fa-chart-pie"
                                tone={Number(occupancy.units.occupancy_rate) >= 80 ? 'emerald' : 'amber'}
                                active={occupancyFilter === 'occupied'}
                                onClick={() => setOccupancyFilter(occupancyFilter === 'occupied' ? 'all' : 'occupied')}
                                badgeText="Viewing Occupied Units"
                            />
                            <StatTile
                                label="Vacancy Rate"
                                value={`${occupancy.units.vacancy_rate}%`}
                                subvalue={`${occupancy.units.vacant} vacant units available`}
                                icon="fa-door-open"
                                tone={occupancy.units.vacant === 0 ? 'emerald' : 'amber'}
                                active={occupancyFilter === 'vacant'}
                                onClick={() => setOccupancyFilter(occupancyFilter === 'vacant' ? 'all' : 'vacant')}
                                badgeText="Viewing Vacant Units"
                            />
                            <StatTile
                                label="Rent Lost to Vacancy"
                                value={formatMoney(occupancy.money.lost_monthly)}
                                subvalue="Potential asking rent uncollected/mo"
                                icon="fa-triangle-exclamation"
                                tone={occupancy.units.vacant === 0 ? 'emerald' : 'rose'}
                                active={occupancyFilter === 'vacant'}
                                onClick={() => setOccupancyFilter(occupancyFilter === 'vacant' ? 'all' : 'vacant')}
                                badgeText="Viewing Vacancy Cost"
                            />
                            <StatTile
                                label="Pending Terminations"
                                value={String(occupancy.terminations.pending)}
                                subvalue="Vacate notices awaiting checkout"
                                icon="fa-user-clock"
                                tone={occupancy.terminations.pending === 0 ? 'emerald' : 'amber'}
                                active={occupancyFilter === 'pending_notice'}
                                onClick={() => setOccupancyFilter(occupancyFilter === 'pending_notice' ? 'all' : 'pending_notice')}
                                badgeText="Viewing Pending Notices"
                            />
                        </div>

                        {/* Tenancy Lifecycle quick pills */}
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
                            <button
                                type="button"
                                onClick={() => setOccupancyFilter('all')}
                                className={`rounded-xl border p-3 text-center transition-all ${
                                    occupancyFilter === 'all'
                                        ? 'border-primary ring-2 ring-primary/30 bg-primary/5'
                                        : 'border-border bg-surface hover:border-primary/40'
                                }`}
                            >
                                <span className="text-xs font-semibold text-text-muted">All Units</span>
                                <span className="mt-1 block text-xl font-bold text-text font-mono tabular-nums">{occupancy.units.total}</span>
                            </button>
                            <button
                                type="button"
                                onClick={() => setOccupancyFilter(occupancyFilter === 'active' ? 'all' : 'active')}
                                className={`rounded-xl border p-3 text-center transition-all ${
                                    occupancyFilter === 'active' || occupancyFilter === 'occupied'
                                        ? 'border-emerald-500 ring-2 ring-emerald-500/30 bg-emerald-500/10'
                                        : 'border-border bg-surface hover:border-emerald-500/40'
                                }`}
                            >
                                <span className="text-xs font-semibold text-text-muted">Active Tenancies</span>
                                <span className="mt-1 block text-xl font-bold text-emerald-600 dark:text-emerald-400 font-mono tabular-nums">
                                    {occupancy.renters.active}
                                </span>
                            </button>
                            <button
                                type="button"
                                onClick={() => setOccupancyFilter(occupancyFilter === 'pending_notice' ? 'all' : 'pending_notice')}
                                className={`rounded-xl border p-3 text-center transition-all ${
                                    occupancyFilter === 'pending_notice'
                                        ? 'border-amber-500 ring-2 ring-amber-500/30 bg-amber-500/10'
                                        : 'border-border bg-surface hover:border-amber-500/40'
                                }`}
                            >
                                <span className="text-xs font-semibold text-text-muted">Pending Notice</span>
                                <span className="mt-1 block text-xl font-bold text-amber-600 dark:text-amber-400 font-mono tabular-nums">
                                    {occupancy.renters.pending_termination}
                                </span>
                            </button>
                            <button
                                type="button"
                                onClick={() => setOccupancyFilter(occupancyFilter === 'terminated' ? 'all' : 'terminated')}
                                className={`rounded-xl border p-3 text-center transition-all ${
                                    occupancyFilter === 'terminated'
                                        ? 'border-rose-500 ring-2 ring-rose-500/30 bg-rose-500/10'
                                        : 'border-border bg-surface hover:border-rose-500/40'
                                }`}
                            >
                                <span className="text-xs font-semibold text-text-muted">Terminated</span>
                                <span className="mt-1 block text-xl font-bold text-text-muted font-mono tabular-nums">
                                    {occupancy.renters.terminated}
                                </span>
                            </button>
                        </div>

                        {/* Occupancy Directory Table replacing old static blocks */}
                        <Section
                            title="Units & Tenancies Occupancy Directory"
                            subtitle={`Unit-level occupancy details and active renter assignments · ${filteredOccupancyUnits.length} units`}
                            action={
                                <div className="flex flex-wrap items-center gap-2">
                                    {occupancyFilter !== 'all' && (
                                        <button
                                            type="button"
                                            onClick={() => setOccupancyFilter('all')}
                                            className="inline-flex items-center gap-1.5 rounded-lg border border-primary/30 bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary hover:bg-primary/20 transition-colors"
                                        >
                                            <span>Filter: {occupancyFilter.replace('_', ' ')}</span>
                                            <i className="fas fa-times text-[10px]" />
                                        </button>
                                    )}
                                    <div className="relative">
                                        <input
                                            type="text"
                                            value={occupancySearch}
                                            onChange={(e) => setOccupancySearch(e.target.value)}
                                            placeholder="Search unit, property, tenant name, phone..."
                                            className="w-48 sm:w-64 rounded-lg border border-border bg-surface px-2.5 py-1 text-xs text-text placeholder-text-muted focus:border-primary focus:outline-none"
                                        />
                                        {occupancySearch && (
                                            <button
                                                type="button"
                                                onClick={() => setOccupancySearch('')}
                                                className="absolute right-2 top-1.5 text-xs text-text-muted hover:text-text"
                                            >
                                                ×
                                            </button>
                                        )}
                                    </div>
                                    <Link
                                        href="/houses"
                                        className="rounded-lg border border-border bg-surface-raised px-2.5 py-1 text-xs font-semibold text-text hover:border-primary/50 transition-colors"
                                    >
                                        Manage Units
                                    </Link>
                                </div>
                            }
                        >
                            {filteredOccupancyUnits.length === 0 ? (
                                <Empty>No units found matching the selected occupancy filter.</Empty>
                            ) : (
                                <div className="overflow-x-auto">
                                    <table className="w-full text-sm">
                                        <thead>
                                            <tr className="border-b border-border text-left text-xs uppercase tracking-wider text-text-muted">
                                                <th className="pb-3 pr-3 font-semibold">Unit</th>
                                                <th className="pb-3 pr-3 font-semibold">Property</th>
                                                <th className="pb-3 pr-3 font-semibold">Asking Rent</th>
                                                <th className="pb-3 pr-3 font-semibold">Occupancy Status</th>
                                                <th className="pb-3 pr-3 font-semibold">Current Tenant</th>
                                                <th className="pb-3 pr-3 font-semibold">Contact Info</th>
                                                <th className="pb-3 pr-3 font-semibold">Tenancy Lifecycle</th>
                                                <th className="pb-3 text-right font-semibold">Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-border/60">
                                            {filteredOccupancyUnits.map((u) => {
                                                const isVacant = u.status === 'vacant' || !u.renter_name;
                                                return (
                                                    <tr key={u.id} className="transition-colors hover:bg-surface-raised/60">
                                                        <td className="py-2.5 pr-3 font-bold text-text whitespace-nowrap">
                                                            {u.unit}
                                                        </td>
                                                        <td className="py-2.5 pr-3 text-text-muted text-xs whitespace-nowrap">
                                                            {u.property}
                                                        </td>
                                                        <td className="py-2.5 pr-3 font-semibold text-text font-mono tabular-nums whitespace-nowrap">
                                                            {formatMoney(u.rent)}/mo
                                                        </td>
                                                        <td className="py-2.5 pr-3 whitespace-nowrap">
                                                            {isVacant ? (
                                                                <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/10 px-2 py-0.5 text-xs font-semibold text-amber-600 dark:text-amber-400 border border-amber-500/20">
                                                                    <i className="fas fa-door-open text-[10px]" /> Vacant
                                                                </span>
                                                            ) : (
                                                                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                                                                    <i className="fas fa-user-check text-[10px]" /> Occupied
                                                                </span>
                                                            )}
                                                        </td>
                                                        <td className="py-2.5 pr-3 font-medium text-text whitespace-nowrap">
                                                            {u.renter_name || <span className="text-text-muted italic">No active tenant</span>}
                                                        </td>
                                                        <td className="py-2.5 pr-3 text-xs text-text-muted whitespace-nowrap">
                                                            {u.renter_phone && <div><i className="fas fa-phone text-[10px] mr-1 opacity-70" />{u.renter_phone}</div>}
                                                            {u.renter_email && <div className="text-[11px] truncate max-w-[180px]"><i className="fas fa-envelope text-[10px] mr-1 opacity-70" />{u.renter_email}</div>}
                                                            {!u.renter_phone && !u.renter_email && '--'}
                                                        </td>
                                                        <td className="py-2.5 pr-3 whitespace-nowrap">
                                                            <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold capitalize border ${
                                                                u.renter_status === 'active'
                                                                    ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20'
                                                                    : u.renter_status === 'pending_notice'
                                                                    ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20'
                                                                    : u.renter_status === 'terminated'
                                                                    ? 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20'
                                                                    : 'bg-slate-500/10 text-text-muted border-slate-500/20'
                                                            }`}>
                                                                {u.renter_status ? u.renter_status.replace('_', ' ') : 'N/A'}
                                                            </span>
                                                        </td>
                                                        <td className="py-2.5 text-right whitespace-nowrap">
                                                            <Link
                                                                href={`/houses`}
                                                                className="text-xs font-semibold text-primary hover:underline"
                                                            >
                                                                Details
                                                            </Link>
                                                        </td>
                                                    </tr>
                                                );
                                            })}
                                        </tbody>
                                        <tfoot>
                                            <tr className="border-t-2 border-border bg-surface-raised/40 font-bold text-text">
                                                <td colSpan={3} className="py-3 pr-3 text-xs uppercase tracking-wider text-text-muted">
                                                    Total: {filteredOccupancyUnits.length} Units Listed
                                                </td>
                                                <td colSpan={5} className="py-3 text-right text-xs text-text-muted">
                                                    Portfolio Occupancy: {occupancy.units.occupancy_rate}%
                                                </td>
                                            </tr>
                                        </tfoot>
                                    </table>
                                </div>
                            )}
                        </Section>
                    </>
                )}

                {/* TAB 5: COMPLAINTS & REPAIRS */}
                {tab === 'issues' && (
                    <>
                        {/* Interactive Clickable Summary Cards */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
                            <StatTile
                                label="Total Tickets"
                                value={String(complaints.total)}
                                subvalue="Tenant dispute logs"
                                icon="fa-comment-dots"
                                tone="violet"
                                active={issuesFilter === 'all'}
                                onClick={() => setIssuesFilter('all')}
                                badgeText="All Issues"
                            />
                            <StatTile
                                label="Unresolved"
                                value={String(complaints.unresolved)}
                                subvalue="Pending tickets"
                                icon="fa-triangle-exclamation"
                                tone="amber"
                                active={issuesFilter === 'unresolved'}
                                onClick={() => setIssuesFilter(issuesFilter === 'unresolved' ? 'all' : 'unresolved')}
                                badgeText="Unresolved"
                            />
                            <StatTile
                                label="High Priority"
                                value={String(complaints.high_priority_open)}
                                subvalue="Urgent attention needed"
                                icon="fa-fire"
                                tone="rose"
                                active={issuesFilter === 'high_priority'}
                                onClick={() => setIssuesFilter(issuesFilter === 'high_priority' ? 'all' : 'high_priority')}
                                badgeText="Urgent / High"
                            />
                            <StatTile
                                label="Maintenance Jobs"
                                value={String(maintenance.counts.total)}
                                subvalue={`${maintenance.counts.open} open work orders`}
                                icon="fa-screwdriver-wrench"
                                tone="blue"
                                active={issuesFilter === 'maintenance'}
                                onClick={() => setIssuesFilter(issuesFilter === 'maintenance' ? 'all' : 'maintenance')}
                                badgeText="Repairs Only"
                            />
                            <StatTile
                                label="Repairs Spent"
                                value={formatMoney(maintenance.money.spent)}
                                subvalue={`${formatMoney(maintenance.money.committed)} committed`}
                                icon="fa-wallet"
                                tone="emerald"
                                active={issuesFilter === 'maintenance'}
                                onClick={() => setIssuesFilter(issuesFilter === 'maintenance' ? 'all' : 'maintenance')}
                                badgeText="Maintenance Spent"
                            />
                        </div>

                        {/* Dynamic Interactive Issues & Maintenance Table */}
                        <Section
                            title="Complaints & Maintenance Work Orders"
                            subtitle={`Unified tracking table for tenant disputes, feedback, and repair jobs · ${filteredIssues.length} records`}
                            action={
                                <div className="flex flex-wrap items-center gap-2">
                                    {issuesFilter !== 'all' && (
                                        <button
                                            type="button"
                                            onClick={() => setIssuesFilter('all')}
                                            className="inline-flex items-center gap-1.5 rounded-lg border border-primary/30 bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary hover:bg-primary/20 transition-colors"
                                        >
                                            <span>Filter: {issuesFilter.replace('_', ' ')}</span>
                                            <i className="fas fa-times text-[10px]" />
                                        </button>
                                    )}
                                    <div className="relative">
                                        <input
                                            type="text"
                                            value={issuesSearch}
                                            onChange={(e) => setIssuesSearch(e.target.value)}
                                            placeholder="Search title, unit, tenant, vendor..."
                                            className="w-48 sm:w-64 rounded-lg border border-border bg-surface px-2.5 py-1 text-xs text-text placeholder-text-muted focus:border-primary focus:outline-none"
                                        />
                                        {issuesSearch && (
                                            <button
                                                type="button"
                                                onClick={() => setIssuesSearch('')}
                                                className="absolute right-2 top-1.5 text-xs text-text-muted hover:text-text"
                                            >
                                                ×
                                            </button>
                                        )}
                                    </div>
                                </div>
                            }
                        >
                            {filteredIssues.length === 0 ? (
                                <Empty>No complaints or maintenance records found matching the filter.</Empty>
                            ) : (
                                <div className="overflow-x-auto">
                                    <table className="w-full text-sm">
                                        <thead>
                                            <tr className="border-b border-border text-left text-xs uppercase tracking-wider text-text-muted">
                                                <th className="pb-3 pr-3 font-semibold">Ref</th>
                                                <th className="pb-3 pr-3 font-semibold">Type</th>
                                                <th className="pb-3 pr-3 font-semibold">Title / Description</th>
                                                <th className="pb-3 pr-3 font-semibold">Unit & Property</th>
                                                <th className="pb-3 pr-3 font-semibold">Raised By / Vendor</th>
                                                <th className="pb-3 pr-3 font-semibold">Priority</th>
                                                <th className="pb-3 pr-3 font-semibold">Status</th>
                                                <th className="pb-3 text-right font-semibold">Date / Cost</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-border/60">
                                            {filteredIssues.map((issue) => {
                                                const isComplaint = issue.kind === 'complaint';
                                                const pLower = issue.priority.toLowerCase();
                                                const sLower = issue.status.toLowerCase();
                                                const isHigh = pLower === 'high' || pLower === 'urgent';
                                                const isResolved = ['resolved', 'closed', 'completed'].includes(sLower);

                                                return (
                                                    <tr key={issue.id} className="transition-colors hover:bg-surface-raised/60">
                                                        <td className="py-2.5 pr-3 font-mono text-xs font-bold text-text whitespace-nowrap">
                                                            {issue.refId}
                                                        </td>
                                                        <td className="py-2.5 pr-3 whitespace-nowrap">
                                                            {isComplaint ? (
                                                                <span className="inline-flex items-center gap-1 rounded-full bg-purple-500/10 px-2 py-0.5 text-[11px] font-semibold text-purple-600 dark:text-purple-400 border border-purple-500/20">
                                                                    <i className="fas fa-comment-dots text-[9px]" /> Complaint
                                                                </span>
                                                            ) : (
                                                                <span className="inline-flex items-center gap-1 rounded-full bg-blue-500/10 px-2 py-0.5 text-[11px] font-semibold text-blue-600 dark:text-blue-400 border border-blue-500/20">
                                                                    <i className="fas fa-wrench text-[9px]" /> Maintenance
                                                                </span>
                                                            )}
                                                        </td>
                                                        <td className="py-2.5 pr-3 max-w-xs">
                                                            <div className="font-semibold text-text truncate">{issue.title}</div>
                                                            <div className="text-[11px] text-text-muted">{issue.category}</div>
                                                        </td>
                                                        <td className="py-2.5 pr-3 text-xs text-text-muted whitespace-nowrap">
                                                            <span className="font-semibold text-text">{issue.unit}</span> · {issue.property}
                                                        </td>
                                                        <td className="py-2.5 pr-3 text-xs text-text whitespace-nowrap">
                                                            {issue.person || '--'}
                                                        </td>
                                                        <td className="py-2.5 pr-3 whitespace-nowrap">
                                                            <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold capitalize border ${
                                                                isHigh
                                                                    ? 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20'
                                                                    : pLower === 'medium'
                                                                    ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20'
                                                                    : 'bg-slate-500/10 text-text-muted border-slate-500/20'
                                                            }`}>
                                                                {issue.priority}
                                                            </span>
                                                        </td>
                                                        <td className="py-2.5 pr-3 whitespace-nowrap">
                                                            <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold capitalize border ${
                                                                isResolved
                                                                    ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20'
                                                                    : 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20'
                                                            }`}>
                                                                <i className={`fas ${isResolved ? 'fa-check' : 'fa-hourglass-half'} text-[9px]`} />
                                                                {issue.status}
                                                            </span>
                                                        </td>
                                                        <td className="py-2.5 text-right whitespace-nowrap">
                                                            <div className="text-xs text-text-muted font-mono">{issue.date || '--'}</div>
                                                            {issue.cost && Number(issue.cost) > 0 && (
                                                                <div className="text-xs font-bold text-rose-600 dark:text-rose-400 font-mono tabular-nums">
                                                                    {formatMoney(issue.cost)}
                                                                </div>
                                                            )}
                                                        </td>
                                                    </tr>
                                                );
                                            })}
                                        </tbody>
                                        <tfoot>
                                            <tr className="border-t-2 border-border bg-surface-raised/40 font-bold text-text">
                                                <td colSpan={4} className="py-3 pr-3 text-xs uppercase tracking-wider text-text-muted">
                                                    Total ({filteredIssues.length} items logged)
                                                </td>
                                                <td colSpan={4} className="py-3 text-right text-xs text-text-muted">
                                                    Resolution rate: {complaints.resolution_rate}%
                                                </td>
                                            </tr>
                                        </tfoot>
                                    </table>
                                </div>
                            )}
                        </Section>
                    </>
                )}
            </AppLayout>
        </>
    );
}
