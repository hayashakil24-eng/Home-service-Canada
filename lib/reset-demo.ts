/** Every localStorage key the demo uses. Clearing them brings back the sample data. */
export const DEMO_KEYS = ["homehelp-demo", "homehelp-auth", "homehelp-billing", "homehelp-notifications"]

export function resetDemoData() {
  try {
    for (const k of DEMO_KEYS) localStorage.removeItem(k)
  } catch {
    // Storage blocked (e.g. private mode): nothing to clear.
  }
}
