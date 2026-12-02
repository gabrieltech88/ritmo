import { useEffect, useRef, useState, useSyncExternalStore } from "react"
import type { FormEvent } from "react"
import { flushSync } from "react-dom"
import { Link, useMatch } from "react-router"
import { IoCheckmark, IoChevronBack, IoChevronForward, IoClose, IoPencilOutline, IoRepeat } from "react-icons/io5"
import AddButton from "@/components/AddButton/AddButton"
import { statusLabels } from "../Home/homeMock"
import CategoryEditor from "./CategoryEditor"
import { iconOptions } from "./categoryIcons"
import { getCategoryData, routineFrequencies, subscribeToCategoryData, updateCategoryData } from "./categoryMock"
import type { CategoryIcon, CategoryTask } from "./categoryMock"
import styles from "./Categories.module.css"

type Panel = { type: "create" | "edit" | "addTask" } | { type: "task" | "routine"; taskId: number }

function CategorySymbol({ icon }: { icon: CategoryIcon }) {
    const Icon = iconOptions.find(option => option.id === icon)?.Icon ?? iconOptions[0].Icon
    return <span className={styles.symbol}><Icon size={22} aria-hidden="true" /></span>
}

function Progress({ done, total }: { done: number; total: number }) {
    return <progress className={styles.progress} aria-label="Progresso de tarefas concluídas"
        aria-valuetext={`${done} de ${total} tarefas concluídas`} value={done} max={total || 1} />
}

function taskCount(count: number) {
    return `${count} ${count === 1 ? "tarefa" : "tarefas"} hoje`
}

export default function Categories() {
    const { categories, tasks, routines } = useSyncExternalStore(subscribeToCategoryData, getCategoryData)
    const [panel, setPanel] = useState<Panel | null>(null)
    const dialog = useRef<HTMLDialogElement>(null)
    const heading = useRef<HTMLHeadingElement>(null)
    const categoryId = useMatch("/categorias/:categoryId")?.params.categoryId
    const current = categories.find(category => category.id === categoryId)
    const currentTasks = tasks.filter(task => task.categoryId === categoryId)
    const done = currentTasks.filter(task => task.status === "completed").length
    const currentRoutines = routines.flatMap(routine => {
        const task = currentTasks.find(item => item.id === routine.taskId)
        return task ? [{ ...routine, task }] : []
    })
    const selected = panel && "taskId" in panel ? currentTasks.find(task => task.id === panel.taskId) : undefined
    const selectedRoutine = routines.find(routine => routine.taskId === selected?.id)
    const panelTitle = panel?.type === "create" ? "Nova categoria" : panel?.type === "edit" ? "Editar categoria"
        : panel?.type === "routine" ? "Editar rotina" : panel?.type === "addTask" ? "Nova tarefa" : selected?.title

    useEffect(() => {
        window.scrollTo(0, 0)
        heading.current?.focus({ preventScroll: true })
        dialog.current?.close()
    }, [categoryId])

    function open(next: Panel) {
        flushSync(() => setPanel(next))
        dialog.current?.showModal()
    }

    function toggle(task: CategoryTask) {
        updateCategoryData(current => ({ tasks: current.tasks.map(item => item.id === task.id && item.status !== "closed"
            ? { ...item, status: item.status === "completed" ? "todo" : "completed" }
            : item) }))
    }

    function saveCategory(name: string, icon: CategoryIcon) {
        if (panel?.type === "edit" && current) {
            updateCategoryData(data => ({ categories: data.categories.map(item => item.id === current.id ? { ...item, name, icon } : item) }))
        } else {
            updateCategoryData(data => ({ categories: [...data.categories, { id: `local-${data.categories.length + 1}`, name, icon }] }))
        }
        dialog.current?.close()
    }

    function saveRoutine(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        if (!selected || !selectedRoutine) return
        const data = new FormData(event.currentTarget)
        const frequency = routineFrequencies.find(option => option.id === data.get("frequency"))
        if (!frequency) return
        updateCategoryData(data => ({ routines: data.routines.map(item => item.taskId === selected.id ? { ...item, frequency: frequency.id } : item) }))
        dialog.current?.close()
    }

    return (
        <main className={styles.page}>
            {current ? <>
                <header className={styles.header}>
                    <div className={styles.detailHeading}>
                        <Link className={styles.iconButton} to="/categorias" aria-label="Voltar para Categorias">
                            <IoChevronBack size={21} aria-hidden="true" />
                        </Link>
                        <h1 ref={heading} tabIndex={-1}>{current.name}</h1>
                    </div>
                    <AddButton variant="secondary" onClick={() => open({ type: "addTask" })} />
                    <p>Categoria · {taskCount(currentTasks.length)}</p>
                </header>
                <section className={styles.summary} aria-label="Progresso nesta categoria">
                    <CategorySymbol icon={current.icon} />
                    <div><h2>{done} de {currentTasks.length} concluídas</h2><p>Seu progresso nesta categoria</p></div>
                    <Progress done={done} total={currentTasks.length} />
                </section>
                <section className={styles.section} aria-labelledby="category-today">
                    <h2 id="category-today">Hoje</h2>
                    {currentTasks.length ? <ul className={styles.rows}>
                        {currentTasks.map(task => <li key={task.id} className={styles.taskRow}>
                            <button type="button" className={styles.toggle} aria-pressed={task.status === "completed"}
                                aria-label={`Concluir: ${task.title}`} disabled={task.status === "closed"} onClick={() => toggle(task)}>
                                <span>{task.status === "completed" && <IoCheckmark aria-hidden="true" />}</span>
                            </button>
                            <button type="button" className={styles.rowAction} data-completed={task.status === "completed"}
                                onClick={() => open({ type: "task", taskId: task.id })}>
                                <span>{task.title}<small>{statusLabels[task.status]}</small></span>
                                {currentRoutines.some(routine => routine.taskId === task.id) && <IoRepeat aria-label="Recorrente" />}
                                <IoChevronForward aria-hidden="true" />
                            </button>
                        </li>)}
                    </ul> : <p className={styles.empty}>Nenhuma tarefa para hoje.</p>}
                </section>
                <section className={styles.section} aria-labelledby="category-routines">
                    <div className={styles.sectionHeading}><h2 id="category-routines">Rotinas cadastradas</h2><span>{currentRoutines.length}</span></div>
                    {currentRoutines.length ? <ul className={styles.rows}>
                        {currentRoutines.map(({ task, frequency }) => <li key={task.id}>
                            <button type="button" className={styles.routine} aria-label={`Editar rotina: ${task.title}`}
                                onClick={() => open({ type: "routine", taskId: task.id })}>
                                <IoRepeat size={19} aria-hidden="true" />
                                <span>{task.title}<small>{routineFrequencies.find(option => option.id === frequency)?.label}</small></span>
                                <IoPencilOutline size={18} aria-hidden="true" />
                            </button>
                        </li>)}
                    </ul> : <p className={styles.empty}>Nenhuma rotina cadastrada.</p>}
                </section>
                <button type="button" className={styles.edit} onClick={() => open({ type: "edit" })}>Editar categoria</button>
            </> : categoryId ? <>
                <header className={styles.header}><h1 ref={heading} tabIndex={-1}>Categoria indisponível</h1></header>
                <Link to="/categorias" className={styles.backLink}>Voltar para Categorias</Link>
            </> : <>
                <header className={styles.header}>
                    <h1 ref={heading} tabIndex={-1}>Categorias</h1>
                    <AddButton variant="secondary" label="Nova categoria" onClick={() => open({ type: "create" })} />
                    <p>Organize suas tarefas por área.</p>
                </header>
                <section className={styles.categoryList} aria-labelledby="category-list-title">
                    <h2 id="category-list-title">Suas categorias</h2>
                    <ul>{categories.map(category => {
                        const items = tasks.filter(task => task.categoryId === category.id)
                        const completed = items.filter(task => task.status === "completed").length
                        return <li key={category.id}>
                            <Link to={`/categorias/${category.id}`} className={styles.card}>
                                <CategorySymbol icon={category.icon} />
                                <span className={styles.cardLabel}><strong>{category.name}</strong><small>{taskCount(items.length)}</small></span>
                                <IoChevronForward className={styles.cardArrow} aria-hidden="true" />
                                <span className={styles.cardProgress}>
                                    <Progress done={completed} total={items.length} />
                                    <small>{completed}/{items.length}</small>
                                </span>
                            </Link>
                        </li>
                    })}</ul>
                </section>
            </>}

            <dialog ref={dialog} className={styles.sheet} aria-labelledby="category-sheet-title" onClose={() => setPanel(null)}>
                {panel && <>
                    <div className={styles.sheetHeader}>
                        <h2 id="category-sheet-title">{panelTitle}</h2>
                        <button className={styles.iconButton} type="button" aria-label="Fechar" onClick={() => dialog.current?.close()}>
                            <IoClose size={22} aria-hidden="true" />
                        </button>
                    </div>
                    {(panel.type === "create" || panel.type === "edit") &&
                        <CategoryEditor category={panel.type === "edit" ? current : undefined} onSave={saveCategory} />}
                    {panel.type === "addTask" && <p className={styles.notice}>A criação de tarefas a partir da categoria estará disponível quando o novo formulário de tarefas for integrado.</p>}
                    {panel.type === "task" && selected && <>
                        <p className={styles.notice}>{current?.name} · {statusLabels[selected.status]}</p>
                        {selected.status !== "closed" && <button type="button" className={styles.primary} onClick={() => toggle(selected)}>
                            {selected.status === "completed" ? "Marcar como a fazer" : "Concluir tarefa"}
                        </button>}
                    </>}
                    {panel.type === "routine" && selected && selectedRoutine && <form className={styles.editor} onSubmit={saveRoutine}>
                        <p>{selected.title}</p>
                        <label className={styles.field}>Recorrência
                            <select name="frequency" defaultValue={selectedRoutine.frequency}>
                                {routineFrequencies.map(option => <option key={option.id} value={option.id}>{option.label}</option>)}
                            </select>
                        </label>
                        <button type="submit" className={styles.primary}>Salvar rotina</button>
                    </form>}
                </>}
            </dialog>
        </main>
    )
}
