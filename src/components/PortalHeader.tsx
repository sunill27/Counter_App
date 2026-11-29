import { PortalCategory } from '../types/portal';

interface PortalHeaderProps {
  activeCategory: PortalCategory;
  onSelectCategory: (category: PortalCategory) => void;
  onScrollToChart: () => void;
  onOpenQuickLookup: () => void;
}

export function PortalHeader({
  activeCategory,
  onSelectCategory,
  onScrollToChart,
  onOpenQuickLookup,
}: PortalHeaderProps) {
  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            onSelectCategory('results');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="text-lg font-bold tracking-tight text-red-700 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-700 rounded"
        >
          SarkariResult Desk
        </a>

        <nav aria-label="Primary sections" className="hidden md:flex items-center gap-6">
          <button
            type="button"
            onClick={() => onSelectCategory('results')}
            className={`text-sm font-medium whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-700 ${
              activeCategory === 'results'
                ? 'border-red-700 text-slate-900'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            Latest Results
          </button>
          <button
            type="button"
            onClick={() => onSelectCategory('admit_cards')}
            className={`text-sm font-medium whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-700 ${
              activeCategory === 'admit_cards'
                ? 'border-red-700 text-slate-900'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            Admit Cards
          </button>
          <button
            type="button"
            onClick={() => onSelectCategory('latest_jobs')}
            className={`text-sm font-medium whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-700 ${
              activeCategory === 'latest_jobs'
                ? 'border-red-700 text-slate-900'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            Latest Jobs
          </button>
          <button
            type="button"
            onClick={onScrollToChart}
            className="text-sm font-medium whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent text-slate-600 hover:text-slate-900 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-700"
          >
            Visitor Chart
          </button>
        </nav>

        <div className="shrink-0">
          <button
            type="button"
            onClick={onOpenQuickLookup}
            className="px-4 py-2 text-sm font-medium text-white bg-red-700 hover:bg-red-800 active:bg-red-900 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-700 focus-visible:ring-offset-2"
          >
            Check Roll No.
          </button>
        </div>
      </div>
    </header>
  );
}
