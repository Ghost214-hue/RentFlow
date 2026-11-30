import { useRef, useState, type DragEvent } from 'react';

interface DocumentUploadBoxProps {
    label: string;
    promptText: string;
    sublabel?: string;
    accept?: string;
    value?: File | string | null;
    onChange?: (file: File | null) => void;
    disabled?: boolean;
}

export function DocumentUploadBox({
    label,
    promptText,
    sublabel,
    accept = '.pdf,.png,.jpg,.jpeg',
    value,
    onChange,
    disabled = false,
}: DocumentUploadBoxProps) {
    const inputRef = useRef<HTMLInputElement>(null);
    const [isDragging, setIsDragging] = useState(false);

    const fileName = value instanceof File ? value.name : typeof value === 'string' && value ? value.split('/').pop() : null;
    const fileSize = value instanceof File ? `${(value.size / 1024).toFixed(0)} KB` : null;

    const handleBoxClick = () => {
        if (!disabled && inputRef.current) {
            inputRef.current.click();
        }
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0] ?? null;
        onChange?.(file);
    };

    const handleRemove = (e: React.MouseEvent) => {
        e.stopPropagation();
        if (inputRef.current) inputRef.current.value = '';
        onChange?.(null);
    };

    const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        if (!disabled) setIsDragging(true);
    };

    const handleDragLeave = () => {
        setIsDragging(false);
    };

    const handleDrop = (e: DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setIsDragging(false);
        if (disabled) return;
        const file = e.dataTransfer.files?.[0] ?? null;
        if (file) {
            onChange?.(file);
        }
    };

    return (
        <div className="w-full">
            <div className="flex items-center justify-between mb-1.5">
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200">
                    {label}
                </label>
                {sublabel && (
                    <span className="text-xs text-slate-400 dark:text-slate-500">{sublabel}</span>
                )}
            </div>

            <input
                ref={inputRef}
                type="file"
                accept={accept}
                onChange={handleFileChange}
                disabled={disabled}
                className="hidden"
                aria-label={label}
            />

            <div
                onClick={handleBoxClick}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleBoxClick();
                    }
                }}
                className={`group relative flex min-h-[92px] w-full cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-3 text-center transition-all duration-200 ${
                    isDragging
                        ? 'border-emerald-500 bg-emerald-50/70 dark:bg-emerald-950/40'
                        : fileName
                            ? 'border-emerald-400 bg-emerald-50/40 dark:border-emerald-600/60 dark:bg-emerald-950/20'
                            : 'border-emerald-200/90 bg-white/70 hover:border-emerald-400 hover:bg-white dark:border-emerald-800/40 dark:bg-slate-800/50 dark:hover:border-emerald-600 dark:hover:bg-slate-800'
                } ${disabled ? 'opacity-60 cursor-not-allowed' : ''}`}
            >
                {fileName ? (
                    <div className="flex w-full items-center justify-between gap-2 px-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400">
                                <i className="fas fa-file-circle-check text-base" aria-hidden="true" />
                            </span>
                            <div className="min-w-0 text-left">
                                <p className="truncate text-xs font-bold text-slate-800 dark:text-slate-100">{fileName}</p>
                                {fileSize && <p className="text-[11px] text-slate-400 dark:text-slate-500">{fileSize}</p>}
                            </div>
                        </div>
                        <button
                            type="button"
                            onClick={handleRemove}
                            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40 transition-colors"
                            title="Remove file"
                            aria-label="Remove uploaded file"
                        >
                            <i className="fas fa-times text-xs" aria-hidden="true" />
                        </button>
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center gap-1">
                        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-400 transition-colors group-hover:bg-emerald-100 group-hover:text-emerald-600 dark:bg-slate-700/60 dark:text-slate-300 dark:group-hover:bg-emerald-950/60 dark:group-hover:text-emerald-400">
                            <i className="fas fa-cloud-arrow-up text-sm" aria-hidden="true" />
                        </span>
                        <span className="text-xs font-semibold text-slate-600 transition-colors group-hover:text-emerald-700 dark:text-slate-300 dark:group-hover:text-emerald-300">
                            {promptText}
                        </span>
                    </div>
                )}
            </div>
        </div>
    );
}
export default DocumentUploadBox;
