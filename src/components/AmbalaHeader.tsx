interface AmbalaHeaderProps {
  isAdminOpen: boolean;
  onToggleAdmin: () => void;
}

export function AmbalaHeader({ isAdminOpen, onToggleAdmin }: AmbalaHeaderProps) {
  return (
    <header className="sticky top-0 z-30 bg-[#13161A]/95 backdrop-blur-sm border-b border-white/10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        <a
          href="#top"
          className="font-[family-name:var(--font-display)] text-2xl font-extrabold tracking-tight uppercase whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8F400] rounded"
        >
          <span className="text-white">AMBALA</span>
          <span className="text-[#C8F400]">CITY</span>
          <span className="text-white">PASSING</span>
        </a>

        <nav aria-label="Sections" className="hidden md:flex items-center gap-7">
          <a
            href="#live-results"
            className="text-sm font-medium text-slate-300 hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            Live Results
          </a>
          <a
            href="#monthly-chart"
            className="text-sm font-medium text-slate-300 hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            Monthly Chart
          </a>
          <a
            href="#visitor-timing"
            className="text-sm font-medium text-slate-300 hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            Visitor Timing
          </a>
        </nav>

        <div className="shrink-0">
          <button
            type="button"
            onClick={onToggleAdmin}
            className={`px-4 py-1.5 text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8F400] ${
              isAdminOpen
                ? 'bg-[#C8F400] text-slate-950 font-semibold'
                : 'text-slate-200 hover:text-white hover:bg-white/10'
            }`}
          >
            {isAdminOpen ? 'Close Admin' : 'Admin'}
          </button>
        </div>
      </div>
    </header>
  );
}
