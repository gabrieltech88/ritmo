type PreviewAction = "credentials" | "google" | "recovery"

export async function simulateAuth(action: PreviewAction): Promise<string | null> {
    await new Promise(resolve => setTimeout(resolve, 450))

    if (action === "google") {
        return "O acesso com Google estará disponível após a integração de autenticação."
    }
    if (action === "recovery") {
        return "A recuperação de senha estará disponível após a integração de autenticação."
    }
    return null
}
