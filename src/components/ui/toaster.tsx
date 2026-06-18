import { Toaster as SonnerToaster } from "sonner"

export function Toaster() {
  return (
    <SonnerToaster
      position="bottom-right"
      toastOptions={{
        style: {
          background: "var(--surface-strong)",
          border: "1px solid var(--line)",
          color: "var(--sea-ink)",
          borderRadius: "0.85rem",
        },
      }}
    />
  )
}
