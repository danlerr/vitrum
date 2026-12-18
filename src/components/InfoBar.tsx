type Step = "load" | "validation" | "replay"

const STEPS: { value: Step; label: string }[] = [
    { value: "load", label: "Load" },
    { value: "validation", label: "Validation" },
    { value: "replay", label: "Replay" },
]

type Props = {
    /** Name of the map file shown in the preview, e.g. "Berlin_1_256.map". */
    mapName: string
    /** The step the user is in, highlighted in the list. */
    step: Step
}

/** The bar above the map: the name of the map and the three steps of the analysis. */
export default function InfoBar({ mapName, step }: Props) {
    return (
        <div className="flex h-11 shrink-0 items-center gap-4 border-b border-border bg-surface px-4">
            <p className="flex items-baseline gap-2">
                <span className="text-sm font-semibold">Map preview</span>
                <span className="font-mono text-xs text-muted">{mapName}</span>
            </p>

            <ol aria-label="Steps" className="flex items-center gap-1 text-sm">
                {STEPS.map(({ value, label }, index) => {
                    const active = value === step
                    return (
                        <li key={value} className="flex items-center gap-1">
                            {index > 0 && (
                                <svg
                                    aria-hidden="true"
                                    viewBox="0 0 16 16"
                                    className="size-4 fill-none stroke-muted stroke-2"
                                >
                                    <path d="M6 4l4 4-4 4" strokeLinecap="round" strokeLinejoin="round" />
                                </svg>
                            )}
                            <span
                                aria-current={active ? "step" : undefined}
                                className={`flex items-center gap-1.5 rounded-md px-2 py-1 ${
                                    active ? "bg-brand-subtle text-brand" : "text-muted"
                                }`}
                            >
                                <span
                                    className={`flex size-4.5 items-center justify-center rounded-full text-[11px] ${
                                        active ? "bg-brand text-surface" : "border border-muted"
                                    }`}
                                >
                                    {index + 1}
                                </span>
                                {label}
                            </span>
                        </li>
                    )
                })}
            </ol>
        </div>
    )
}
