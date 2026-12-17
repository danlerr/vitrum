type Props = {
    /** The selected option, shown in the field. */
    value: string
    /** Extra information shown on the right, e.g. the size of the map. */
    detail?: string
    /** What the choice is about, read by screen readers (e.g. "Map"). */
    label: string
    className?: string
}

/**
 * A field to choose one option from a list, e.g. the benchmark map.
 * For now it is only the closed field: it does not open and cannot change the value.
 */
export default function Dropdown({ value, detail, label, className = "" }: Props) {
    return (
        <button
            type="button"
            aria-label={`${label}: ${value}`}
            className={`flex h-9 w-full items-center gap-2 rounded-md border border-border bg-surface
                  px-3 text-sm text-ink ${className}`}
        >
            <span className="min-w-0 flex-1 truncate text-left">{value}</span>
            {detail && <span className="font-mono text-xs text-muted">{detail}</span>}
            <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4 shrink-0 fill-none stroke-current stroke-2">
                <path d="M4 6l4 4 4-4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
        </button>
    )
}
