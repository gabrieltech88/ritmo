import { BrowserRouter, Route, Routes } from "react-router"
import Home from "@/pages/Home/Home"
import Categories from "@/pages/Categories/Categories"
import AuthPage from "@/pages/Auth/AuthPage"
import AppLayout from "./components/AppLayout/AppLayout"

export default function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/login" element={<AuthPage key="login" mode="login" />} />
                <Route path="/cadastro" element={<AuthPage key="signup" mode="signup" />} />

                <Route path="/" element={<AppLayout />}>

                    <Route element={<Home />}>
                        <Route index element={null} />
                        <Route path="pesquisar" element={null} />
                        <Route path="tarefas/nova" element={null} />
                    </Route>

                    <Route path="categorias" element={<Categories />}>
                        <Route index element={null} />
                        <Route path=":categoryId" element={null} />
                    </Route>

                </Route>
            </Routes>
        </BrowserRouter>
    )
}