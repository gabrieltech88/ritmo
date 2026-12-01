import { useState } from "react"
import type { FormEvent } from "react"
import { flushSync } from "react-dom"
import { Link } from "react-router"
import { IoArrowForward } from "react-icons/io5"
import AuthField from "./AuthField"
import GoogleIcon from "./GoogleIcon"
import { simulateAuth } from "./authPreview"
import styles from "./Auth.module.css"

type Field = "name" | "email" | "password" | "confirmation"
type Action = Parameters<typeof simulateAuth>[0]
type Feedback = { kind: "error" | "success"; message: string }

export default function AuthPage({ mode }: { mode: "login" | "signup" }) {
    const signup = mode === "signup"
    const [errors, setErrors] = useState<Partial<Record<Field, string>>>({})
    const [pending, setPending] = useState<Action | null>(null)
    const [feedback, setFeedback] = useState<Feedback | null>(null)

    async function run(action: Action) {
        if (pending) return
        setFeedback(null)
        setPending(action)
        try {
            const error = await simulateAuth(action)
            setFeedback(error ? { kind: "error", message: error } : {
                kind: "success",
                message: signup
                    ? "Cadastro simulado. Nenhuma conta foi criada."
                    : "Login simulado. Nenhuma sessão foi iniciada.",
            })
        } catch {
            setFeedback({ kind: "error", message: "Não foi possível concluir a simulação. Tente novamente." })
        } finally {
            setPending(null)
        }
    }

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        if (pending) return
        const form = event.currentTarget
        const order: Field[] = signup ? ["name", "email", "password", "confirmation"] : ["email", "password"]
        const next: typeof errors = {}
        const email = form.elements.namedItem("email")
        const fields = new FormData(form)

        if (signup && !String(fields.get("name") ?? "").trim()) next.name = "Informe seu nome."
        if (email instanceof HTMLInputElement && !email.validity.valid) {
            next.email = email.validity.valueMissing ? "Informe seu e-mail." : "Informe um e-mail válido."
        }
        if (!fields.get("password")) next.password = "Informe sua senha."
        if (signup && !fields.get("confirmation")) next.confirmation = "Confirme sua senha."
        else if (signup && fields.get("password") !== fields.get("confirmation")) next.confirmation = "As senhas precisam ser iguais."

        flushSync(() => {
            setErrors(next)
            setFeedback(null)
        })
        const first = order.find(field => next[field])
        if (first) {
            const input = form.elements.namedItem(first)
            if (input instanceof HTMLInputElement) input.focus()
            return
        }
        void run("credentials")
    }

    function fieldProps(name: Field) {
        return {
            name,
            error: errors[name],
            onChange: () => {
                setErrors(current => ({ ...current, [name]: undefined,
                    ...(name === "password" ? { confirmation: undefined } : {}) }))
                setFeedback(null)
            },
        }
    }

    return (
        <main className={styles.page}>
            <div className={styles.content} data-mode={mode}>
                <div className={styles.brand} role="img" aria-label="Ritmo" />
                <header className={styles.intro}>
                    <h1>{signup ? "Seu novo ritmo." : "No seu ritmo."}</h1>
                    <p>{signup ? "Crie sua conta e comece a organizar o dia." : "Organize seu dia, um passo de cada vez."}</p>
                </header>
                <section aria-labelledby={signup ? undefined : "auth-form-title"} aria-label={signup ? "Cadastro" : undefined} className={styles.panel}>
                    {!signup && <h2 id="auth-form-title">Acesse sua conta</h2>}
                    <form noValidate onSubmit={submit}>
                        <fieldset disabled={pending !== null} className={styles.fields}>
                            {signup && <AuthField {...fieldProps("name")} label="Nome" autoComplete="name" placeholder="Como podemos chamar você?" />}
                            <AuthField {...fieldProps("email")} label="E-mail" type="email" autoComplete={signup ? "email" : "username"}
                                autoCapitalize="none" spellCheck={false} placeholder="nome@email.com" />
                            <AuthField {...fieldProps("password")} label="Senha" type="password"
                                autoComplete={signup ? "new-password" : "current-password"} placeholder={signup ? "Crie uma senha" : "Digite sua senha"} />
                            {signup && <AuthField {...fieldProps("confirmation")} label="Confirmar senha" type="password"
                                autoComplete="new-password" placeholder="Repita sua senha" />}
                            {!signup && <button type="button" className={styles.recovery} onClick={() => void run("recovery")}>
                                Esqueceu a senha?
                            </button>}
                            <button type="submit" className={styles.primary}>
                                {pending === "credentials" ? "Enviando…" : signup ? "Criar conta" : "Entrar"}
                                <IoArrowForward aria-hidden="true" />
                            </button>
                            <button type="button" className={styles.google} onClick={() => void run("google")}>
                                <GoogleIcon /> {pending === "google" ? "Verificando…" : "Continuar com Google"}
                            </button>
                        </fieldset>
                    </form>
                    <div className={styles.feedback} aria-live="polite">
                        {pending === "recovery" && <p>Verificando a recuperação de senha…</p>}
                        {feedback && <p className={feedback.kind === "error" ? styles.error : undefined}>
                            {feedback.message}
                            {feedback.kind === "success" && !signup && <> <Link to="/">Abrir prévia da Home</Link></>}
                        </p>}
                    </div>
                    <p className={styles.switchPage}>
                        {signup ? "Já tem uma conta?" : "Ainda não tem uma conta?"}{" "}
                        <Link to={signup ? "/login" : "/cadastro"}>{signup ? "Entrar" : "Criar conta"}</Link>
                    </p>
                </section>
                <footer className={styles.footer}>
                    <p>Demonstração de interface. Use dados fictícios.</p>
                    <p>Um dia de cada vez.</p>
                </footer>
            </div>
        </main>
    )
}
