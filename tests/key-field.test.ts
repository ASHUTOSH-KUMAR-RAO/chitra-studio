import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { expect, it, vi } from "vitest"

import { ApiKeySection } from "@/components/settings/api-key-section"

vi.mock("@/lib/auth-client", () => ({
  authClient: { useSession: () => ({ data: { user: { id: "u" } }, isPending: false }) },
}))
vi.mock("@/lib/api-key", () => ({ changeKey: vi.fn(), useApiKey: () => null }))

it("tells password managers not to fill the account password into the key field", () => {
  const html = renderToStaticMarkup(createElement(ApiKeySection))
  expect(html.match(/<input[^>]*id="api-key"[^>]*>/)?.[0]).toContain('autoComplete="new-password"')
})
