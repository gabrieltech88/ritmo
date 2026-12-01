export const categories = [
    { id: "work", name: "Trabalho" },
    { id: "study", name: "Estudos" },
    { id: "personal", name: "Pessoal" },
] as const

export type CategoryId = typeof categories[number]["id"]
export type TaskStatus = "todo" | "completed" | "closed"

export interface HomeTask {
    id: number
    title: string
    category: CategoryId
    status: TaskStatus
}

export const statusLabels: Record<TaskStatus, string> = {
    todo: "A fazer",
    completed: "Concluída",
    closed: "Encerrada",
}

export function loadHomeTasks(): HomeTask[] {
    return [
        { id: 1, title: "Responder e-mails", category: "work", status: "todo" },
        { id: 2, title: "Finalizar relatório", category: "work", status: "completed" },
        { id: 3, title: "Reunião de alinhamento", category: "work", status: "closed" },
        { id: 4, title: "Revisar anotações", category: "study", status: "todo" },
        { id: 5, title: "Resolver exercícios", category: "study", status: "completed" },
        { id: 6, title: "Organizar a semana", category: "personal", status: "completed" },
    ]
}
