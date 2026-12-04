import { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Recycle, Search } from 'lucide-react';
import { WASTE_SEGREGATION_ITEMS, WASTE_STREAM_META } from '@/data/educationalData';
import type { WasteStream } from '@/types';

const STREAM_FILTERS: Array<{ value: WasteStream | 'all'; label: string }> = [
  { value: 'all', label: 'All Streams' },
  { value: 'wet_waste', label: 'Wet Waste' },
  { value: 'dry_waste', label: 'Dry Waste' },
  { value: 'plastic_waste', label: 'Plastic Waste' },
  { value: 'e_waste', label: 'E-Waste' },
  { value: 'hazardous_waste', label: 'Hazardous' },
];

export function WasteSegregationWidget() {
  const [search, setSearch] = useState('');
  const [streamFilter, setStreamFilter] = useState<WasteStream | 'all'>('all');
  const [selectedId, setSelectedId] = useState<string>(WASTE_SEGREGATION_ITEMS[0].id);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return WASTE_SEGREGATION_ITEMS.filter((item) => {
      const matchesStream = streamFilter === 'all' || item.stream === streamFilter;
      if (!matchesStream) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.examples.some((ex) => ex.toLowerCase().includes(q)) ||
        item.disposalMethod.toLowerCase().includes(q)
      );
    });
  }, [search, streamFilter]);

  const activeItem =
    filteredItems.find((item) => item.id === selectedId) ?? filteredItems[0] ?? null;

  return (
    <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl overflow-hidden">
      <div className="p-5 sm:p-6 border-b border-[var(--border)] bg-[var(--background)]/60 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h3 className="font-serif text-xl sm:text-2xl font-bold text-[var(--foreground)]">
              Interactive Waste Segregation Selector
            </h3>
            <p className="text-xs sm:text-sm text-[var(--muted-foreground)] mt-1">
              Search an item or filter by waste stream to inspect bin placement, recyclability, and safety rules.
            </p>
          </div>

          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-[var(--muted-foreground)] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search item (e.g. battery, milk pouch)..."
              aria-label="Search waste items"
              className="w-full pl-9 pr-3 py-2 text-sm border border-[var(--input)] bg-[var(--background)] text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] rounded-[10px] focus:outline-none focus:border-[var(--brand-green)]"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {STREAM_FILTERS.map((filter) => (
            <button
              key={filter.value}
              type="button"
              onClick={() => setStreamFilter(filter.value)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-[10px] border transition-colors ${
                streamFilter === filter.value
                  ? 'bg-[var(--hero-primary)] text-[var(--hero-primary-foreground)] border-[var(--hero-primary)]'
                  : 'bg-[var(--background)] text-[var(--muted-foreground)] border-[var(--border)] hover:border-[var(--brand-green)] hover:text-[var(--foreground)]'
              }`}
            >
              {filter.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Item Selector List */}
        <div className="lg:col-span-5 border-b lg:border-b-0 lg:border-r border-[var(--border)] max-h-[420px] overflow-y-auto divide-y divide-[var(--border)]">
          {filteredItems.length === 0 ? (
            <div className="p-6 text-sm text-[var(--muted-foreground)]">
              No matching waste items found. Try searching a broader term like &ldquo;plastic&rdquo; or &ldquo;battery&rdquo;.
            </div>
          ) : (
            filteredItems.map((item) => {
              const streamMeta = WASTE_STREAM_META[item.stream];
              const isSelected = activeItem?.id === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedId(item.id)}
                  className={`w-full text-left px-5 py-3.5 transition-colors flex items-start justify-between gap-3 ${
                    isSelected ? 'bg-[var(--brand-green-soft)]' : 'hover:bg-[var(--muted)]/60'
                  }`}
                >
                  <div>
                    <div className="text-sm font-semibold text-[var(--foreground)]">{item.name}</div>
                    <div className="text-xs text-[var(--muted-foreground)] mt-0.5">
                      {item.examples.slice(0, 3).join(', ')}
                    </div>
                  </div>
                  <span
                    className={`shrink-0 px-2 py-0.5 text-[11px] font-medium rounded-md ${streamMeta.badgeBg} ${streamMeta.badgeText}`}
                  >
                    {streamMeta.binName.split(' ')[0]}
                  </span>
                </button>
              );
            })
          )}
        </div>

        {/* Selected Item Detail Inspector */}
        <div className="lg:col-span-7 p-6 sm:p-8">
          {activeItem ? (
            <div className="space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-[var(--border)]">
                <div>
                  <span
                    className={`inline-block px-2.5 py-1 text-xs font-semibold rounded-md mb-2 ${
                      WASTE_STREAM_META[activeItem.stream].badgeBg
                    } ${WASTE_STREAM_META[activeItem.stream].badgeText}`}
                  >
                    {WASTE_STREAM_META[activeItem.stream].label}
                  </span>
                  <h4 className="font-serif text-2xl font-bold text-[var(--foreground)]">
                    {activeItem.name}
                  </h4>
                </div>
                <div className="text-left sm:text-right">
                  <div className="text-[11px] uppercase tracking-wider text-[var(--muted-foreground)] font-semibold">
                    Recommended Channel
                  </div>
                  <div className="text-sm font-bold text-[var(--brand-green)] mt-0.5">
                    {activeItem.binColor}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 bg-[var(--background)] border border-[var(--border)] rounded-xl">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--brand-green)] mb-1.5">
                    <CheckCircle2 className="w-4 h-4" />
                    Correct Disposal Method
                  </div>
                  <p className="text-sm text-[var(--muted-foreground)] leading-relaxed">
                    {activeItem.disposalMethod}
                  </p>
                </div>

                <div className="p-4 bg-[var(--background)] border border-[var(--border)] rounded-xl">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--hero-primary)] mb-1.5">
                    <Recycle className="w-4 h-4" />
                    Recycling Appropriateness: {activeItem.recyclingAppropriate}
                  </div>
                  <p className="text-sm text-[var(--muted-foreground)] leading-relaxed">
                    {activeItem.recyclingGuidance}
                  </p>
                </div>
              </div>

              <div className="p-4 bg-amber-500/10 border border-amber-500/35 rounded-xl">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-400 mb-1">
                  <AlertTriangle className="w-4 h-4" />
                  Safety &amp; Contamination Guidance
                </div>
                <p className="text-sm text-[var(--foreground)] leading-relaxed">
                  {activeItem.safetyGuidance}
                </p>
              </div>

              <div>
                <div className="text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)] mb-2">
                  Common Everyday Examples
                </div>
                <div className="flex flex-wrap gap-2">
                  {activeItem.examples.map((ex) => (
                    <span
                      key={ex}
                      className="px-2.5 py-1 text-xs bg-[var(--background)] border border-[var(--border)] rounded-md text-[var(--foreground)]"
                    >
                      {ex}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="text-sm text-[var(--muted-foreground)]">Select an item from the list to inspect disposal guidance.</div>
          )}
        </div>
      </div>
    </div>
  );
}
