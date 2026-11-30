import React, { useEffect, useMemo, useState } from 'react';
import { Bookmark, RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import { SiteContent, TraspasoListing, TraspasoOperatingStatus } from '../types/portal';
import { TraspasoCard } from './TraspasoCard';

type TraspasoSort = 'featured' | 'price-asc' | 'profit-desc' | 'payback-asc';

interface TraspasosSectionProps {
  traspasos: TraspasoListing[];
  siteContent: SiteContent;
  savedIds: string[];
  externalFilters?: { giro: string; state: string; nonce: number } | null;
  onToggleSave: (id: string) => void;
  onSelectTraspaso: (item: TraspasoListing) => void;
}

export const TraspasosSection: React.FC<TraspasosSectionProps> = ({
  traspasos,
  siteContent,
  savedIds,
  externalFilters,
  onToggleSave,
  onSelectTraspaso,
}) => {
  const [query, setQuery] = useState('');
  const [giroFilter, setGiroFilter] = useState('Todos');
  const [stateFilter, setStateFilter] = useState('Toda la República');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [maxRent, setMaxRent] = useState('');
  const [operatingFilter, setOperatingFilter] = useState<'Cualquiera' | TraspasoOperatingStatus>(
    'Cualquiera'
  );
  const [onlyVerified, setOnlyVerified] = useState(false);
  const [onlyUrgent, setOnlyUrgent] = useState(false);
  const [onlyAlcohol, setOnlyAlcohol] = useState(false);
  const [onlySaved, setOnlySaved] = useState(false);
  const [sortBy, setSortBy] = useState<TraspasoSort>('featured');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  useEffect(() => {
    if (!externalFilters || externalFilters.nonce <= 0) return;
    setGiroFilter(externalFilters.giro || 'Todos');
    setStateFilter(externalFilters.state || 'Toda la República');
    setOnlySaved(false);
  }, [externalFilters]);

  const activeTraspasos = useMemo(
    () => traspasos.filter((t) => t.status !== 'Oculto'),
    [traspasos]
  );

  const availableStates = useMemo(() => {
    const set = new Set<string>();
    activeTraspasos.forEach((t) => {
      if (t.state) set.add(t.state);
    });
    if (stateFilter !== 'Toda la República') {
      set.add(stateFilter);
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'es'));
  }, [activeTraspasos, stateFilter]);

  const availableGiros = useMemo(() => {
    const set = new Set<string>();
    activeTraspasos.forEach((t) => {
      if (t.giro) set.add(t.giro);
    });
    if (giroFilter !== 'Todos') {
      set.add(giroFilter);
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'es'));
  }, [activeTraspasos, giroFilter]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const minP = minPrice ? Number(minPrice) : 0;
    const maxP = maxPrice ? Number(maxPrice) : Infinity;
    const maxR = maxRent ? Number(maxRent) : Infinity;

    const list = traspasos.filter((t) => {
      if (t.status === 'Oculto') return false;
      if (giroFilter !== 'Todos' && t.giro !== giroFilter) return false;
      if (stateFilter !== 'Toda la República' && t.state !== stateFilter) return false;
      if (minP > 0 && t.priceMxn < minP) return false;
      if (maxP < Infinity && t.priceMxn > maxP) return false;
      if (maxR < Infinity && t.monthlyRentMxn > maxR) return false;
      if (operatingFilter !== 'Cualquiera' && t.operatingStatus !== operatingFilter) return false;
      if (onlyVerified && !t.verified) return false;
      if (onlyUrgent && !t.urgent) return false;
      if (
        onlyAlcohol &&
        (!t.alcoholLicense || /no requerida|^no$/i.test(t.alcoholLicense.trim()))
      ) {
        return false;
      }
      if (onlySaved && !savedIds.includes(t.id)) return false;

      if (q) {
        const haystack =
          `${t.title} ${t.giro} ${t.zone} ${t.state} ${t.folio} ${t.description}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === 'price-asc') {
      return [...list].sort((a, b) => a.priceMxn - b.priceMxn);
    }
    if (sortBy === 'profit-desc') {
      return [...list].sort((a, b) => b.monthlyNetProfitMxn - a.monthlyNetProfitMxn);
    }
    if (sortBy === 'payback-asc') {
      return [...list].sort((a, b) => (a.paybackMonths || 999) - (b.paybackMonths || 999));
    }
    return [...list].sort((a, b) => Number(b.featured) - Number(a.featured));
  }, [
    traspasos,
    query,
    giroFilter,
    stateFilter,
    minPrice,
    maxPrice,
    maxRent,
    operatingFilter,
    onlyVerified,
    onlyUrgent,
    onlyAlcohol,
    onlySaved,
    savedIds,
    sortBy,
  ]);

  const resetFilters = () => {
    setQuery('');
    setGiroFilter('Todos');
    setStateFilter('Toda la República');
    setMinPrice('');
    setMaxPrice('');
    setMaxRent('');
    setOperatingFilter('Cualquiera');
    setOnlyVerified(false);
    setOnlyUrgent(false);
    setOnlyAlcohol(false);
    setOnlySaved(false);
    setSortBy('featured');
  };

  return (
    <section
      id="traspasos"
      className="py-14 sm:py-20 lg:py-24 bg-white border-t border-[#E6E2E8]"
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 space-y-8">
        {/* Section Heading */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#E6E2E8]">
          <div className="max-w-2xl">
            <p className="text-xs uppercase tracking-[0.22em] text-[#892B84] font-semibold">
              {siteContent.traspasosKicker || 'Traspasos · Negocios en Operación'}
            </p>
            <h2 className="mt-2 text-3xl lg:text-4xl font-medium tracking-tight text-[#161513] [text-wrap:balance]">
              {siteContent.traspasosHeading || 'Traspasos e inversión comercial verificada'}
            </h2>
            {siteContent.traspasosSubtitle && (
              <p className="mt-3 text-sm leading-relaxed text-[#57534E]">
                {siteContent.traspasosSubtitle}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3 self-start lg:self-auto">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen((prev) => !prev)}
              className="lg:hidden inline-flex items-center gap-2 px-3.5 py-2 border border-[#E6E2E8] bg-[#F9F8FA] text-xs font-semibold text-[#161513] cursor-pointer"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#892B84]" />
              <span>{mobileFiltersOpen ? 'Ocultar filtros' : 'Filtros avanzados'}</span>
            </button>

            <button
              type="button"
              onClick={() => setOnlySaved((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border transition-colors cursor-pointer ${
                onlySaved
                  ? 'bg-[#892B84] text-white border-[#892B84]'
                  : 'bg-[#F9F8FA] text-[#161513] border-[#E6E2E8] hover:border-[#892B84]'
              }`}
            >
              <Bookmark className={`w-3.5 h-3.5 ${onlySaved ? 'fill-current' : ''}`} />
              <span>
                Guardados (
                {savedIds.filter((id) => activeTraspasos.some((t) => t.id === id)).length})
              </span>
            </button>

            <select
              aria-label="Ordenar traspasos"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as TraspasoSort)}
              className="px-3 py-2 text-xs bg-[#F9F8FA] border border-[#E6E2E8] text-[#161513] focus:outline-none focus:border-[#892B84]"
            >
              <option value="featured">Orden editorial</option>
              <option value="price-asc">Menor inversión</option>
              <option value="profit-desc">Mayor utilidad mensual</option>
              <option value="payback-asc">Menor retorno (ROI)</option>
            </select>
          </div>
        </div>

        {/* Layout: Left Advanced Filters + Right Cards Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Advanced Filters Sidebar */}
          <aside
            className={`lg:col-span-3 bg-[#F9F8FA] border border-[#E6E2E8] p-5 space-y-5 lg:sticky lg:top-24 ${
              mobileFiltersOpen ? 'block' : 'hidden lg:block'
            }`}
          >
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#E6E2E8]">
              <h3 className="font-sans text-sm font-semibold text-[#161513] inline-flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-[#892B84]" />
                <span>Filtros Avanzados</span>
              </h3>
              <button
                type="button"
                onClick={resetFilters}
                title="Limpiar filtros"
                className="text-[11px] font-medium text-[#57534E] hover:text-[#892B84] inline-flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Limpiar</span>
              </button>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#161513] mb-1.5">
                Palabra Clave o Zona
              </label>
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-[#57534E] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Ej. Roma, café, licencia..."
                  className="w-full pl-8 pr-3 py-2 text-xs bg-white border border-[#E6E2E8] focus:outline-none focus:border-[#892B84]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#161513] mb-1.5">
                Giro Comercial
              </label>
              <select
                value={giroFilter}
                onChange={(e) => setGiroFilter(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-white border border-[#E6E2E8] focus:outline-none focus:border-[#892B84]"
              >
                <option value="Todos">Todos los Giros</option>
                {availableGiros.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#161513] mb-1.5">
                Estado Geográfico
              </label>
              <select
                value={stateFilter}
                onChange={(e) => setStateFilter(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-white border border-[#E6E2E8] focus:outline-none focus:border-[#892B84]"
              >
                <option value="Toda la República">Toda la República</option>
                {availableStates.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#161513] mb-1.5">
                Rango de Inversión Traspaso (MXN)
              </label>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  min={0}
                  step={50000}
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                  placeholder="Mínimo"
                  className="w-full px-2.5 py-2 text-xs bg-white border border-[#E6E2E8] focus:outline-none focus:border-[#892B84]"
                />
                <input
                  type="number"
                  min={0}
                  step={50000}
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  placeholder="Máximo"
                  className="w-full px-2.5 py-2 text-xs bg-white border border-[#E6E2E8] focus:outline-none focus:border-[#892B84]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#161513] mb-1.5">
                Renta Mensual Máxima
              </label>
              <input
                type="number"
                min={0}
                step={5000}
                value={maxRent}
                onChange={(e) => setMaxRent(e.target.value)}
                placeholder="Hasta $MXN / mes"
                className="w-full px-3 py-2 text-xs bg-white border border-[#E6E2E8] focus:outline-none focus:border-[#892B84]"
              />
            </div>

            <div>
              <p className="text-xs font-medium text-[#161513] mb-2">Estatus del Negocio</p>
              <div className="space-y-1.5 text-xs text-[#57534E]">
                {(
                  [
                    { value: 'Cualquiera', label: 'Cualquiera' },
                    { value: 'En operación activa', label: 'En operación activa (en marcha)' },
                    { value: 'Cerrado / listo para abrir', label: 'Cerrado / listo para abrir' },
                  ] as const
                ).map((opt) => (
                  <label key={opt.value} className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="traspaso-op-status"
                      checked={operatingFilter === opt.value}
                      onChange={() => setOperatingFilter(opt.value)}
                      className="accent-[#892B84]"
                    />
                    <span>{opt.label}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="pt-2 border-t border-[#E6E2E8] space-y-2 text-xs text-[#57534E]">
              <p className="font-medium text-[#161513]">Condiciones Especiales</p>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={onlyVerified}
                  onChange={(e) => setOnlyVerified(e.target.checked)}
                  className="accent-[#892B84]"
                />
                <span>Documentación verificada</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={onlyUrgent}
                  onChange={(e) => setOnlyUrgent(e.target.checked)}
                  className="accent-[#892B84]"
                />
                <span>Traspasos urgentes</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={onlyAlcohol}
                  onChange={(e) => setOnlyAlcohol(e.target.checked)}
                  className="accent-[#892B84]"
                />
                <span>Con licencia de alcoholes</span>
              </label>
            </div>
          </aside>

          {/* Cards Grid */}
          <div className="lg:col-span-9 space-y-4">
            <div className="flex items-center justify-between text-xs text-[#57534E]">
              <span className="font-mono tabular-nums">
                {filtered.length}{' '}
                {filtered.length === 1 ? 'traspaso disponible' : 'traspasos disponibles'}
              </span>
            </div>

            {filtered.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {filtered.map((item) => (
                  <TraspasoCard
                    key={item.id}
                    traspaso={item}
                    isSaved={savedIds.includes(item.id)}
                    whatsappEnabled={siteContent.whatsappEnabled}
                    whatsappNumber={siteContent.whatsappNumber}
                    onToggleSave={onToggleSave}
                    onSelect={onSelectTraspaso}
                  />
                ))}
              </div>
            ) : (
              <div className="bg-[#F9F8FA] border border-[#E6E2E8] p-12 text-center space-y-4">
                <p className="font-editorial text-2xl text-[#161513]">
                  No encontramos traspasos con estos filtros.
                </p>
                <p className="text-sm text-[#57534E] max-w-md mx-auto">
                  Ajusta el giro comercial, estado o monto máximo de inversión para ver más
                  oportunidades disponibles.
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="px-4 py-2 bg-[#892B84] text-white text-xs font-semibold hover:bg-[#6E206A] transition-colors cursor-pointer"
                >
                  Restablecer filtros
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
