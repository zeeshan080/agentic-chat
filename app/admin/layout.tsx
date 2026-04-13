import Link from "next/link";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen">
      <nav className="border-b bg-background">
        <div className="mx-auto flex h-14 max-w-5xl items-center px-4">
          <Link href="/admin" className="text-sm font-bold">
            Admin Panel
          </Link>
          <div className="ml-6 flex gap-4">
            <Link
              href="/admin"
              className="text-sm text-muted-foreground hover:text-foreground"
            >
              Documents
            </Link>
            <Link
              href="/admin/chat"
              className="text-sm text-muted-foreground hover:text-foreground"
            >
              Chat
            </Link>
            <Link
              href="/"
              className="text-sm text-muted-foreground hover:text-foreground"
            >
              Home
            </Link>
          </div>
        </div>
      </nav>
      <main className="mx-auto max-w-5xl px-4 py-8">{children}</main>
    </div>
  );
}
