import { useEffect, useRef, useState } from "react"

/** An option of a dropdown. */
type Option<T extends string> = {
    value: T
    label: string
}

type Props<T extends string> = {
    options: readonly Option<T>[]
    value: T
    onChange: (value: T) => void
    /** Extra information shown in the field, on the right (e.g. the size of the map). */
    detail?: string
    /** What the choice is about, read by screen readers (e.g. "Map"). */
    label: string
    className?: string
}

/**
 * A field to choose one option from a list, e.g. the benchmark map or scenario.
 * The parent owns the chosen value; the dropdown only knows whether its list is open.
 */
export default function Dropdown<T extends string>({
    options,
    value,
    onChange,
    detail,
    label,
    className = "",
}: Props<T>) {
    const [isOpen, setIsOpen] = useState(false)
    // The <div> of THIS dropdown: a click is "outside" when the div does not contain it.
    const divEl = useRef<HTMLDivElement>(null)
    //useEffect to close the dropdown when it is open andthe user clicks outside it 
    useEffect(() => {
        if (!isOpen) return // closed: there is nothing to close, so nothing to listen to

        const handler = (event: MouseEvent) => {
            if (!divEl.current) return // the dropdown is no longer on the screen
            if (!divEl.current.contains(event.target as Node)) setIsOpen(false)
        }

        // true = capture phase: this runs before React's onClick handlers,
        // while the element that was clicked is surely still in the page.
        document.addEventListener("click", handler, true)

        // The cleanup removes exactly what was added: same type, same function, same `true`.
        // It runs when the list closes (isOpen changes) and when the dropdown leaves the page.
        return () => document.removeEventListener("click", handler, true)
    }, [isOpen])


    //event handler for the click on the dropdown
    const handleClick = () => {
        setIsOpen((current) => !current)
    }
    //evemt handler for the selection of an element on a dropdown. It calls the function passed as prop from LoadPanel
    const handleOptionClick = (option: Option<T>) => {
        setIsOpen(false)
        onChange(option.value)
    }

    const selected = options.find((option) => option.value === value)

    const renderedOptions = options.map((option) => (
        <li key={option.value}>
            <button
                type="button"
                onClick={() => handleOptionClick(option)}
                className={`w-full truncate rounded px-2 py-1.5 text-left hover:bg-background ${
                    option.value === value ? "font-medium text-brand" : ""
                }`}
            >
                {option.label}
            </button>
        </li>
    ))

    return (
        <div ref={divEl} className={`relative w-full ${className}`}>
            <button
                type="button"
                aria-label={`${label}: ${selected?.label ?? value}`}
                aria-expanded={isOpen}
                onClick={handleClick}
                className="flex h-9 w-full items-center gap-2 rounded-md border border-border bg-surface
                           px-3 text-sm text-ink"
            >
                <span className="min-w-0 flex-1 truncate text-left">{selected?.label ?? value}</span>
                {detail && <span className="font-mono text-xs text-muted">{detail}</span>}
                <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4 shrink-0 fill-none stroke-current stroke-2">
                    <path d="M4 6l4 4 4-4" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
            </button>

            {isOpen && (
                <ul
                    className="absolute top-full z-10 mt-1 max-h-60 w-full overflow-y-auto rounded-md border
                               border-border bg-surface p-1 text-sm shadow-sm"
                >
                    {renderedOptions}
                </ul>
            )}
        </div>
    )
}
