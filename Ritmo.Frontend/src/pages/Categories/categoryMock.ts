import type { TaskStatus } from "../Home/homeMock"

export type CategoryIcon = "book" | "work" | "person" | "heart" | "time" | "layers"

export interface Category {
    id: string
    name: string
    icon: CategoryIcon
}

export interface CategoryTask {
    id: number
    categoryId: string
    title: string
    status: TaskStatus
}

export const routineFrequencies = [
    { id: "daily", label: "Todos os dias" },
    { id: "weekdays", label: "Dias úteis" },
    { id: "weekly", label: "Semanal" },
    { id: "monthly", label: "Mensal" },
] as const

export type RoutineFrequency = typeof routineFrequencies[number]["id"]

export interface Routine {
    taskId: number
    frequency: RoutineFrequency
}

function loadCategories(): Category[] {
    return [
        { id: "study", name: "Estudos", icon: "book" },
        { id: "work", name: "Trabalho", icon: "work" },
        { id: "personal", name: "Pessoal", icon: "person" },
        { id: "health", name: "Saúde", icon: "heart" },
    ]
}

function loadCategoryTasks(): CategoryTask[] {
    return [
        { id: 1, categoryId: "study", title: "Revisar anotações", status: "todo" },
        { id: 2, categoryId: "work", title: "Responder e-mails", status: "todo" },
        { id: 3, categoryId: "personal", title: "Ler 10 páginas", status: "todo" },
        { id: 4, categoryId: "personal", title: "Organizar o dia", status: "completed" },
        { id: 5, categoryId: "health", title: "Fazer caminhada", status: "completed" },
    ]
}

function loadRoutines(): Routine[] {
    return [
        { taskId: 3, frequency: "daily" },
        { taskId: 4, frequency: "daily" },
    ]
}

let snapshot = {
    categories: loadCategories(),
    tasks: loadCategoryTasks(),
    routines: loadRoutines(),
}

const listeners = new Set<() => void>()

export function getCategoryData() {
    return snapshot
}

export function subscribeToCategoryData(listener: () => void) {
    listeners.add(listener)
    return () => { listeners.delete(listener) }
}

export function updateCategoryData(update: (current: typeof snapshot) => Partial<typeof snapshot>) {
    snapshot = { ...snapshot, ...update(snapshot) }
    listeners.forEach(listener => listener())
}
