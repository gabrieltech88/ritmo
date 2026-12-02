import { FaPlus } from "react-icons/fa6"
import styles from "./AddButton.module.css"

interface AddButtonProps {
    onClick: () => void
    label?: string
    variant?: "primary" | "secondary"
}

export default function AddButton({ onClick, label = "Nova tarefa", variant = "primary" }: AddButtonProps) {
    return (
        <button type="button" className={variant === "secondary" ? `${styles.addButton} ${styles.secondary}` : styles.addButton} aria-label={label} onClick={onClick}>
            <FaPlus size={18} aria-hidden="true" />
        </button>
    )
}
