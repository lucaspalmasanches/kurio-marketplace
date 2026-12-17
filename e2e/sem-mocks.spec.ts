import { expect, test } from "@playwright/test"

// Navegadores que bloqueiam service workers não conseguem iniciar o MSW.
// A demo deve continuar de pé: avisa o visitante e mostra o estado de erro do catálogo, sem derrubar a tela.
test.use({ serviceWorkers: "block" })

test("sem service worker, a demo avisa o visitante e não quebra a tela", async ({ page }) => {
    await page.goto("/")

    await expect(page.getByText("Não foi possível iniciar o modo de demonstração neste navegador.")).toBeVisible()
    await expect(page.getByRole("heading", { level: 1, name: "SEJA DONO DO FUTURO DA ARTE DIGITAL" })).toBeVisible()
    await expect(page.getByText("Ocorreu um erro inesperado nesta tela.")).toHaveCount(0)
})
