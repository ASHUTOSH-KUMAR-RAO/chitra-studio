import { expect, test } from "vitest"

import { pickPrompt, takePrompt } from "@/lib/studio-draft"

test("a prompt picked for a tool is taken once, by that tool only", () => {
  pickPrompt("image", "A lighthouse")
  expect(takePrompt("audio")).toBeUndefined()
  expect(takePrompt("image")).toBe("A lighthouse")
  expect(takePrompt("image")).toBeUndefined()
})
