
export default function Header() {
    return (
        <header className="flex h-12 shrink-0 items-center gap-2 border-b border-border bg-surface px-4">
            <button
                type="button"
                aria-label="Menu"
                className="flex size-8 items-center justify-center rounded-md text-muted hover:bg-background hover:text-ink"
            >
                <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4 fill-none stroke-current stroke-[1.5]">
                    <path d="M3 4h10M3 8h10M3 12h10" strokeLinecap="round" />
                </svg>
            </button>
            <img src="/logo.svg" alt="Vitrum" className="size-8" />
        </header>
    )
}
