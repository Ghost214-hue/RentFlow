import { useState, useEffect } from 'react';
import type { EmailLogEntry } from '@/types';

interface EmailDetailModalProps {
    log: EmailLogEntry | null;
    isOpen: boolean;
    onClose: () => void;
}

const STATUS_CONFIG: Record<
    string,
    { label: string; badge: string; icon: string; dot: string }
> = {
    sent: {
        label: 'Delivered',
        badge: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
        icon: 'fa-check-circle',
        dot: 'bg-emerald-500',
    },
    failed: {
        label: 'Failed',
        badge: 'bg-rose-50 text-rose-700 border-rose-200/80',
        icon: 'fa-circle-exclamation',
        dot: 'bg-rose-500',
    },
    pending: {
        label: 'In Queue',
        badge: 'bg-amber-50 text-amber-700 border-amber-200/80',
        icon: 'fa-clock',
        dot: 'bg-amber-500',
    },
};

export default function EmailDetailModal({
    log,
    isOpen,
    onClose,
}: EmailDetailModalProps) {
    const [copied, setCopied] = useState(false);
    const [viewMode, setViewMode] = useState<'preview' | 'raw'>('preview');

    useEffect(() => {
        function handleKeyDown(e: KeyboardEvent) {
            if (e.key === 'Escape') {
                onClose();
            }
        }
        if (isOpen) {
            window.addEventListener('keydown', handleKeyDown);
        }
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isOpen, onClose]);

    if (!isOpen || !log) return null;

    const statusConfig = STATUS_CONFIG[log.status] ?? STATUS_CONFIG.pending;
    const isHtml = Boolean(log.body && /<[a-z][\s\S]*>/i.test(log.body));

    const handleCopy = () => {
        const content = [
            `To: ${log.to_name ? `${log.to_name} <${log.to_email}>` : log.to_email}`,
            `Subject: ${log.subject}`,
            `Status: ${log.status.toUpperCase()}`,
            `Sent: ${log.sent_at ? new Date(log.sent_at).toLocaleString() : 'Pending'}`,
            log.error ? `Error: ${log.error}` : null,
            '',
            '--- Email Content ---',
            log.body || '(No message body recorded)',
        ]
            .filter((line) => line !== null)
            .join('\n');

        navigator.clipboard.writeText(content);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const recipientInitial = (log.to_name || log.to_email || 'U')
        .trim()
        .charAt(0)
        .toUpperCase();

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-900/60 backdrop-blur-sm transition-opacity"
            onClick={onClose}
        >
            <div
                className="relative w-full max-w-4xl max-h-[92vh] flex flex-col bg-white rounded-2xl shadow-2xl border border-slate-200/80 overflow-hidden"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header Bar */}
                <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-white">
                    <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center text-lg">
                            <i className="fas fa-envelope-open-text" />
                        </div>
                        <div>
                            <div className="flex items-center gap-2">
                                <h2 className="text-lg font-bold text-slate-900">
                                    Email Delivery Details
                                </h2>
                                <span className="text-xs text-slate-400 font-mono">
                                    #{log.id}
                                </span>
                            </div>
                            <p className="text-xs text-slate-500">
                                Outbound audit trail & deliverability log
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2.5">
                        <span
                            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${statusConfig.badge}`}
                        >
                            <span
                                className={`h-1.5 w-1.5 rounded-full ${statusConfig.dot}`}
                            />
                            {statusConfig.label}
                        </span>

                        <button
                            type="button"
                            onClick={handleCopy}
                            title="Copy email content"
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors"
                        >
                            <i
                                className={`fas ${copied ? 'fa-check text-emerald-600' : 'fa-copy'}`}
                            />
                            <span>{copied ? 'Copied!' : 'Copy'}</span>
                        </button>

                        <button
                            type="button"
                            onClick={onClose}
                            className="h-8 w-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
                            aria-label="Close modal"
                        >
                            <i className="fas fa-times text-sm" />
                        </button>
                    </div>
                </div>

                {/* Envelope Metadata Header */}
                <div className="px-6 py-4 bg-slate-50/80 border-b border-slate-200/70">
                    <div className="mb-3">
                        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
                            Subject
                        </p>
                        <h3 className="text-xl font-bold text-slate-900 break-words">
                            {log.subject}
                        </h3>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-slate-200/50">
                        {/* Recipient */}
                        <div className="flex items-center gap-3">
                            <div className="h-9 w-9 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 text-white font-bold flex items-center justify-center text-sm shadow-sm flex-shrink-0">
                                {recipientInitial}
                            </div>
                            <div>
                                <div className="flex items-center gap-2">
                                    <span className="text-xs font-medium text-slate-500">
                                        To:
                                    </span>
                                    <span className="text-sm font-semibold text-slate-900">
                                        {log.to_name || log.to_email}
                                    </span>
                                </div>
                                {log.to_name && (
                                    <p className="text-xs text-slate-500 font-mono">
                                        {log.to_email}
                                    </p>
                                )}
                            </div>
                        </div>

                        {/* Timestamp */}
                        <div className="text-right">
                            <p className="text-xs text-slate-400 font-medium">
                                Delivered At
                            </p>
                            <p className="text-sm font-medium text-slate-700">
                                {log.sent_at
                                    ? new Date(log.sent_at).toLocaleString(undefined, {
                                          dateStyle: 'medium',
                                          timeStyle: 'short',
                                      })
                                    : 'Pending / Not Sent'}
                            </p>
                        </div>
                    </div>

                    {/* Delivery Error Notice if failed */}
                    {(log.error || log.status === 'failed') && (
                        <div className="mt-4 p-3.5 bg-rose-50 border border-rose-200 rounded-xl flex items-start gap-3 text-sm text-rose-800">
                            <i className="fas fa-circle-exclamation text-rose-500 mt-0.5 text-base flex-shrink-0" />
                            <div className="min-w-0 flex-1">
                                <span className="font-semibold block mb-0.5">
                                    Delivery Failure Diagnostics
                                </span>
                                <p className="text-xs sm:text-sm font-mono text-rose-700 break-all">
                                    {log.error || 'Mail delivery failed without an explicit SMTP error response.'}
                                </p>
                            </div>
                        </div>
                    )}
                </div>

                {/* View Tabs */}
                {log.body && isHtml && (
                    <div className="flex items-center px-6 py-2 bg-slate-100/60 border-b border-slate-200 gap-2">
                        <button
                            type="button"
                            onClick={() => setViewMode('preview')}
                            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors flex items-center gap-1.5 ${
                                viewMode === 'preview'
                                    ? 'bg-white text-blue-600 shadow-sm border border-slate-200/80 font-semibold'
                                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                            }`}
                        >
                            <i className="fas fa-eye text-xs" />
                            Rendered Preview
                        </button>
                        <button
                            type="button"
                            onClick={() => setViewMode('raw')}
                            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors flex items-center gap-1.5 ${
                                viewMode === 'raw'
                                    ? 'bg-white text-blue-600 shadow-sm border border-slate-200/80 font-semibold'
                                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                            }`}
                        >
                            <i className="fas fa-code text-xs" />
                            Raw HTML / Source
                        </button>
                    </div>
                )}

                {/* Email Body Content */}
                <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-slate-100/40">
                    <div className="bg-white rounded-xl shadow-sm border border-slate-200/80 overflow-hidden min-h-[340px]">
                        {log.body ? (
                            viewMode === 'raw' || !isHtml ? (
                                <div className="p-6">
                                    {viewMode === 'raw' ? (
                                        <pre className="font-mono text-xs text-slate-800 bg-slate-50 p-4 rounded-lg overflow-x-auto whitespace-pre-wrap border border-slate-200 leading-relaxed">
                                            {log.body}
                                        </pre>
                                    ) : (
                                        <div className="whitespace-pre-wrap font-sans text-slate-800 text-sm sm:text-base leading-relaxed">
                                            {log.body}
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <iframe
                                    title="Email Preview"
                                    srcDoc={`<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><style>body{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;margin:0;padding:24px;color:#1e293b;line-height:1.6;font-size:15px;background-color:#ffffff;}table{max-width:100%;}img{max-width:100%;height:auto;}</style></head><body>${log.body}</body></html>`}
                                    className="w-full min-h-[460px] border-0 bg-white"
                                    sandbox="allow-same-origin"
                                    onLoad={(e) => {
                                        try {
                                            const doc = e.currentTarget.contentDocument;
                                            if (doc?.body) {
                                                const scrollH = doc.body.scrollHeight;
                                                if (scrollH > 400) {
                                                    e.currentTarget.style.height = `${scrollH + 32}px`;
                                                }
                                            }
                                        } catch {}
                                    }}
                                />
                            )
                        ) : (
                            <div className="flex flex-col items-center justify-center p-12 text-center text-slate-400">
                                <div className="h-14 w-14 rounded-2xl bg-slate-50 flex items-center justify-center mb-3 text-slate-300 text-2xl">
                                    <i className="fas fa-file-lines" />
                                </div>
                                <h4 className="text-base font-semibold text-slate-700 mb-1">
                                    No Message Body Stored
                                </h4>
                                <p className="text-xs text-slate-500 max-w-md">
                                    This email delivery transaction was logged with subject &amp; status, but the full body was not retained.
                                </p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Footer Bar */}
                <div className="flex items-center justify-between px-6 py-3.5 bg-white border-t border-slate-100">
                    <p className="text-xs text-slate-400">
                        Press <kbd className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 font-mono text-[11px] border border-slate-200">Esc</kbd> to close
                    </p>
                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={handleCopy}
                            className="px-4 py-2 text-xs font-semibold rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 transition-colors"
                        >
                            {copied ? 'Copied to Clipboard!' : 'Copy Full Content'}
                        </button>
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 text-xs font-semibold rounded-xl bg-slate-900 hover:bg-slate-800 text-white shadow-sm transition-colors"
                        >
                            Close
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
