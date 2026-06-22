export default function Home() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-6 text-center">
      <p className="font-mono text-xs uppercase tracking-widest text-gold mb-4">
        Milestone 1 · Foundation ready
      </p>
      <h1 className="font-display text-6xl text-ink mb-4">Clueme</h1>
      <p className="font-sans text-lg text-ink/70 max-w-md">
        Scan a product, ask a question, get an answer grounded in the brand&apos;s
        official manual.
      </p>
      <div className="mt-10 flex gap-3 text-sm font-sans">
        <span className="rounded-full bg-moss/10 text-moss px-3 py-1">
          Database wired
        </span>
        <span className="rounded-full bg-sienna/10 text-sienna px-3 py-1">
          Consumer portal — next
        </span>
      </div>
    </main>
  );
}
