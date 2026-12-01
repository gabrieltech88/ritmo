import { Outlet } from "react-router";
import NavBar from "../NavBar/NavBar";
import styles from "./AppLayout.module.css"

export default function AppLayout() {
    return (
        <div className={styles.appLayout}>
            <Outlet />
            <NavBar></NavBar>
        </div>
    )
}