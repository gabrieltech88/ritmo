import { NavLink } from "react-router"
import { GoHome } from "react-icons/go"
import { RiStackLine } from "react-icons/ri"
import { MdOutlineWatchLater } from "react-icons/md"
import { AiOutlineUser } from "react-icons/ai"
import styles from "./NavBar.module.css"

const pendingItems = [
    { label: "Histórico", Icon: MdOutlineWatchLater },
    { label: "Perfil", Icon: AiOutlineUser },
]

export default function NavBar() {
    return (
        <nav className={styles.navbar} aria-label="Navegação principal">
            <div className={styles.items}>
                <NavLink to="/" end aria-label="Hoje"
                    className={({ isActive }) => `${styles.navbarItem} ${isActive ? styles.selected : ""}`}>
                    <GoHome size={24} aria-hidden="true" />
                </NavLink>
                <NavLink to="/categorias" aria-label="Categorias"
                    className={({ isActive }) => `${styles.navbarItem} ${isActive ? styles.selected : ""}`}>
                    <RiStackLine size={24} aria-hidden="true" />
                </NavLink>
                {pendingItems.map(({ label, Icon }) => (
                    <span key={label} role="link" aria-disabled="true" aria-label={label} className={styles.navbarItem}>
                        <Icon size={24} aria-hidden="true" />
                    </span>
                ))}
            </div>
        </nav>
    )
}
