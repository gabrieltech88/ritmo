import type { ReactNode } from "react"
import styles from "./CategoryCard.module.css"

interface CategoryCardProps {
    category: string
    total: number
    done: number
    icon: ReactNode
    onClick: () => void
}

export default function CategoryCard({ category, done, total, icon, onClick }: CategoryCardProps) {
    return (
        <button type="button" className={styles.card} onClick={onClick}
            aria-label={`${category}: ${done} de ${total} tarefas concluídas`}>
            <span aria-hidden="true">{icon}</span>
            <span className={styles.info}>
                <strong>{category}</strong>
                <small>{done}/{total}</small>
            </span>
        </button>
    )
}
