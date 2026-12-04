/**
 * DEMO ONLY. Fixed accounts so the client can click through every role.
 * Real accounts (and the admin's credentials) will live in Supabase Auth, never in code.
 */
export const DEMO_PASSWORD = "Demo1234!"

export const DEMO_ACCOUNTS = {
  customer: { name: "Emma Brown", email: "emma@homehelp.demo", postal: "M5V 2T6", phone: "416-555-0142" },
  provider: { name: "Liam Tremblay", email: "liam@homehelp.demo", providerId: "p1", phone: "416-555-0188" },
  admin: { name: "HomeHelp Admin", email: "admin@homehelp.demo" },
} as const
