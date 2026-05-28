export default function App() {
  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="max-w-md w-full bg-surface border border-border rounded-2xl p-8 text-center">
        <div className="text-[10px] uppercase tracking-[0.2em] font-mono text-muted mb-2">
          ▍ Mission Control · v0.1
        </div>
        <h1 className="text-3xl font-medium tracking-tight mb-3">Expense Tracker</h1>
        <p className="text-sm text-muted leading-relaxed mb-6">
          This is your starter scaffold. Tokens, fonts, and Tailwind are wired up.
          <br />
          Open <code className="font-mono text-accent">../reference/Expense Tracker.html</code> in a browser to see the full design,
          then port screens to <code className="font-mono text-accent">src/screens/</code>.
        </p>
        <div className="text-left bg-bg/50 border border-border rounded-xl p-4 font-mono text-[11px] text-muted leading-relaxed">
          <div className="text-fg mb-2">Suggested build order:</div>
          <div>1. Primitives → src/components/</div>
          <div>2. HomeScreen + WeddingHero</div>
          <div>3. WeddingSheet (the emotional core)</div>
          <div>4. GoalsScreen, SpendScreen</div>
          <div>5. InvestScreen, YouScreen</div>
        </div>
      </div>
    </div>
  );
}
