import type { Metadata, Viewport } from "next"
import { Bricolage_Grotesque, Hanken_Grotesk, JetBrains_Mono } from "next/font/google"
import { NuqsAdapter } from "nuqs/adapters/next/app"

import "./globals.css"
import { AppDataProvider } from "@/components/data-provider"
import { ThemeProvider } from "@/components/theme-provider"
import { Toaster } from "@/components/ui/toast"
import { TooltipProvider } from "@/components/ui/tooltip"
import { THEME } from "@/config/theme"
import { DemoChromeLazy as DemoChrome } from "@/features/demo/demo-chrome-lazy"
import { CustomizerProvider } from "@/kit/customizer/customizer-provider"
import { CustomizerScript } from "@/kit/customizer/customizer-script"
import { QueryProvider } from "@/kit/data/query-provider"
import { cn } from "@/lib/utils"

const hanken = Hanken_Grotesk({ subsets: ["latin"], variable: "--font-hanken" })
const bricolage = Bricolage_Grotesque({ subsets: ["latin"], weight: ["600", "700", "800"], variable: "--font-bricolage" })
const mono = JetBrains_Mono({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-mono" })

const isDemo = process.env.DEMO_BUILD === "1"

export const metadata: Metadata = {
  title: { default: "HomeHelp: book verified home pros in Canada", template: "%s · HomeHelp" },
  description: "Compare verified plumbers, electricians, cleaners and handymen near you and book instantly.",
  authors: [{ name: "Softdap" }],
  creator: "Softdap",
  // The public demo must never compete with the template's page on shadcnstore.com.
  robots: isDemo ? { index: false, follow: true } : undefined,
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fcfdfc" },
    { media: "(prefers-color-scheme: dark)", color: "#0f1513" },
  ],
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning className={cn("antialiased", hanken.variable, bricolage.variable, mono.variable, "font-sans")}>
      <head>
        <CustomizerScript theme={THEME} />
        {/* Brand preview chosen in Admin; runs before paint so there is no colour flash. */}
        <script dangerouslySetInnerHTML={{ __html: `try{var b=localStorage.getItem("homehelp-brand");if(b)document.documentElement.dataset.brand=b}catch(e){}` }} />
      </head>
      <body>
        <ThemeProvider defaultTheme="light">
          <NuqsAdapter>
            <QueryProvider>
              <AppDataProvider>
                <CustomizerProvider theme={THEME}>
                  <TooltipProvider>
                    <Toaster>
                      {children}
                      {isDemo && <DemoChrome gtmId={process.env.NEXT_PUBLIC_GTM_ID} />}
                    </Toaster>
                  </TooltipProvider>
                </CustomizerProvider>
              </AppDataProvider>
            </QueryProvider>
          </NuqsAdapter>
        </ThemeProvider>
      </body>
    </html>
  )
}
