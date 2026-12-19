import Button from "./Button"

type Props = {
    accept: string
    label: string
    onFile: (file: File) => void
    className?: string
}

/**
 * An area where the user drops a file, or chooses it with a button, e.g. the solution (.json).
 */
export default function Dropzone({ accept, label, className = "" }: Props) {
    return (
        <div
            className={`flex items-center gap-3 rounded-lg border-2 border-dashed border-brand
                        bg-brand-subtle px-4 py-6 ${className}`}
        >
            <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-surface text-brand">
                <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4.5 fill-none stroke-current stroke-[1.5]">
                    <path
                        d="M8 10V2.5M5 5.5l3-3 3 3M2.5 10v2A1.5 1.5 0 0 0 4 13.5h8a1.5 1.5 0 0 0 1.5-1.5v-2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />
                </svg>
            </div>
            <p className="min-w-0 flex-1 text-sm text-ink">
                {label} <span className="text-muted">or</span>
            </p>
            <Button variant="secondary" className="shrink-0">
                Choose {accept} file
            </Button>
        </div>
    )
}
