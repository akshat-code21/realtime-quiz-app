import { Navbar } from "./Navbar";
import { ThemeProvider } from "../theme-provider";

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider defaultTheme="dark" storageKey="quiz-app-theme">
      <div className="min-h-screen bg-background font-sans antialiased flex flex-col">
        <Navbar />
        <main className="flex-1 container mx-auto px-4 py-8">
          {children}
        </main>
        
        <footer className="border-t py-6 md:py-0">
          <div className="container flex flex-col items-center justify-between gap-4 md:h-16 md:flex-row">
            <p className="text-sm text-muted-foreground">
              Built with Bun, React & Tailwind.
            </p>
          </div>
        </footer>
      </div>
    </ThemeProvider>
  );
}
