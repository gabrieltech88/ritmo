export const recurrences = [
    { id: "daily", label: "Diária" },
    { id: "weekdays", label: "Dias úteis" },
    { id: "weekly", label: "Semanal" },
    { id: "monthly", label: "Mensal" },
] as const

export type Recurrence = typeof recurrences[number]["id"]

export function localDateKey(date = new Date()) {
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, "0")
    const day = String(date.getDate()).padStart(2, "0")
    return `${year}-${month}-${day}`
}

export function formatTaskDate(value: string, today: string) {
    if (value === today) return "Hoje"
    const tomorrow = new Date(`${today}T12:00:00`)
    tomorrow.setDate(tomorrow.getDate() + 1)
    if (value === localDateKey(tomorrow)) return "Amanhã"
    const date = new Date(`${value}T12:00:00`)
    return Intl.DateTimeFormat("pt-BR", {
        day: "numeric", month: "short",
        year: value.slice(0, 4) === today.slice(0, 4) ? undefined : "numeric",
    }).format(date).replaceAll(".", "")
}
