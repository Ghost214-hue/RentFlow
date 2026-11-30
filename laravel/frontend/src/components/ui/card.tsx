import type { HTMLAttributes, ReactNode } from 'react';
import { Link } from '@inertiajs/react';

function cn(...classes: Array<string | false | null | undefined>) {
    return classes.filter(Boolean).join(' ');
}

export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
    return (
        <div
            className={cn(
                'rounded-[var(--radius-card)] border border-border bg-surface shadow-card backdrop-blur-sm overflow-hidden',
                className,
            )}
            {...props}
        />
    );
}

export function CardHeader({
    className,
    children,
    ...props
}: HTMLAttributes<HTMLDivElement>) {
    return (
        <div className={cn('border-b border-border px-5 py-4 sm:px-6', className)} {...props}>
            {children}
        </div>
    );
}

export function CardBody({
    className,
    children,
    ...props
}: HTMLAttributes<HTMLDivElement>) {
    return (
        <div className={cn('px-5 py-5 sm:px-6', className)} {...props}>
            {children}
        </div>
    );
}

interface StatCardProps extends HTMLAttributes<HTMLDivElement> {
    label: string;
    value: string;
    icon: string;
    tone?: 'primary' | 'success' | 'warning' | 'danger' | 'info' | 'rose';
    subtitle?: string;
    badge?: {
        text: string;
        tone?: 'primary' | 'success' | 'warning' | 'danger' | 'info';
    };
    /** Optional link to navigate when the card is clicked. */
    href?: string;
}

const toneMap: Record<NonNullable<StatCardProps['tone']>, {
    iconBg: string;
    glow: string;
    badgeBg: string;
}> = {
    primary: {
        iconBg: 'bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-blue-500/25',
        glow: 'from-blue-500/10 to-indigo-500/0',
        badgeBg: 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300 border-blue-200/60 dark:border-blue-800/40',
    },
    success: {
        iconBg: 'bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-emerald-500/25',
        glow: 'from-emerald-500/10 to-teal-500/0',
        badgeBg: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border-emerald-200/60 dark:border-emerald-800/40',
    },
    warning: {
        iconBg: 'bg-gradient-to-br from-amber-500 to-orange-500 text-white shadow-amber-500/25',
        glow: 'from-amber-500/10 to-orange-500/0',
        badgeBg: 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300 border-amber-200/60 dark:border-amber-800/40',
    },
    danger: {
        iconBg: 'bg-gradient-to-br from-red-500 to-rose-600 text-white shadow-red-500/25',
        glow: 'from-red-500/10 to-rose-500/0',
        badgeBg: 'bg-red-50 text-red-700 dark:bg-red-950/60 dark:text-red-300 border-red-200/60 dark:border-red-800/40',
    },
    info: {
        iconBg: 'bg-gradient-to-br from-violet-500 to-purple-600 text-white shadow-purple-500/25',
        glow: 'from-violet-500/10 to-purple-500/0',
        badgeBg: 'bg-purple-50 text-purple-700 dark:bg-purple-950/60 dark:text-purple-300 border-purple-200/60 dark:border-purple-800/40',
    },
    rose: {
        iconBg: 'bg-gradient-to-br from-pink-500 to-rose-600 text-white shadow-rose-500/25',
        glow: 'from-pink-500/10 to-rose-500/0',
        badgeBg: 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300 border-rose-200/60 dark:border-rose-800/40',
    },
};

export function StatCard({
    label,
    value,
    icon,
    tone = 'primary',
    subtitle,
    badge,
    className,
    href,
    ...props
}: StatCardProps) {
    const toneConfig = toneMap[tone] ?? toneMap.primary;

    const cardContent = (
        <div className="relative flex items-center justify-between gap-3 sm:gap-4 p-5 min-w-0">
            {/* Ambient hover glow */}
            <div
                className={cn(
                    'pointer-events-none absolute -right-3 -bottom-3 h-28 w-28 rounded-full bg-gradient-to-br opacity-20 blur-2xl transition-opacity duration-300 group-hover:opacity-40',
                    toneConfig.glow,
                )}
                aria-hidden="true"
            />

            <div className="relative z-10 min-w-0 flex-1">
                <div className="flex items-center gap-2">
                    <p className="truncate text-xs font-semibold uppercase tracking-wider text-text-subtle" title={label}>
                        {label}
                    </p>
                    {badge && (
                        <span className={cn('inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold border shrink-0', badge.tone ? (toneMap[badge.tone]?.badgeBg ?? toneConfig.badgeBg) : toneConfig.badgeBg)}>
                            {badge.text}
                        </span>
                    )}
                </div>
                <p className="mt-2 text-2xl font-black tracking-tight text-text sm:text-3xl truncate" title={value}>
                    {value}
                </p>
                {subtitle && (
                    <p className="mt-1 truncate text-xs font-medium text-text-muted" title={subtitle}>
                        {subtitle}
                    </p>
                )}
            </div>

            <div className={cn(
                'relative z-10 flex h-11 w-11 sm:h-12 sm:w-12 shrink-0 items-center justify-center rounded-2xl shadow-lg transition-transform duration-300 group-hover:scale-105',
                toneConfig.iconBg,
            )}>
                <i className={`fas ${icon} text-lg sm:text-xl`} aria-hidden="true" />
            </div>
        </div>
    );

    const cardClass = cn(
        'group relative overflow-hidden rounded-2xl border border-border/80 bg-surface/90 backdrop-blur-md shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:shadow-raised hover:border-primary/40 dark:border-border/40 dark:bg-surface/70',
        className,
    );

    if (!href) {
        return (
            <div className={cardClass} {...props}>
                {cardContent}
            </div>
        );
    }

    return (
        <Link href={href} className={cn('block', cardClass)} {...(props as any)}>
            {cardContent}
        </Link>
    );
}

export function PageHeader({
    title,
    subtitle,
    actions,
    className,
}: {
    title: string;
    subtitle?: string;
    actions?: ReactNode;
    className?: string;
}) {
    return (
        <div className={cn('mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between', className)}>
            <div>
                <h1 className="text-2xl font-bold tracking-tight text-text">{title}</h1>
                {subtitle && <p className="mt-1 text-sm text-text-muted">{subtitle}</p>}
            </div>
            {actions && <div className="flex items-center gap-2">{actions}</div>}
        </div>
    );
}
