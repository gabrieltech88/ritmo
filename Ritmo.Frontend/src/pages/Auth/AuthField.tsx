import { useState } from "react"
import type { ComponentProps } from "react"
import { IoEyeOffOutline, IoEyeOutline } from "react-icons/io5"
import styles from "./Auth.module.css"

type AuthFieldProps = ComponentProps<"input"> & { label: string; name: string; error?: string }

export default function AuthField({ label, name, type, error, ...input }: AuthFieldProps) {
    const [visible, setVisible] = useState(false)
    const password = type === "password"
    const inputId = `auth-${name}`
    const Eye = visible ? IoEyeOffOutline : IoEyeOutline

    return (
        <div className={styles.field}>
            <label htmlFor={inputId}>{label}</label>
            <div className={styles.inputWrap}>
                <input {...input} required id={inputId} name={name} type={password && visible ? "text" : type}
                    className={password ? styles.password : undefined}
                    autoCapitalize={password ? "none" : input.autoCapitalize} spellCheck={password ? false : input.spellCheck}
                    aria-invalid={Boolean(error)} aria-describedby={error ? `${inputId}-error` : undefined} />
                {password && (
                    <button type="button" className={styles.reveal} aria-controls={inputId}
                        aria-label={`${visible ? "Ocultar" : "Mostrar"} ${label.toLocaleLowerCase("pt-BR")}`}
                        onClick={() => setVisible(current => !current)}>
                        <Eye size={21} aria-hidden="true" />
                    </button>
                )}
            </div>
            {error && <span id={`${inputId}-error`} className={styles.error}>{error}</span>}
        </div>
    )
}
