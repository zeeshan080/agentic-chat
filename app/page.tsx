import Link from "next/link";

export default function Home() {
  return (
    <div className="flex min-h-screen items-center justify-center">
      <main className="flex flex-col items-center gap-8 text-center">
        <h1 className="text-4xl font-bold tracking-tight">
          Company Assistant
        </h1>
        <p className="max-w-md text-lg text-muted-foreground">
          AI-powered chatbot using your company&apos;s knowledge base. Ask
          questions and get instant answers from your documents.
        </p>
        <div className="flex gap-4">
          <Link
            href="/chat"
            className="inline-flex h-11 items-center justify-center rounded-md bg-primary px-6 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Open Chat
          </Link>
          <Link
            href="/admin"
            className="inline-flex h-11 items-center justify-center rounded-md border px-6 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground"
          >
            Admin Panel
          </Link>
        </div>
      </main>
    </div>
  );
}
