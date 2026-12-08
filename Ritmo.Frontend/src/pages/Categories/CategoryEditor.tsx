import type { FormEvent } from "react"
import { IoCheckmark } from "react-icons/io5"
import { iconOptions } from "./categoryIcons"
import type { Category, CategoryIcon } from "./categoryMock"
import styles from "./Categories.module.css"

interface CategoryEditorProps {
    category?: Category
    onSave: (name: string, icon: CategoryIcon) => void
}

export default function CategoryEditor({ category, onSave }: CategoryEditorProps) {
    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        const form = event.currentTarget
        const data = new FormData(form)
        const name = String(data.get("name") ?? "").trim()
        const icon = iconOptions.find(option => option.id === data.get("icon"))
        const input = form.elements.namedItem("name")
        if (!name && input instanceof HTMLInputElement) {
            input.setCustomValidity("Informe o nome da categoria.")
            input.reportValidity()
        }
        if (name && icon) onSave(name, icon.id)
    }

    return (
        <form className={styles.editor} onSubmit={submit}>
            <label className={styles.field}>Nome da categoria
                <input name="name" required defaultValue={category?.name} placeholder="Ex.: Estudos"
                    onInput={event => event.currentTarget.setCustomValidity("")} />
            </label>
            <fieldset className={styles.icons}>
                <legend>Ícone</legend>
                <div>
                    {iconOptions.map(({ id, label, Icon }) => <label key={id}>
                        <input type="radio" name="icon" value={id} aria-label={label}
                            defaultChecked={id === (category?.icon ?? "book")} />
                        <span><Icon size={23} aria-hidden="true" /></span>
                    </label>)}
                </div>
            </fieldset>
            <button className={styles.primary} type="submit">
                {category ? "Salvar categoria" : "Criar categoria"}<IoCheckmark aria-hidden="true" />
            </button>
        </form>
    )
}
