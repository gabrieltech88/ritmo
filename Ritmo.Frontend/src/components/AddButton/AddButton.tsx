import { FaPlus } from "react-icons/fa6"
import styles from "./AddButton.module.css"

export default function AddButton({ onClick }: { onClick: () => void }) {
    return (
        <button type="button" className={styles.addButton} aria-label="Nova tarefa" onClick={onClick}>
            <FaPlus size={18} aria-hidden="true" />
        </button>
    )
}
