import type { ComponentProps } from "react";

const variants = {
    primary: "border-brand bg-brand text-white hover:bg-brand/90",
    secondary: "border-border bg-surface text-ink hover:bg-background",
}

type Props = ComponentProps<"button"> & {
    variant?: keyof typeof variants
}

/**
 * A button. Accepts every prop of the native <button> (onClick, disabled, etc..).
 */
export default function Button({ children, variant = "primary", type = "button", className = "", ...rest }: Props){
    return(
        <button
            type={type}
            className={`rounded-md border px-4 py-2.5 text-sm font-medium
                  disabled:cursor-not-allowed disabled:opacity-50
                  ${variants[variant]} ${className}`}
            {...rest}
        >
            {children}
        </button>
    )
}