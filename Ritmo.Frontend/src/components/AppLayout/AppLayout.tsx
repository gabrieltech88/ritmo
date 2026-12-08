import { Outlet, useMatch } from "react-router"
import NavBar from "../NavBar/NavBar"
import styles from "./AppLayout.module.css"

export default function AppLayout() {
    const search = useMatch("/pesquisar")
    const newTask = useMatch("/tarefas/nova")
    const showNav = !search && !newTask

    return (
        <div className={showNav ? styles.appLayout : undefined}>
            <Outlet />
            {showNav && <NavBar />}
        </div>
    )
}
