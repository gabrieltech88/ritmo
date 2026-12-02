import { useRef, useState } from "react"
import { IoArrowBack, IoArrowUp, IoCalendarOutline, IoCheckmark, IoChevronForward, IoClose, IoPause, IoRepeat, IoSearch, IoTimeOutline } from "react-icons/io5"
import { categories, statusLabels } from "../homeMock"
import type { HomeTask } from "../homeMock"
import { formatTaskDate, recurrences } from "../taskSchedule"
import styles from "./HomeInteraction.module.css"

interface TaskSearchProps {
    tasks: HomeTask[]
    today: string
    recent: string[]
    onRemember: (query: string) => void
    onClearRecent: () => void
    onBack: () => void
    onOpen: (id: number) => void
    onToggle: (task: HomeTask) => void
}

function normalize(value: string) {
    return value.trim().toLocaleLowerCase("pt-BR").normalize("NFD").replace(/\p{Diacritic}/gu, "")
}

export default function TaskSearch({ tasks, today, recent, onRemember, onClearRecent, onBack, onOpen, onToggle }: TaskSearchProps) {
    const [query, setQuery] = useState("")
    const input = useRef<HTMLInputElement>(null)
    const term = normalize(query)
    const results = tasks.flatMap(task => {
        const category = categories.find(item => item.id === task.category)?.name ?? ""
        const text = normalize(`${task.title} ${category} ${task.notes ?? ""}`)
        return term && term.split(/\s+/).every(word => text.includes(word)) ? [{ task, category }] : []
    })

    return (
        <main className={styles.screen}>
            <header className={styles.searchHeader}>
                <button type="button" className={styles.iconButton} aria-label="Voltar para Hoje" onClick={() => {
                    if (term) onRemember(query.trim())
                    onBack()
                }}>
                    <IoArrowBack size={22} aria-hidden="true" />
                </button>
                <div>
                    <h1 tabIndex={-1}>Pesquisar</h1>
                    <p>Encontre suas tarefas em um só lugar.</p>
                </div>
            </header>
            <form className={styles.searchBox} role="search" onSubmit={event => {
                event.preventDefault()
                if (term) onRemember(query.trim())
                input.current?.blur()
            }}>
                <IoSearch size={21} aria-hidden="true" />
                <input ref={input} type="search" aria-label="Buscar tarefas" placeholder="Buscar tarefas..."
                    value={query} enterKeyHint="search" onChange={event => setQuery(event.target.value)} />
                {query && <button type="button" className={styles.iconButton} aria-label="Limpar busca" onClick={() => {
                    setQuery("")
                    input.current?.focus()
                }}><IoClose aria-hidden="true" /></button>}
            </form>

            {!term ? <>
                {recent.length > 0 && <section aria-labelledby="search-recent-title">
                    <div className={styles.sectionHeader}>
                        <h2 id="search-recent-title">Recentes</h2>
                        <button type="button" onClick={onClearRecent}>Limpar</button>
                    </div>
                    <ul className={styles.recent}>
                        {recent.map(item => <li key={item}>
                            <button type="button" onClick={() => { setQuery(item); onRemember(item) }}>
                                <span className={styles.historyIcon}><IoTimeOutline size={18} aria-hidden="true" /></span>
                                <span className={styles.recentLabel}>{item}<IoArrowUp aria-hidden="true" /></span>
                            </button>
                        </li>)}
                    </ul>
                </section>}
                <div className={styles.searchEmpty}>
                    <span><IoSearch size={25} aria-hidden="true" /></span>
                    <h2>O que você procura?</h2>
                    <p>Busque pelo nome, categoria<br /> ou anotações de uma tarefa.</p>
                </div>
            </> : <section aria-labelledby="search-results-title">
                <div className={styles.sectionHeader}>
                    <h2 id="search-results-title">Resultados</h2>
                    <p role="status">{results.length} {results.length === 1 ? "tarefa" : "tarefas"}</p>
                </div>
                {results.length ? <>
                    <ul className={styles.results}>
                        {results.map(({ task, category }) => <li key={task.id} className={styles.result} data-status={task.status}>
                            <button type="button" className={styles.resultToggle} disabled={task.status === "closed"}
                                aria-pressed={task.status === "completed"} aria-label={`Concluir: ${task.title}`}
                                onClick={() => onToggle(task)}>
                                <span aria-hidden="true">
                                    {task.status === "completed" && <IoCheckmark />}
                                    {task.status === "closed" && <IoPause />}
                                </span>
                            </button>
                            <button type="button" className={styles.resultDetails} onClick={() => {
                                onRemember(query.trim())
                                onOpen(task.id)
                            }}>
                                <strong>{task.title}</strong>
                                <span className={styles.metadata}>
                                    <span className={styles.resultCategory}>{category}</span>
                                    <span><IoCalendarOutline aria-hidden="true" />{formatTaskDate(task.date ?? today, today)}</span>
                                    {task.recurrence && <span title={recurrences.find(item => item.id === task.recurrence)?.label}>
                                        <IoRepeat aria-label="Recorrente" />
                                    </span>}
                                </span>
                                <small>{statusLabels[task.status]}</small>
                                <IoChevronForward className={styles.resultArrow} aria-hidden="true" />
                            </button>
                        </li>)}
                    </ul>
                    <p className={styles.end}>Você chegou ao fim dos resultados.</p>
                </> : <div className={styles.searchEmpty}>
                    <span><IoSearch size={25} aria-hidden="true" /></span>
                    <h2>Nenhuma tarefa encontrada</h2>
                    <p>Tente outro nome, categoria ou anotação.</p>
                </div>}
            </section>}
        </main>
    )
}
