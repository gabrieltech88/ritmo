import { useRef, useState } from "react"
import type { CSSProperties, FormEvent } from "react"
import { flushSync } from "react-dom"
import { IoBookOutline, IoBriefcaseOutline, IoCheckmark, IoChevronDown, IoChevronForward, IoClose, IoPause, IoPersonOutline, IoSearch } from "react-icons/io5"
import AddButton from "@/components/AddButton/AddButton"
import TodaysDate from "@/utils/formatDate"
import CategoryCard from "./components/CategoryCard"
import { categories, loadHomeTasks, statusLabels } from "./homeMock"
import type { CategoryId, HomeTask } from "./homeMock"
import styles from "./Home.module.css"

const icons = { work: IoBriefcaseOutline, study: IoBookOutline, personal: IoPersonOutline }

function normalize(value: string) {
    return value.trim().toLocaleLowerCase("pt-BR").normalize("NFD").replace(/\p{Diacritic}/gu, "")
}

export default function Home() {
    const [tasks, setTasks] = useState(loadHomeTasks)
    const [expanded, setExpanded] = useState<Record<CategoryId, boolean>>({ work: true, study: true, personal: false })
    const [searching, setSearching] = useState(false)
    const [query, setQuery] = useState("")
    const [panel, setPanel] = useState<"add" | "progress" | number>("add")
    const dialog = useRef<HTMLDialogElement>(null)
    const searchButton = useRef<HTMLButtonElement>(null)
    const done = tasks.filter(task => task.status === "completed").length
    const progress = tasks.length ? Math.round(done / tasks.length * 100) : 0
    const term = normalize(query)
    const selected = tasks.find(task => task.id === panel)
    const groups = categories.map(category => {
        const items = tasks.filter(task => task.category === category.id)
        return {
            ...category,
            items,
            done: items.filter(task => task.status === "completed").length,
            visible: items.filter(task => normalize(`${task.title} ${category.name}`).includes(term)),
        }
    })

    function toggleTask(task: HomeTask) {
        setTasks(current => current.map(item => item.id !== task.id || item.status === "closed" ? item
            : { ...item, status: item.status === "completed" ? "todo" : "completed" }))
    }

    function openPanel(next: typeof panel) {
        flushSync(() => setPanel(next))
        dialog.current?.showModal()
        if (next === "add") dialog.current?.querySelector("input")?.focus()
    }

    function addTask(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        const form = event.currentTarget
        const data = new FormData(form)
        const title = String(data.get("title") ?? "").trim()
        const category = categories.find(item => item.id === data.get("category"))
        if (!title || !category) {
            const input = form.elements.namedItem("title")
            if (input instanceof HTMLInputElement) {
                input.setCustomValidity("Digite um título para a tarefa.")
                input.reportValidity()
            }
            return
        }
        setTasks(current => [...current, {
            id: Math.max(0, ...current.map(task => task.id)) + 1,
            title,
            category: category.id,
            status: "todo",
        }])
        setExpanded(current => ({ ...current, [category.id]: true }))
        setQuery("")
        form.reset()
        dialog.current?.close()
    }

    function goToCategory(id: CategoryId) {
        flushSync(() => {
            setQuery("")
            setExpanded(current => ({ ...current, [id]: true }))
        })
        document.getElementById(`heading-${id}`)?.focus({ preventScroll: true })
        document.getElementById(`category-${id}`)?.scrollIntoView({ block: "nearest" })
    }

    return (
        <main className={styles.homePage}>
            <header className={styles.header}>
                <div><h1>Hoje</h1><TodaysDate /></div>
                <div className={styles.actions}>
                    <button ref={searchButton} type="button" className={styles.iconButton} aria-label={searching ? "Fechar busca" : "Buscar tarefas"}
                        aria-expanded={searching} onClick={() => { setSearching(!searching); setQuery("") }}>
                        {searching ? <IoClose size={23} /> : <IoSearch size={23} />}
                    </button>
                    <AddButton onClick={() => openPanel("add")} />
                </div>
            </header>

            {searching && <input className={styles.input} type="search" aria-label="Buscar tarefas de hoje"
                placeholder="Buscar tarefas de hoje" autoFocus value={query} onChange={event => setQuery(event.target.value)}
                onKeyDown={event => {
                    if (event.key === "Escape") {
                        setSearching(false)
                        setQuery("")
                        searchButton.current?.focus()
                    }
                }} />}

            <section className={styles.dashboard} aria-label="Resumo do dia">
                <button type="button" className={styles.progress} onClick={() => openPanel("progress")}>
                    <span className={styles.ring} style={{ "--progress": `${progress}%` } as CSSProperties} aria-hidden="true">{progress}%</span>
                    <span className={styles.progressText}>
                        <strong>Progresso do dia</strong>
                        <small aria-live="polite">{done} de {tasks.length} {tasks.length === 1 ? "tarefa concluída" : "tarefas concluídas"}</small>
                    </span>
                    <IoChevronForward aria-hidden="true" />
                </button>

                <div className={styles.cards}>
                    {groups.map(group => {
                        const Icon = icons[group.id]
                        return <CategoryCard key={group.id} category={group.name} done={group.done} total={group.items.length}
                            icon={<Icon size={20} />} onClick={() => goToCategory(group.id)} />
                    })}
                </div>
            </section>

            <div className={styles.groups}>
                {groups.map(group => {
                    const Icon = icons[group.id]
                    const open = Boolean(term) || expanded[group.id]
                    return <section id={`category-${group.id}`} key={group.id}
                        aria-labelledby={`heading-${group.id}`} hidden={Boolean(term) && !group.visible.length}>
                        <h2>
                            <button id={`heading-${group.id}`} type="button" className={styles.groupHeading} aria-expanded={open}
                                aria-controls={`tasks-${group.id}`} aria-disabled={term ? true : undefined}
                                onClick={() => !term && setExpanded(current => ({ ...current, [group.id]: !current[group.id] }))}>
                                <Icon size={22} aria-hidden="true" />
                                <strong>{group.name}</strong>
                                <small>{group.visible.length} {group.visible.length === 1 ? "tarefa" : "tarefas"}</small>
                                <IoChevronDown className={styles.chevron} aria-hidden="true" />
                            </button>
                        </h2>
                        <ul id={`tasks-${group.id}`} className={styles.taskList} hidden={!open}>
                            {group.visible.length === 0 && <li className={styles.empty}>Nenhuma tarefa nesta categoria.</li>}
                            {group.visible.map(task => <li key={task.id} className={styles.taskRow}>
                                <button type="button" className={styles.taskToggle} disabled={task.status === "closed"}
                                    aria-label={`Concluir: ${task.title}`} aria-pressed={task.status === "completed"}
                                    onClick={() => toggleTask(task)}>
                                    <span className={styles.marker} aria-hidden="true">
                                        {task.status === "completed" && <IoCheckmark />}
                                        {task.status === "closed" && <IoPause />}
                                    </span>
                                </button>
                                <button type="button" className={styles.taskDetails} data-status={task.status} onClick={() => openPanel(task.id)}>
                                    <span>{task.title}</span>
                                    <small className={styles.badge}>{statusLabels[task.status]}</small>
                                </button>
                            </li>)}
                        </ul>
                    </section>
                })}
                {term && groups.every(group => !group.visible.length) && <p className={styles.empty} role="status">Nenhuma tarefa encontrada.</p>}
            </div>

            <dialog ref={dialog} className={styles.dialog} aria-labelledby="home-panel-title"
                onClose={() => setPanel("add")}>
                <div className={styles.dialogHeader}>
                    <h2 id="home-panel-title">{panel === "add" ? "Nova tarefa" : panel === "progress" ? "Progresso do dia" : selected?.title}</h2>
                    <button type="button" className={styles.iconButton} aria-label="Fechar" onClick={() => dialog.current?.close()}>
                        <IoClose size={23} />
                    </button>
                </div>
                {panel === "add" && <form className={styles.form} onSubmit={addTask}>
                    <label>Título<input className={styles.input} name="title" required maxLength={120}
                        onInput={event => event.currentTarget.setCustomValidity("")} /></label>
                    <label>Categoria<select className={styles.input} name="category">
                        {categories.map(category => <option key={category.id} value={category.id}>{category.name}</option>)}
                    </select></label>
                    <button type="submit" className={styles.primary}>Criar tarefa</button>
                </form>}
                {panel === "progress" && <ul className={styles.breakdown}>
                    {groups.map(group => <li key={group.id}>{group.name} <span>{group.done} de {group.items.length} concluídas</span></li>)}
                </ul>}
                {selected && <div className={styles.form}>
                    <p>{categories.find(category => category.id === selected.category)?.name} · {statusLabels[selected.status]}</p>
                    {selected.status !== "closed" && <button type="button" className={styles.primary} onClick={() => toggleTask(selected)}>
                        {selected.status === "completed" ? "Marcar como a fazer" : "Concluir tarefa"}
                    </button>}
                </div>}
            </dialog>
        </main>
    )
}
