import { useEffect, useRef, useState } from "react"
import type { CSSProperties } from "react"
import { flushSync } from "react-dom"
import { useLocation, useMatch, useNavigate } from "react-router"
import { IoBookOutline, IoBriefcaseOutline, IoCheckmark, IoChevronDown, IoChevronForward, IoClose, IoPause, IoPersonOutline, IoSearch } from "react-icons/io5"
import AddButton from "@/components/AddButton/AddButton"
import TodaysDate from "@/utils/formatDate"
import CategoryCard from "./components/CategoryCard"
import { categories, loadHomeTasks, mockRecentSearches, statusLabels } from "./homeMock"
import type { CategoryId, HomeTask } from "./homeMock"
import NewTask from "./components/NewTask"
import TaskSearch from "./components/TaskSearch"
import { formatTaskDate, localDateKey, recurrences } from "./taskSchedule"
import styles from "./Home.module.css"

const icons = { work: IoBriefcaseOutline, study: IoBookOutline, personal: IoPersonOutline }

export default function Home() {
    const [tasks, setTasks] = useState(loadHomeTasks)
    const [expanded, setExpanded] = useState<Record<CategoryId, boolean>>({ work: true, study: true, personal: false })
    const [recent, setRecent] = useState(mockRecentSearches)
    const [panel, setPanel] = useState<"progress" | number>("progress")
    const location = useLocation()
    const navigate = useNavigate()
    const searchView = useMatch("/pesquisar")
    const newTaskView = useMatch("/tarefas/nova")
    const view = searchView ? "search" : newTaskView ? "new" : "home"
    const today = localDateKey()
    const todayTasks = tasks.filter(task => !task.date || task.date === today)
    const dialog = useRef<HTMLDialogElement>(null)
    const mainView = useRef<HTMLDivElement>(null)
    const done = todayTasks.filter(task => task.status === "completed").length
    const progress = todayTasks.length ? Math.round(done / todayTasks.length * 100) : 0

    useEffect(() => {
        window.scrollTo(0, 0)
        mainView.current?.querySelector("h1")?.focus({ preventScroll: true })
    }, [view])
    const selected = tasks.find(task => task.id === panel)
    const groups = categories.map(category => {
        const items = todayTasks.filter(task => task.category === category.id)
        return {
            ...category,
            items,
            done: items.filter(task => task.status === "completed").length,
        }
    })

    function toggleTask(task: HomeTask) {
        setTasks(current => current.map(item => item.id !== task.id || item.status === "closed" ? item
            : { ...item, status: item.status === "completed" ? "todo" : "completed" }))
    }

    function openPanel(next: typeof panel) {
        flushSync(() => setPanel(next))
        dialog.current?.showModal()
    }

    function backToHome() {
        if (location.state?.fromHome) void navigate(-1)
        else void navigate("/", { replace: true })
    }

    function addTask(task: Omit<HomeTask, "id" | "status">) {
        setTasks(current => [...current, {
            ...task,
            id: Math.max(0, ...current.map(item => item.id)) + 1,
            status: "todo",
        }])
        setExpanded(current => ({ ...current, [task.category]: true }))
        backToHome()
    }

    function remember(query: string) {
        setRecent(current => [query, ...current.filter(item =>
            item.localeCompare(query, "pt-BR", { sensitivity: "base" }) !== 0)].slice(0, 3))
    }

    function goToCategory(id: CategoryId) {
        flushSync(() => {
            setExpanded(current => ({ ...current, [id]: true }))
        })
        document.getElementById(`heading-${id}`)?.focus({ preventScroll: true })
        document.getElementById(`category-${id}`)?.scrollIntoView({ block: "nearest" })
    }

    return (
        <div ref={mainView}>
            {view === "search" ? <TaskSearch tasks={tasks} today={today} recent={recent} onRemember={remember}
                onClearRecent={() => setRecent([])} onBack={backToHome} onOpen={openPanel} onToggle={toggleTask} />
                : view === "new" ? <NewTask today={today} onBack={backToHome} onSave={addTask} />
                    : homeScreen()}
            {detailsDialog()}
        </div>
    )

    function homeScreen() {
        return <main className={styles.homePage}>
            <header className={styles.header}>
                <div><h1 tabIndex={-1}>Hoje</h1><TodaysDate /></div>
                <div className={styles.actions}>
                    <button type="button" className={styles.iconButton} aria-label="Buscar tarefas"
                        onClick={() => void navigate("/pesquisar", { state: { fromHome: true } })}>
                        <IoSearch size={23} aria-hidden="true" />
                    </button>
                    <AddButton onClick={() => void navigate("/tarefas/nova", { state: { fromHome: true } })} />
                </div>
            </header>

            <section className={styles.dashboard} aria-label="Resumo do dia">
                <button type="button" className={styles.progress} onClick={() => openPanel("progress")}>
                    <span className={styles.ring} style={{ "--progress": `${progress}%` } as CSSProperties} aria-hidden="true">{progress}%</span>
                    <span className={styles.progressText}>
                        <strong>Progresso do dia</strong>
                        <small aria-live="polite">{done} de {todayTasks.length} {todayTasks.length === 1 ? "tarefa concluída" : "tarefas concluídas"}</small>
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
                    const open = expanded[group.id]
                    return <section id={`category-${group.id}`} key={group.id}
                        aria-labelledby={`heading-${group.id}`}>
                        <h2>
                            <button id={`heading-${group.id}`} type="button" className={styles.groupHeading} aria-expanded={open}
                                aria-controls={`tasks-${group.id}`}
                                onClick={() => setExpanded(current => ({ ...current, [group.id]: !current[group.id] }))}>
                                <Icon size={22} aria-hidden="true" />
                                <strong>{group.name}</strong>
                                <small>{group.items.length} {group.items.length === 1 ? "tarefa" : "tarefas"}</small>
                                <IoChevronDown className={styles.chevron} aria-hidden="true" />
                            </button>
                        </h2>
                        <ul id={`tasks-${group.id}`} className={styles.taskList} hidden={!open}>
                            {group.items.length === 0 && <li className={styles.empty}>Nenhuma tarefa nesta categoria.</li>}
                            {group.items.map(task => <li key={task.id} className={styles.taskRow}>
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
            </div>

        </main>
    }

    function detailsDialog() {
        return <dialog ref={dialog} className={styles.dialog} aria-labelledby="home-panel-title">
                <div className={styles.dialogHeader}>
                    <h2 id="home-panel-title">{panel === "progress" ? "Progresso do dia" : selected?.title}</h2>
                    <button type="button" className={styles.iconButton} aria-label="Fechar" onClick={() => dialog.current?.close()}>
                        <IoClose size={23} />
                    </button>
                </div>
                {panel === "progress" && <ul className={styles.breakdown}>
                    {groups.map(group => <li key={group.id}>{group.name} <span>{group.done} de {group.items.length} concluídas</span></li>)}
                </ul>}
                {selected && <div className={styles.form}>
                    <p>{categories.find(category => category.id === selected.category)?.name} · {statusLabels[selected.status]}</p>
                    {selected.date && <p>{formatTaskDate(selected.date, today)}
                        {selected.recurrence && ` · ${recurrences.find(item => item.id === selected.recurrence)?.label}`}
                    </p>}
                    {selected.notes && <p className={styles.taskNotes}>{selected.notes}</p>}
                    {selected.status !== "closed" && <button type="button" className={styles.primary} onClick={() => toggleTask(selected)}>
                        {selected.status === "completed" ? "Marcar como a fazer" : "Concluir tarefa"}
                    </button>}
                </div>}
        </dialog>
    }
}
