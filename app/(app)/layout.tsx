import { TabBar } from "@/components/tab-bar"
import { TopNav } from "@/components/top-nav"

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      {/* The first Tab stop: past the header, to the page. */}
      <a
        href="#content"
        className="sr-only z-50 rounded-md bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground focus:not-sr-only focus:absolute focus:top-2 focus:left-2"
      >
        Skip to content
      </a>
      <TopNav />
      <main id="content" tabIndex={-1} className="flex min-h-0 flex-1 flex-col">{children}</main>
      <TabBar />
    </>
  )
}
