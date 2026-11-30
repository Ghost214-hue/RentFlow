import { Head, router } from '@inertiajs/react';
import { useState } from 'react';
import AppLayout from '@/layouts/AppLayout';
import EmailDetailModal from '@/components/EmailDetailModal';
import type { EmailLogEntry } from '@/types';

interface PaginationMeta {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from?: number | null;
    to?: number | null;
}

interface PaginationLinks {
    prev: string | null;
    next: string | null;
}

interface Props {
    logs: {
        data: EmailLogEntry[];
        meta?: PaginationMeta;
        links?: PaginationLinks;
    };
    meta?: PaginationMeta;
    links?: PaginationLinks;
    summary: { sent: number; failed: number; pending: number };
    filters: { status: string | null; search: string | null };
}

const STATUS_TONE: Record<string, string> = {
    sent: 'bg-emerald-100 text-emerald-700',
    failed: 'bg-red-100 text-red-700',
    pending: 'bg-amber-100 text-amber-700',
};

/**
 * Email delivery log.
 *
 * Ported from frontend/pages/email-logs.php. Read only: the mail queue writes
 * these rows, so there is deliberately no create, edit or delete control.
 */
export default function EmailLogsIndex(props: Props) {
    const { logs, summary, filters } = props;
    const meta: PaginationMeta = logs.meta ?? props.meta ?? {
        current_page: 1,
        last_page: 1,
        per_page: 25,
        total: logs.data.length,
        from: logs.data.length > 0 ? 1 : 0,
        to: logs.data.length,
    };

    const [search, setSearch] = useState(filters.search ?? '');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedLog, setSelectedLog] = useState<EmailLogEntry | null>(null);

    function apply(status: string, newSearch?: string) {
        const querySearch = newSearch !== undefined ? newSearch : search;
        router.get(
            '/email-logs',
            {
                page: 1,
                status: status || undefined,
                search: querySearch || undefined,
                per_page: meta.per_page,
            },
            { preserveState: true, preserveScroll: true },
        );
    }

    function goToPage(page: number) {
        if (page < 1 || page > meta.last_page || page === meta.current_page) return;
        router.get(
            '/email-logs',
            {
                page,
                status: filters.status || undefined,
                search: search || undefined,
                per_page: meta.per_page,
            },
            { preserveState: true, preserveScroll: true },
        );
    }

    function changePerPage(newPerPage: number) {
        router.get(
            '/email-logs',
            {
                page: 1,
                per_page: newPerPage,
                status: filters.status || undefined,
                search: search || undefined,
            },
            { preserveState: true, preserveScroll: true },
        );
    }

    function getPageNumbers(current: number, last: number): (number | string)[] {
        if (last <= 7) {
            return Array.from({ length: last }, (_, i) => i + 1);
        }
        if (current <= 4) {
            return [1, 2, 3, 4, 5, '...', last];
        }
        if (current >= last - 3) {
            return [1, '...', last - 4, last - 3, last - 2, last - 1, last];
        }
        return [1, '...', current - 1, current, current + 1, '...', last];
    }

    const tiles = [
        { label: 'Sent', value: summary.sent, tone: 'bg-emerald-50 text-emerald-700' },
        { label: 'Failed', value: summary.failed, tone: 'bg-red-50 text-red-700' },
        { label: 'Pending', value: summary.pending, tone: 'bg-amber-50 text-amber-700' },
    ];

    return (
        <>
            <Head title="Email Delivery" />
            {/* Email Content Modal */}

            <AppLayout
                title="Email Delivery"
                actions={
                    <div>
                        <h1 className="text-2xl font-bold text-slate-900">Email Delivery</h1>
                        <p className="text-slate-500 mt-1">What was sent, and whether it arrived</p>
                    </div>
                }
            >
                <div className="grid grid-cols-3 gap-4 mb-6">
                    {tiles.map((tile) => (
                        <div key={tile.label} className="bg-white rounded-2xl shadow-sm border border-blue-100/50 p-5">
                            <div className={`inline-flex px-2.5 py-1 rounded-full text-xs font-medium ${tile.tone}`}>
                                {tile.label}
                            </div>
                            <p className="mt-3 text-2xl font-bold text-slate-900">{tile.value}</p>
                        </div>
                    ))}
                </div>

                <div className="mb-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            apply(filters.status ?? '');
                        }}
                        className="flex flex-1 items-center gap-2 max-w-md"
                    >
                        <div className="relative flex-1">
                            <i className="fas fa-search absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs" />
                            <input
                                id="logSearch"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search recipient or subject..."
                                className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                            />
                        </div>
                        <button
                            type="submit"
                            className="px-3.5 py-2 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 transition-colors"
                        >
                            Search
                        </button>
                    </form>

                    <div className="flex items-center gap-2">
                        <select
                            value={filters.status ?? ''}
                            onChange={(e) => apply(e.target.value)}
                            aria-label="Filter by status"
                            className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                        >
                            <option value="">All statuses</option>
                            <option value="sent">Delivered ({summary.sent})</option>
                            <option value="failed">Failed ({summary.failed})</option>
                            <option value="pending">In Queue ({summary.pending})</option>
                        </select>

                        {(filters.status || filters.search) && (
                            <button
                                type="button"
                                onClick={() => {
                                    setSearch('');
                                    router.get('/email-logs', { per_page: meta.per_page }, { preserveState: true, preserveScroll: true });
                                }}
                                className="px-3 py-2 text-xs font-semibold rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 transition-colors flex items-center gap-1.5"
                            >
                                <i className="fas fa-times text-xs" />
                                Clear
                            </button>
                        )}
                    </div>
                </div>

                <div className="bg-white rounded-2xl shadow-sm border border-blue-100/50 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider border-b border-blue-50 bg-blue-50/50">
                                    <th className="px-6 py-4">Recipient</th>
                                    <th className="px-6 py-4">Subject</th>
                                    <th className="px-6 py-4">Status</th>
                                    <th className="px-6 py-4">Sent</th>
                                    <th className="px-6 py-4 text-right">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-blue-50">
                                {logs.data.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className="px-6 py-12 text-center text-slate-400">
                                            No emails recorded yet.
                                        </td>
                                    </tr>
                                ) : (
                                    logs.data.map((log) => (
                                        <tr
                                            key={log.id}
                                            className="hover:bg-blue-50/30 transition-colors cursor-pointer group"
                                            onClick={() => {
                                                setSelectedLog(log);
                                                setIsModalOpen(true);
                                            }}
                                        >
                                            <td className="px-6 py-4">
                                                <p className="text-sm font-semibold text-slate-900 group-hover:text-blue-600 transition-colors">
                                                    {log.to_name || log.to_email}
                                                </p>
                                                {log.to_name && (
                                                    <p className="text-xs text-slate-500 font-mono">{log.to_email}</p>
                                                )}
                                            </td>
                                            <td className="px-6 py-4 text-sm text-slate-600 max-w-xs">
                                                <p className="font-medium text-slate-800 truncate" title={log.subject}>
                                                    {log.subject}
                                                </p>
                                                {log.error && log.status === 'failed' && (
                                                    <p className="text-xs text-red-600 mt-1 truncate font-mono">
                                                        <i className="fas fa-circle-exclamation mr-1" />
                                                        {log.error}
                                                    </p>
                                                )}
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${STATUS_TONE[log.status] ?? STATUS_TONE.pending}`}>
                                                    {log.status}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-sm text-slate-500 whitespace-nowrap">
                                                {log.sent_at ? new Date(log.sent_at).toLocaleString() : '-'}
                                            </td>
                                            <td className="px-6 py-4 text-right whitespace-nowrap">
                                                <button
                                                    type="button"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        setSelectedLog(log);
                                                        setIsModalOpen(true);
                                                    }}
                                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 transition-colors"
                                                >
                                                    <i className="fas fa-eye text-xs" />
                                                    View
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>

                    {meta.total > 0 && (
                        <nav className="p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-slate-100 bg-slate-50/50" aria-label="Pagination">
                            <div className="flex items-center gap-4 text-xs sm:text-sm text-slate-500">
                                <span>
                                    Showing <strong className="text-slate-800">{meta.from ?? ((meta.current_page - 1) * meta.per_page + 1)}</strong> to{' '}
                                    <strong className="text-slate-800">{meta.to ?? Math.min(meta.current_page * meta.per_page, meta.total)}</strong> of{' '}
                                    <strong className="text-slate-800">{meta.total}</strong> results
                                </span>
                                <div className="hidden sm:flex items-center gap-1.5 pl-3 border-l border-slate-200">
                                    <span className="text-xs text-slate-400">Rows:</span>
                                    <select
                                        value={meta.per_page}
                                        onChange={(e) => changePerPage(Number(e.target.value))}
                                        className="text-xs py-1 px-2 rounded-lg border border-slate-200 bg-white text-slate-700"
                                    >
                                        <option value={10}>10</option>
                                        <option value={25}>25</option>
                                        <option value={50}>50</option>
                                        <option value={100}>100</option>
                                    </select>
                                </div>
                            </div>

                            {meta.last_page > 1 && (
                                <div className="flex items-center gap-1">
                                    {/* Previous button */}
                                    <button
                                        type="button"
                                        disabled={meta.current_page <= 1}
                                        onClick={() => goToPage(meta.current_page - 1)}
                                        className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                                    >
                                        <i className="fas fa-chevron-left text-[10px]" />
                                        <span>Previous</span>
                                    </button>

                                    {/* Numbered buttons */}
                                    <div className="hidden md:flex items-center gap-1 mx-1">
                                        {getPageNumbers(meta.current_page, meta.last_page).map((item, idx) =>
                                            item === '...' ? (
                                                <span key={`dots-${idx}`} className="px-2 py-1 text-xs text-slate-400 select-none">
                                                    ...
                                                </span>
                                            ) : (
                                                <button
                                                    key={`page-${item}`}
                                                    type="button"
                                                    onClick={() => goToPage(Number(item))}
                                                    className={`min-w-[32px] h-8 text-xs font-semibold rounded-lg transition-colors ${
                                                        meta.current_page === item
                                                            ? 'bg-blue-600 text-white shadow-sm'
                                                            : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
                                                    }`}
                                                >
                                                    {item}
                                                </button>
                                            )
                                        )}
                                    </div>

                                    {/* Mobile page indicator */}
                                    <span className="md:hidden text-xs text-slate-600 font-medium px-2">
                                        {meta.current_page} / {meta.last_page}
                                    </span>

                                    {/* Next button */}
                                    <button
                                        type="button"
                                        disabled={meta.current_page >= meta.last_page}
                                        onClick={() => goToPage(meta.current_page + 1)}
                                        className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                                    >
                                        <span>Next</span>
                                        <i className="fas fa-chevron-right text-[10px]" />
                                    </button>
                                </div>
                            )}
                        </nav>
                    )}
                </div>
            </AppLayout>

            <EmailDetailModal
                log={selectedLog}
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
            />
        </>
    );
}