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
    <div className="bg-white border border-[#D5DCD2] rounded-sm overflow-hidden">
      <div className="p-5 sm:p-6 border-b border-[#D5DCD2] bg-[#FBFBF8] space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h3 className="font-display text-xl font-bold text-[#173D32]">
              Interactive Waste Segregation Selector
            </h3>
            <p className="text-xs sm:text-sm text-[#526057]">
              Search an item or filter by waste stream to inspect bin placement, recyclability, and safety rules.
            </p>
          </div>

          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-[#526057] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search item (e.g. battery, milk pouch)..."
              aria-label="Search waste items"
              className="w-full pl-9 pr-3 py-2 text-sm border border-[#C6D0C3] bg-white rounded-sm focus:outline-none focus:border-[#173D32]"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {STREAM_FILTERS.map((filter) => (
            <button
              key={filter.value}
              type="button"
              onClick={() => setStreamFilter(filter.value)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-sm border transition-colors ${
                streamFilter === filter.value
                  ? 'bg-[#173D32] text-white border-[#173D32]'
                  : 'bg-white text-[#3D4A42] border-[#D5DCD2] hover:border-[#173D32]'
              }`}
            >
              {filter.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Item Selector List */}
        <div className="lg:col-span-5 border-b lg:border-b-0 lg:border-r border-[#D5DCD2] max-h-[420px] overflow-y-auto divide-y divide-[#ECEFE9]">
          {filteredItems.length === 0 ? (
            <div className="p-6 text-sm text-[#526057]">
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
                    isSelected ? 'bg-[#EEF2EC]' : 'hover:bg-[#F6F5EF]'
                  }`}
                >
                  <div>
                    <div className="text-sm font-semibold text-[#173D32]">{item.name}</div>
                    <div className="text-xs text-[#526057] mt-0.5">
                      {item.examples.slice(0, 3).join(', ')}
                    </div>
                  </div>
                  <span
                    className={`shrink-0 px-2 py-0.5 text-[11px] font-medium rounded-sm ${streamMeta.badgeBg} ${streamMeta.badgeText}`}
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
              <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-[#ECEFE9]">
                <div>
                  <span
                    className={`inline-block px-2.5 py-1 text-xs font-semibold rounded-sm mb-2 ${
                      WASTE_STREAM_META[activeItem.stream].badgeBg
                    } ${WASTE_STREAM_META[activeItem.stream].badgeText}`}
                  >
                    {WASTE_STREAM_META[activeItem.stream].label}
                  </span>
                  <h4 className="font-display text-2xl font-bold text-[#173D32]">
                    {activeItem.name}
                  </h4>
                </div>
                <div className="text-left sm:text-right">
                  <div className="text-[11px] uppercase tracking-wider text-[#526057] font-semibold">
                    Recommended Channel
                  </div>
                  <div className="text-sm font-bold text-[#173D32] mt-0.5">
                    {activeItem.binColor}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 bg-[#F6F5EF] border border-[#D5DCD2] rounded-sm">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#173D32] mb-1.5">
                    <CheckCircle2 className="w-4 h-4 text-[#32745A]" />
                    Correct Disposal Method
                  </div>
                  <p className="text-sm text-[#3D4A42] leading-relaxed">
                    {activeItem.disposalMethod}
                  </p>
                </div>

                <div className="p-4 bg-[#F6F5EF] border border-[#D5DCD2] rounded-sm">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#173D32] mb-1.5">
                    <Recycle className="w-4 h-4 text-[#4B9EB4]" />
                    Recycling Appropriateness: {activeItem.recyclingAppropriate}
                  </div>
                  <p className="text-sm text-[#3D4A42] leading-relaxed">
                    {activeItem.recyclingGuidance}
                  </p>
                </div>
              </div>

              <div className="p-4 bg-[#D49A42]/10 border border-[#D49A42]/35 rounded-sm">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#845714] mb-1">
                  <AlertTriangle className="w-4 h-4" />
                  Safety &amp; Contamination Guidance
                </div>
                <p className="text-sm text-[#3D4A42] leading-relaxed">
                  {activeItem.safetyGuidance}
                </p>
              </div>

              <div>
                <div className="text-xs font-semibold uppercase tracking-wider text-[#526057] mb-2">
                  Common Everyday Examples
                </div>
                <div className="flex flex-wrap gap-2">
                  {activeItem.examples.map((ex) => (
                    <span
                      key={ex}
                      className="px-2.5 py-1 text-xs bg-white border border-[#D5DCD2] rounded-sm text-[#202923]"
                    >
                      {ex}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="text-sm text-[#526057]">Select an item from the list to inspect disposal guidance.</div>
          )}
        </div>
      </div>
    </div>
  );
}
