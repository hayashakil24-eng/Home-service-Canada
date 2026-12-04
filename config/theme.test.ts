import { readdirSync, readFileSync, statSync } from "node:fs"
import { join } from "node:path"
import { fileURLToPath } from "node:url"

import { describe, expect, it } from "vitest"

import { parseThemeCss } from "@/kit/customizer/presets"
import { checkGlobalsCss, checkThemeContract, resolvePreset } from "@/kit/theme/contract"

import { THEME } from "./theme"

const root = fileURLToPath(new URL("../", import.meta.url))
const css = readFileSync(join(root, "app/globals.css"), "utf8")
const globals = parseThemeCss(css)!

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((entry) => {
    const path = join(dir, entry)
    return statSync(path).isDirectory() ? sourceFiles(path) : /\.tsx?$/.test(entry) && !entry.endsWith(".test.ts") ? [path] : []
  })
}

describe("Chronicle theme", () => {
  it("keeps globals.css ready for the Kit", () => {
    expect(checkGlobalsCss(css)).toEqual([])
  })

  it("puts its own HomeHelp theme first", () => {
    expect(THEME.presets[0]).toMatchObject({ id: "default", light: {}, dark: {} })
    expect(new Set(THEME.presets.map((preset) => preset.id)).size).toBe(THEME.presets.length)
  })

  it("restyles every surface in globals.css, not only the accent", () => {
    expect(globals.light).toMatchObject({ background: "oklch(0.99 0.004 240)", primary: "oklch(0.45 0.14 255)", sidebar: "oklch(0.975 0.008 240)", border: "oklch(0.91 0.014 240)" })
    expect(globals.dark).toMatchObject({ background: "oklch(0.17 0.025 258)", primary: "oklch(0.76 0.11 245)" })
  })

  it.each(THEME.presets.map((preset) => [preset.id, preset] as const))("%s keeps the Kit theme contract in both modes", (_, preset) => {
    expect(checkThemeContract(resolvePreset(globals, preset))).toEqual([])
  })

  it("draws only from theme tokens, never fixed colours or the faint ramp ends", () => {
    for (const dir of ["features", "components/chronicle"]) {
      let files: string[] = []
      try {
        files = sourceFiles(join(root, dir))
      } catch {
        continue
      }
      for (const file of files) {
        const source = readFileSync(file, "utf8")
        expect(source, file).not.toMatch(/chart-[45]\b/)
        expect(source, file).not.toMatch(/#[0-9a-f]{6}\b|rgb\(|oklch\(/i)
      }
    }
  })
})
