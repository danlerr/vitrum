/** An option of a segmented control. */
type Option<T extends string> = {
    value: T
    label: string
}

type Props<T extends string> = {
    options: Option<T>[]
    value: T
    onChange: (value: T) => void
    label: string
    className?: string
}

/**
 * A row of buttons to choose one option among a few, e.g. the instance source (Benchmark / Upload).
 * It keeps no state: the parent passes the selected `value` and receives the user's choice in `onChange`.
 */
export default function SegmentedControl<T extends string>({ options, value, onChange, label, className = "" }: Props<T>) {
    return (
        <div role="group" aria-label={label} className={`inline-flex rounded-md bg-background p-0.5 ${className}`}>
            {options.map((option) => (
                <button
                    key={option.value}
                    type="button"
                    aria-pressed={option.value === value}
                    onClick={() => onChange(option.value)}
                    className="rounded px-3 py-1.5 text-sm font-medium text-muted hover:text-ink
                               aria-pressed:bg-surface aria-pressed:text-ink aria-pressed:shadow-sm"
                >
                    {option.label}
                </button>
            ))}
        </div>
    )
}
