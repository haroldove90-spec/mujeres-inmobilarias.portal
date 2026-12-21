import React, { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  Bookmark,
  Building2,
  Lock,
  MessageCircle,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import { TraspasoListing } from '../types/portal';
import { formatMxn } from '../data/properties';
import { buildWhatsAppHref } from './WhatsAppButton';

interface TraspasoCardProps {
  traspaso: TraspasoListing;
  isSaved: boolean;
  whatsappEnabled?: boolean;
  whatsappNumber?: string;
  onToggleSave: (id: string) => void;
  onSelect: (traspaso: TraspasoListing) => void;
}

export const TraspasoCard: React.FC<TraspasoCardProps> = ({
  traspaso,
  isSaved,
  whatsappEnabled = true,
  whatsappNumber = '525623373050',
  onToggleSave,
  onSelect,
}) => {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [traspaso.image]);

  const marginPct =
    traspaso.monthlySalesMxn > 0
      ? ((traspaso.monthlyNetProfitMxn / traspaso.monthlySalesMxn) * 100).toFixed(1)
      : '0.0';

  const calculatedPayback =
    traspaso.paybackMonths > 0
      ? traspaso.paybackMonths
      : traspaso.monthlyNetProfitMxn > 0
      ? Math.max(1, Math.round(traspaso.priceMxn / traspaso.monthlyNetProfitMxn))
      : 0;

  const locationDisplay = traspaso.confidentialLocation
    ? `Confidencial (${traspaso.state})`
    : `${traspaso.zone}, ${traspaso.state}`;

  const cleanWa = whatsappNumber.replace(/\D/g, '');

  return (
    <article className="group bg-white border border-[#E6E2E8] flex flex-col transition-colors duration-200 hover:border-[#892B84]/55">
      {/* Top 4:3 Image + Overlay Badges + Financial Banner */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F9F8FA] border-b border-[#E6E2E8]">
        <button
          type="button"
          onClick={() => onSelect(traspaso)}
          className="block w-full h-full text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#892B84]"
          aria-label={`Ver ficha oficial de ${traspaso.title}`}
        >
          {!imgError && traspaso.image ? (
            <img
              src={traspaso.image}
              alt={traspaso.title}
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-[#57534E] bg-gradient-to-br from-[#F9F8FA] to-[#E6E2E8] p-4">
              <Building2 className="w-7 h-7" />
              <span className="text-xs font-medium text-center">{traspaso.title}</span>
            </div>
          )}
        </button>

        {/* Top Left Badges */}
        <div className="absolute top-3 left-3 flex flex-wrap items-center gap-1.5 pointer-events-none">
          {traspaso.verified && (
            <span className="inline-flex items-center gap-1 px-2 py-1 bg-[#161513]/85 text-white text-[10px] font-semibold tracking-wide">
              <ShieldCheck className="w-3 h-3 text-[#4ADE80]" />
              <span>Verificado</span>
            </span>
          )}
          {traspaso.urgent && (
            <span className="inline-flex items-center gap-1 px-2 py-1 bg-[#D97706] text-white text-[10px] font-semibold tracking-wide">
              <Zap className="w-3 h-3" />
              <span>Urgente</span>
            </span>
          )}
          {traspaso.status !== 'Disponible' && (
            <span className="px-2 py-1 bg-[#892B84] text-white text-[10px] font-semibold">
              {traspaso.status}
            </span>
          )}
        </div>

        {/* Save Button */}
        <button
          type="button"
          onClick={() => onToggleSave(traspaso.id)}
          aria-label={isSaved ? 'Quitar de guardados' : 'Guardar traspaso'}
          aria-pressed={isSaved}
          className={`absolute top-3 right-3 w-9 h-9 inline-flex items-center justify-center border transition-colors cursor-pointer ${
            isSaved
              ? 'bg-[#892B84] border-[#892B84] text-white'
              : 'bg-white/95 border-[#E6E2E8] text-[#161513] hover:border-[#892B84] hover:text-[#892B84]'
          }`}
        >
          <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
        </button>

        {/* Bottom Price & Monthly Rent Overlay */}
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent px-4 py-3 flex items-end justify-between gap-3 pointer-events-none">
          <div>
            <p className="text-[10px] uppercase tracking-[0.14em] text-white/80 font-semibold">
              Traspaso Inversión
            </p>
            <p className="font-mono text-lg sm:text-xl font-semibold text-white tabular-nums leading-tight">
              {formatMxn(traspaso.priceMxn)}
            </p>
          </div>
          <div className="text-right">
            <p className="text-[10px] text-white/75">Renta mensual</p>
            <p className="font-mono text-xs sm:text-sm font-semibold text-white tabular-nums">
              {formatMxn(traspaso.monthlyRentMxn)}
            </p>
          </div>
        </div>
      </div>

      {/* Card Body */}
      <div className="p-5 flex flex-col flex-1 justify-between gap-4 min-w-0">
        <div className="min-w-0 space-y-2">
          <div className="flex items-center justify-between gap-2 text-xs text-[#57534E]">
            <span className="font-semibold text-[#892B84] truncate">{traspaso.giro}</span>
            <span className="font-mono text-[11px] tabular-nums shrink-0">{traspaso.folio}</span>
          </div>

          <p
            className={`text-xs inline-flex items-center gap-1.5 ${
              traspaso.confidentialLocation
                ? 'text-[#B45309] font-medium'
                : 'text-[#57534E]'
            }`}
          >
            {traspaso.confidentialLocation && <Lock className="w-3 h-3 shrink-0" />}
            <span className="truncate">{locationDisplay}</span>
          </p>

          <h3 className="text-lg font-medium tracking-tight text-[#161513] leading-snug line-clamp-2">
            <button
              type="button"
              onClick={() => onSelect(traspaso)}
              className="text-left hover:text-[#892B84] transition-colors cursor-pointer"
            >
              {traspaso.title}
            </button>
          </h3>

          <p className="text-xs leading-relaxed text-[#57534E] line-clamp-2">
            {traspaso.description}
          </p>
        </div>

        {/* Financial Metrics Mini-Grid */}
        <div className="space-y-3.5">
          <div className="bg-[#F9F8FA] border border-[#E6E2E8] p-3 grid grid-cols-2 gap-3 text-xs">
            <div>
              <p className="text-[10px] uppercase tracking-[0.12em] text-[#57534E]">Ventas mes</p>
              <p className="mt-0.5 font-mono font-semibold text-[#161513] tabular-nums">
                {formatMxn(traspaso.monthlySalesMxn)}
              </p>
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-[0.12em] text-[#57534E]">Utilidad neta</p>
              <p className="mt-0.5 font-mono font-semibold text-[#15803D] tabular-nums">
                {formatMxn(traspaso.monthlyNetProfitMxn)}{' '}
                <span className="text-[11px] font-normal">({marginPct}%)</span>
              </p>
            </div>
            <div className="pt-2 border-t border-[#E6E2E8]">
              <p className="text-[10px] text-[#57534E]">Superficie</p>
              <p className="font-mono font-medium text-[#161513] tabular-nums">
                {traspaso.areaM2} m²
              </p>
            </div>
            <div className="pt-2 border-t border-[#E6E2E8]">
              <p className="text-[10px] text-[#57534E]">Retorno Est.</p>
              <p className="font-mono font-medium text-[#161513] tabular-nums">
                {calculatedPayback > 0 ? `${calculatedPayback} meses` : 'Por evaluar'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            {whatsappEnabled && cleanWa ? (
              <a
                href={buildWhatsAppHref(
                  whatsappNumber,
                  `Qué tal, me interesa información del traspaso "${traspaso.title}" (${traspaso.folio}).`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="py-2.5 px-3 border border-[#16A34A]/40 bg-[#F0FDF4] text-[#15803D] hover:bg-[#16A34A] hover:text-white text-xs font-semibold transition-colors inline-flex items-center justify-center gap-1.5"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>WhatsApp</span>
              </a>
            ) : (
              <div />
            )}

            <button
              type="button"
              onClick={() => onSelect(traspaso)}
              className={`py-2.5 px-3 bg-[#161513] hover:bg-[#892B84] text-white text-xs font-semibold transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer ${
                !whatsappEnabled || !cleanWa ? 'col-span-2' : ''
              }`}
            >
              <span>Ver Detalle</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
};
