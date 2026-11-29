import { NavLink } from "react-router";
import { GoHome } from "react-icons/go";
import { RiStackLine } from "react-icons/ri";
import { MdOutlineWatchLater } from "react-icons/md";
import { AiOutlineUser } from "react-icons/ai";
import styles from "./NavBar.module.css"


export default function NavBar() {
    return (
        <nav className={styles.navbar}>
            <NavLink
                to="/"
                className={({ isActive }) =>
                    `${styles.navItem} ${isActive ? styles.selected : ''}`
                }
            >
                <GoHome className={styles.icon} size={24} />
            </NavLink>
            <NavLink
                to="/categorias"
                className={({ isActive }) =>
                    `${styles.iconButton} ${isActive ? styles.selected : ''}`
                }
            >
                <RiStackLine className={styles.icon} size={24} />
            </NavLink>
            <NavLink
                to="historico"
                className={({ isActive }) =>
                    `${styles.iconButton} ${isActive ? styles.selected : ''}`
                }
            >
                <MdOutlineWatchLater className={styles.icon} size={24} />
            </NavLink>
            <NavLink
                to="/perfil"
                className={({ isActive }) =>
                    `${styles.iconButton} ${isActive ? styles.selected : ''}`
                }
            >
                <AiOutlineUser className={styles.icon} size={24} />
            </NavLink>
        </nav>
    )
}