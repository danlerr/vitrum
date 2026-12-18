const REPOSITORY = "https://github.com/danlerr/vitrum"

export default function Footer() {
    return (
        <footer className="flex h-8 shrink-0 items-center justify-between border-t border-border bg-surface px-4 text-xs text-muted">
            <p className="flex gap-2">
                <span className="text-ink">Vitrum</span>
                <span aria-hidden="true">/</span>
                <span>Validation runs entirely in your browser</span>
            </p>
            <nav aria-label="Project links" className="flex gap-4">
                <a href={REPOSITORY} target="_blank" rel="noreferrer" className="hover:text-ink">
                    GitHub
                </a>
                <a href={`${REPOSITORY}/issues`} target="_blank" rel="noreferrer" className="hover:text-ink">
                    Report an issue
                </a>
            </nav>
        </footer>
    )
}
