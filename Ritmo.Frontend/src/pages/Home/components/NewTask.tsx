import { useState } from "react"
import type { FormEvent } from "react"
import { IoArrowBack, IoCalendarOutline, IoChevronDown, IoLayersOutline } from "react-icons/io5"
import { categories, statusLabels } from "../homeMock"
import type { HomeTask } from "../homeMock"
import { recurrences } from "../taskSchedule"
import type { Recurrence } from "../taskSchedule"
import styles from "./HomeInteraction.module.css"

interface NewTaskProps {
    today: string
    onBack: () => void
    onSave: (task: Omit<HomeTask, "id" | "status">) => void
}

export default function NewTask({ today, onBack, onSave }: NewTaskProps) {
    const [recurrence, setRecurrence] = useState<Recurrence | null>(null)

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        const form = event.currentTarget
        const data = new FormData(form)
        const title = String(data.get("title") ?? "").trim()
        const category = categories.find(item => item.id === data.get("category"))
        const date = String(data.get("date") ?? "")
        if (!title) {
            const input = form.elements.namedItem("title")
            if (input instanceof HTMLInputElement) {
                input.setCustomValidity("Digite um título para a tarefa.")
                input.reportValidity()
            }
            return
        }
        if (!category || !date) return
        onSave({ title, category: category.id, date, recurrence, notes: String(data.get("notes") ?? "").trim() })
    }

    return (
        <main className={styles.screen}>
            <form className={styles.form} onSubmit={submit}>
                <header className={styles.formHeader}>
                    <button className={styles.iconButton} type="button" aria-label="Voltar para Hoje" onClick={onBack}>
                        <IoArrowBack size={22} aria-hidden="true" />
                    </button>
                    <h1 tabIndex={-1}>Nova tarefa</h1>
                    <button className={styles.save} type="submit">Salvar</button>
                </header>

                <label className={styles.field}>
                    <strong>Título da tarefa</strong>
                    <input name="title" placeholder="Ex.: Estudar para a prova" required maxLength={120}
                        onInput={event => event.currentTarget.setCustomValidity("")} />
                </label>
                <label className={styles.field}>
                    <strong>Categoria</strong>
                    <span className={styles.selectWrap}>
                        <IoLayersOutline className={styles.categoryIcon} size={19} aria-hidden="true" />
                        <select name="category" required defaultValue="">
                            <option value="" disabled>Selecione uma categoria</option>
                            {categories.map(category => <option key={category.id} value={category.id}>{category.name}</option>)}
                        </select>
                        <IoChevronDown className={styles.selectArrow} aria-hidden="true" />
                    </span>
                </label>
                <label className={styles.field}>
                    <strong>Data inicial</strong>
                    <input type="date" name="date" defaultValue={today} required />
                </label>

                <fieldset className={styles.recurrence}>
                    <legend>Recorrência</legend>
                    <div className={styles.choices}>
                        {recurrences.map(option => <label key={option.id} className={styles.choice}>
                            <input type="radio" name="recurrence" value={option.id} checked={recurrence === option.id}
                                onChange={() => setRecurrence(option.id)} />
                            <span><IoCalendarOutline size={19} aria-hidden="true" />{option.label}</span>
                        </label>)}
                    </div>
                    <label className={styles.noRecurrence}>
                        <input type="radio" name="recurrence" value="none" checked={recurrence === null}
                            onChange={() => setRecurrence(null)} />
                        Sem recorrência
                    </label>
                </fieldset>

                <div className={styles.field}>
                    <strong>Status inicial</strong>
                    <div className={styles.initialStatus}><span aria-hidden="true" />{statusLabels.todo}<small>Padrão</small></div>
                </div>
                <label className={styles.field}>
                    <strong>Anotações <small>Opcional</small></strong>
                    <textarea name="notes" placeholder="Adicione observações, links ou pontos importantes…" rows={3} />
                </label>
            </form>
        </main>
    )
}
