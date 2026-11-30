import React, { useEffect, useState } from 'react';
import {
  Bookmark,
  Building2,
  Check,
  CheckCircle2,
  Eye,
  FileCheck2,
  Lock,
  MessageCircle,
  Printer,
  Send,
  Share2,
  ShieldCheck,
  X,
} from 'lucide-react';
import { ClientSession, LeadRecord, TraspasoListing } from '../types/portal';
import { formatMxn } from '../data/properties';
import { buildWhatsAppHref } from './WhatsAppButton';

interface TraspasoModalProps {
  traspaso: TraspasoListing | null;
  allTraspasos: TraspasoListing[];
  savedIds: string[];
  clientSession?: ClientSession | null;
  whatsappEnabled?: boolean;
  whatsappNumber?: string;
  onToggleSave: (id: string) => void;
  onSelectSimilar: (item: TraspasoListing) => void;
  onClose: () => void;
  onCreateLead: (
    lead: Omit<LeadRecord, 'id' | 'createdAt' | 'status' | 'internalNotes'>
  ) => Promise<void>;
}

export const TraspasoModal: React.FC<TraspasoModalProps> = ({
  traspaso,
  allTraspasos,
  savedIds,
  clientSession,
  whatsappEnabled = true,
  whatsappNumber = '525623373050',
  onToggleSave,
  onSelectSimilar,
  onClose,
  onCreateLead,
}) => {
  const [imgError, setImgError] = useState(false);
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);
  const [copiedLink, setCopiedLink] = useState(false);
  const [shareFallbackUrl, setShareFallbackUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [visitorName, setVisitorName] = useState('');
  const [visitorEmail, setVisitorEmail] = useState('');
  const [visitorPhone, setVisitorPhone] = useState('');
  const [visitorMessage, setVisitorMessage] = useState('');
  const [humanVerified, setHumanVerified] = useState(false);
  const [honeypot, setHoneypot] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (!traspaso) return;
    setImgError(false);
    setActivePhotoIndex(0);
    setCopiedLink(false);
    setShareFallbackUrl('');
    setSubmitting(false);
    setSubmitted(false);
    setFormError('');
    setHumanVerified(false);
    setHoneypot('');
    setVisitorName(clientSession?.fullName ?? '');
    setVisitorEmail(clientSession?.email ?? '');
    setVisitorPhone(clientSession?.whatsapp ?? '');
    setVisitorMessage(
      `Hola, me interesa obtener más información sobre el traspaso "${traspaso.title}" (ID: ${traspaso.folio}). Me gustaría saber si las ventas son auditables y si es posible agendar una visita.`
    );
  }, [traspaso?.id, clientSession]);

  useEffect(() => {
    if (!traspaso) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [traspaso, onClose]);

  if (!traspaso) return null;

  const photos =
    traspaso.gallery && traspaso.gallery.length > 0 ? traspaso.gallery : [traspaso.image];
  const currentPhoto = photos[activePhotoIndex] ?? traspaso.image;
  const isSaved = savedIds.includes(traspaso.id);

  const marginPct =
    traspaso.monthlySalesMxn > 0
      ? ((traspaso.monthlyNetProfitMxn / traspaso.monthlySalesMxn) * 100).toFixed(1)
      : '0.0';

  const rentPerM2 =
    traspaso.areaM2 > 0 ? Math.round(traspaso.monthlyRentMxn / traspaso.areaM2) : 0;

  const payback =
    traspaso.paybackMonths > 0
      ? traspaso.paybackMonths
      : traspaso.monthlyNetProfitMxn > 0
      ? Math.max(1, Math.round(traspaso.priceMxn / traspaso.monthlyNetProfitMxn))
      : 0;

  const similarTraspasos = allTraspasos
    .filter((t) => t.id !== traspaso.id && t.status !== 'Oculto')
    .sort((a, b) => {
      const aMatch = Number(a.giro === traspaso.giro) + Number(a.state === traspaso.state);
      const bMatch = Number(b.giro === traspaso.giro) + Number(b.state === traspaso.state);
      return bMatch - aMatch;
    })
    .slice(0, 3);

  const handleCopyShareLink = async () => {
    const shareUrl = `${window.location.origin}/?folio=${encodeURIComponent(traspaso.folio)}#traspasos`;
    try {
      if (!navigator.clipboard?.writeText) {
        throw new Error('Clipboard unavailable');
      }
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      setShareFallbackUrl('');
      window.setTimeout(() => setCopiedLink(false), 2500);
    } catch {
      setCopiedLink(false);
      setShareFallbackUrl(shareUrl);
    }
  };

  const handlePrintDossier = () => {
    window.print();
  };

  const handleSubmitInquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting || honeypot.trim() !== '') return;
    if (!visitorName.trim() || !visitorEmail.includes('@') || visitorPhone.trim().length < 8) {
      setFormError('Por favor ingresa tu nombre completo, correo válido y teléfono a 8+ dígitos.');
      return;
    }
    if (!humanVerified) {
      setFormError('Por favor confirma la casilla de verificación humana anti-spam.');
      return;
    }
    setFormError('');
    setSubmitting(true);
    try {
      await onCreateLead({
        name: visitorName.trim(),
        email: visitorEmail.trim(),
        phone: visitorPhone.trim(),
        intent: `Traspaso · ${traspaso.giro}`,
        source: 'Ficha de traspaso',
        propertyId: traspaso.id,
        propertyTitle: traspaso.title,
        propertyFolio: traspaso.folio,
        notes: visitorMessage.trim(),
        assignedAdvisor: traspaso.advisor.name,
      });
      setSubmitted(true);
    } catch (err) {
      setFormError(
        err instanceof Error
          ? err.message
          : 'No se pudo enviar tu consulta. Por favor intenta de nuevo.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const cleanWa = whatsappNumber.replace(/\D/g, '');

  return (
    <div
      className="print-dossier-overlay fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-6 bg-[#161513]/75 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-traspaso-title"
      onClick={onClose}
    >
      <div
        className="print-dossier-card relative w-full max-w-5xl max-h-[93vh] overflow-y-auto bg-white border border-[#E6E2E8] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Dark Editorial Bar (matching Screenshot 2) */}
        <div className="sticky top-0 z-20 flex items-center justify-between gap-3 px-4 sm:px-6 py-3.5 bg-[#161513] text-white border-b border-[#292524]">
          <div className="flex items-center flex-wrap gap-2 text-xs min-w-0">
            <span className="font-semibold uppercase tracking-[0.14em] text-[#D88FD4]">
              Ficha Técnica Oficial
            </span>
            <span className="font-mono text-white/80">ID: {traspaso.folio}</span>
            {traspaso.documentVerified && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-[#052E16] border border-[#16A34A]/40 text-[#4ADE80] text-[11px] font-medium">
                <ShieldCheck className="w-3 h-3" />
                <span>Verificación Documental Aprobada</span>
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0 print:hidden">
            <button
              type="button"
              onClick={() => onToggleSave(traspaso.id)}
              aria-label={isSaved ? 'Quitar de favoritos' : 'Guardar traspaso'}
              className={`w-8 h-8 inline-flex items-center justify-center border transition-colors cursor-pointer ${
                isSaved
                  ? 'bg-[#892B84] border-[#892B84] text-white'
                  : 'border-white/20 text-white/80 hover:border-white'
              }`}
            >
              <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
            </button>
            <button
              type="button"
              onClick={handleCopyShareLink}
              title="Copiar enlace directo"
              className="h-8 px-2.5 inline-flex items-center gap-1.5 border border-white/20 text-xs text-white/85 hover:border-white cursor-pointer"
            >
              {copiedLink ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#4ADE80]" />
                  <span className="hidden sm:inline">Enlace copiado</span>
                </>
              ) : (
                <>
                  <Share2 className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Compartir</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={handlePrintDossier}
              title="Imprimir o guardar ficha en PDF"
              className="h-8 px-2.5 inline-flex items-center gap-1.5 border border-white/20 text-xs text-white/85 hover:border-white cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">PDF</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar ficha de traspaso"
              className="w-8 h-8 inline-flex items-center justify-center border border-white/20 text-white hover:border-[#D88FD4] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {shareFallbackUrl && (
          <div className="px-4 sm:px-6 py-2.5 bg-[#F9F5F9] border-b border-[#E6E2E8] flex flex-wrap items-center gap-2 text-xs print:hidden">
            <span className="text-[#57534E] font-medium">Copia el enlace directo:</span>
            <input
              type="text"
              readOnly
              value={shareFallbackUrl}
              onFocus={(e) => e.currentTarget.select()}
              className="flex-1 min-w-[200px] px-2.5 py-1 bg-white border border-[#E6E2E8] font-mono text-[11px] text-[#161513]"
            />
            <button
              type="button"
              onClick={() => setShareFallbackUrl('')}
              className="px-2 py-1 text-[#57534E] hover:text-[#161513] cursor-pointer"
            >
              Cerrar
            </button>
          </div>
        )}

        {/* Main Modal Content */}
        <div className="p-5 sm:p-8 space-y-8">
          {/* Header Metadata + Title */}
          <div>
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#57534E]">
              <span className="uppercase tracking-[0.14em] font-semibold text-[#892B84]">
                {traspaso.giro}
              </span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1">
                {traspaso.confidentialLocation && <Lock className="w-3 h-3 text-[#B45309]" />}
                <span>
                  {traspaso.confidentialLocation
                    ? `Ubicación confidencial · ${traspaso.state}`
                    : `${traspaso.zone}, ${traspaso.state}`}
                </span>
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono">Publicado: {traspaso.publishedAt}</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 font-mono">
                <Eye className="w-3 h-3" />
                <span>{traspaso.viewsCount} visitas</span>
              </span>
            </div>

            <h2
              id="modal-traspaso-title"
              className="mt-2 text-2xl sm:text-3xl font-semibold tracking-tight text-[#161513] leading-tight"
            >
              {traspaso.title}
            </h2>
          </div>

          {/* Gallery + Investment Sidebar */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Gallery */}
            <div className="lg:col-span-7 space-y-3">
              <div className="relative aspect-[16/10] w-full bg-[#F9F8FA] border border-[#E6E2E8] overflow-hidden">
                {!imgError && currentPhoto ? (
                  <img
                    src={currentPhoto}
                    alt={traspaso.title}
                    referrerPolicy="no-referrer"
                    onError={() => setImgError(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-[#57534E]">
                    <Building2 className="w-9 h-9" />
                    <span className="text-sm font-medium">{traspaso.title}</span>
                  </div>
                )}
                {photos.length > 0 && (
                  <span className="absolute bottom-3 right-3 px-2.5 py-1 bg-[#161513]/80 text-white text-[11px] font-mono tabular-nums">
                    Foto {activePhotoIndex + 1} de {photos.length}
                  </span>
                )}
              </div>

              {photos.length > 1 && (
                <div className="flex items-center gap-2 overflow-x-auto pb-1 print:hidden">
                  {photos.map((url, idx) => (
                    <button
                      key={`${url.slice(0, 24)}-${idx}`}
                      type="button"
                      onClick={() => {
                        setActivePhotoIndex(idx);
                        setImgError(false);
                      }}
                      className={`w-16 h-12 shrink-0 border overflow-hidden cursor-pointer ${
                        idx === activePhotoIndex
                          ? 'border-[#892B84] ring-1 ring-[#892B84]'
                          : 'border-[#E6E2E8] opacity-75 hover:opacity-100'
                      }`}
                    >
                      <img
                        src={url}
                        alt={`Miniatura ${idx + 1}`}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Right Investment Summary Card */}
            <div className="lg:col-span-5 bg-[#F9F8FA] border border-[#E6E2E8] p-5 sm:p-6 space-y-4">
              <div>
                <p className="text-[11px] uppercase tracking-[0.16em] text-[#57534E] font-semibold">
                  Monto de Inversión (Traspaso)
                </p>
                <p className="mt-1 font-mono text-3xl font-semibold text-[#161513] tabular-nums">
                  {formatMxn(traspaso.priceMxn)}
                </p>
                {traspaso.includesInventorySummary && (
                  <p className="mt-1 text-xs text-[#57534E]">
                    {traspaso.includesInventorySummary}
                  </p>
                )}
              </div>

              <div className="bg-white border border-[#E6E2E8] p-4 space-y-2.5 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#57534E]">Renta Mensual del Local:</span>
                  <span className="font-mono font-semibold text-[#161513] tabular-nums">
                    {formatMxn(traspaso.monthlyRentMxn)} MXN/mes
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#57534E]">Ventas Promedio Mensuales:</span>
                  <span className="font-mono font-semibold text-[#161513] tabular-nums">
                    {formatMxn(traspaso.monthlySalesMxn)} MXN
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#57534E]">Utilidad Mensual Estimada:</span>
                  <span className="font-mono font-semibold text-[#15803D] tabular-nums">
                    {formatMxn(traspaso.monthlyNetProfitMxn)} ({marginPct}%)
                  </span>
                </div>
                <div className="pt-2 border-t border-[#E6E2E8] flex items-center justify-between gap-2">
                  <span className="text-[#57534E]">Retorno de Inversión Est.:</span>
                  <span className="font-mono font-semibold text-[#892B84] tabular-nums">
                    {payback > 0 ? `${payback} meses` : 'Por evaluar'}
                  </span>
                </div>
              </div>

              {whatsappEnabled && cleanWa && (
                <a
                  href={buildWhatsAppHref(
                    whatsappNumber,
                    `Qué tal, me gustaría información sobre el traspaso "${traspaso.title}" (${traspaso.folio}).`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3 px-4 bg-[#16A34A] hover:bg-[#15803D] text-white text-xs font-semibold transition-colors inline-flex items-center justify-center gap-2 print:hidden"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Contactar por WhatsApp</span>
                </a>
              )}

              <div className="text-center text-xs text-[#57534E]">
                Asesora / Responsable:{' '}
                <span className="font-semibold text-[#161513]">
                  {traspaso.sellerLabel || traspaso.advisor.name}
                </span>
              </div>

              <div className="pt-3 border-t border-[#E6E2E8] space-y-1.5 text-xs">
                <p className="inline-flex items-center gap-2 text-[#15803D] font-medium">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  <span>Traspaso con contrato de cesión</span>
                </p>
                <p className="inline-flex items-center gap-2 text-[#892B84] font-medium">
                  <FileCheck2 className="w-3.5 h-3.5 shrink-0" />
                  <span>Due Diligence y revisión de arrendamiento</span>
                </p>
              </div>
            </div>
          </div>

          {/* Financial Metrics & Operational Breakdown */}
          <section className="space-y-3">
            <h3 className="font-sans text-base font-semibold text-[#161513]">
              Métricas Financieras y Desglose Operativo
            </h3>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
              <div className="bg-[#F9F8FA] border border-[#E6E2E8] p-4">
                <p className="text-[11px] uppercase tracking-[0.12em] text-[#57534E]">
                  Ventas Promedio / Mes
                </p>
                <p className="mt-1.5 font-mono text-xl font-semibold text-[#161513] tabular-nums">
                  {formatMxn(traspaso.monthlySalesMxn)}
                </p>
                <p className="mt-1 text-[11px] text-[#57534E]">Facturación demostrable</p>
              </div>

              <div className="bg-[#F9F8FA] border border-[#E6E2E8] p-4">
                <p className="text-[11px] uppercase tracking-[0.12em] text-[#57534E]">
                  Utilidad Neta / Mes
                </p>
                <p className="mt-1.5 font-mono text-xl font-semibold text-[#15803D] tabular-nums">
                  {formatMxn(traspaso.monthlyNetProfitMxn)}
                </p>
                <p className="mt-1 text-[11px] text-[#15803D] font-medium">
                  Margen libre: {marginPct}%
                </p>
              </div>

              <div className="bg-[#F9F8FA] border border-[#E6E2E8] p-4">
                <p className="text-[11px] uppercase tracking-[0.12em] text-[#57534E]">
                  Costo de Renta / Mes
                </p>
                <p className="mt-1.5 font-mono text-xl font-semibold text-[#161513] tabular-nums">
                  {formatMxn(traspaso.monthlyRentMxn)}
                </p>
                <p className="mt-1 text-[11px] text-[#57534E] font-mono tabular-nums">
                  {rentPerM2 > 0 ? `${rentPerM2} MXN/m²` : 'Renta fija mensual'}
                </p>
              </div>

              <div className="bg-[#F9F8FA] border border-[#E6E2E8] p-4">
                <p className="text-[11px] uppercase tracking-[0.12em] text-[#57534E]">
                  Payback / ROI
                </p>
                <p className="mt-1.5 font-mono text-xl font-semibold text-[#892B84] tabular-nums">
                  {payback > 0 ? `${payback} meses` : 'Consultar'}
                </p>
                <p className="mt-1 text-[11px] text-[#57534E]">Recuperación estimada</p>
              </div>
            </div>
          </section>

          {/* Technical Sheet in 3 Columns */}
          <section className="space-y-3">
            <h3 className="font-sans text-base font-semibold text-[#161513]">
              Ficha Técnica del Inmueble y Operación
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Installations */}
              <div className="border border-[#E6E2E8] p-4 space-y-2.5 text-xs">
                <p className="font-semibold text-[#892B84] pb-2 border-b border-[#E6E2E8]">
                  Instalaciones
                </p>
                <div className="flex justify-between gap-2">
                  <span className="text-[#57534E]">Superficie Total:</span>
                  <span className="font-semibold text-[#161513] font-mono">
                    {traspaso.areaM2} m²
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-[#57534E]">Plantilla de Empleados:</span>
                  <span className="font-semibold text-[#161513]">
                    {traspaso.employeesCount} personas
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-[#57534E]">Antigüedad del Negocio:</span>
                  <span className="font-semibold text-[#161513]">
                    {traspaso.businessAgeYears} años
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-[#57534E]">Estado de Operación:</span>
                  <span className="font-semibold text-[#15803D]">
                    {traspaso.operatingStatus}
                  </span>
                </div>
              </div>

              {/* Lease Terms */}
              <div className="border border-[#E6E2E8] p-4 space-y-2.5 text-xs">
                <p className="font-semibold text-[#892B84] pb-2 border-b border-[#E6E2E8]">
                  Términos del Arrendamiento
                </p>
                <div className="flex justify-between gap-2">
                  <span className="text-[#57534E]">Vigencia Restante:</span>
                  <span className="font-semibold text-[#161513]">
                    {traspaso.leaseRemainingYears} años
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-[#57534E]">Renovación con Propietario:</span>
                  <span className="font-semibold text-[#15803D]">
                    {traspaso.leaseRenewalGuaranteed ? 'Garantizada' : 'Por negociar'}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-[#57534E]">Depósito en Garantía:</span>
                  <span className="font-semibold text-[#161513]">
                    {traspaso.securityDepositMonths}{' '}
                    {traspaso.securityDepositMonths === 1 ? 'mes' : 'meses'}
                  </span>
                </div>
                {traspaso.guaranteeRequirement && (
                  <div className="pt-1 border-t border-[#E6E2E8]/60">
                    <p className="text-[#57534E]">Requisito de Garantía:</p>
                    <p className="mt-0.5 font-semibold text-[#161513]">
                      {traspaso.guaranteeRequirement}
                    </p>
                  </div>
                )}
              </div>

              {/* Licenses & Legal */}
              <div className="border border-[#E6E2E8] p-4 space-y-2.5 text-xs">
                <p className="font-semibold text-[#892B84] pb-2 border-b border-[#E6E2E8]">
                  Licencias y Aspectos Legales
                </p>
                <div className="flex justify-between gap-2">
                  <span className="text-[#57534E]">Licencia de Alcoholes:</span>
                  <span className="font-semibold text-[#161513] text-right">
                    {traspaso.alcoholLicense || 'No requerida'}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-[#57534E]">Marca en IMPI:</span>
                  <span className="font-semibold text-[#15803D] text-right">
                    {traspaso.trademarkImpi || 'Consultar'}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-[#57534E]">Sociedad / RFC limpia:</span>
                  <span className="font-semibold text-[#15803D] text-right">
                    {traspaso.companyRfcClean || 'Al corriente'}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-[#57534E]">Avisos Sanitarios:</span>
                  <span className="font-semibold text-[#15803D] text-right">
                    {traspaso.sanitaryNotice || 'En orden'}
                  </span>
                </div>
              </div>
            </div>
          </section>

          {/* Business Story & Transfer Reason */}
          <section className="space-y-4">
            <h3 className="font-sans text-base font-semibold text-[#161513]">
              Historia del Negocio y Descripción Detallada
            </h3>
            <p className="text-sm leading-relaxed text-[#44403C]">{traspaso.description}</p>

            {traspaso.transferReason && (
              <div className="bg-[#F9F8FA] border border-[#E6E2E8] border-l-4 border-l-[#892B84] p-4">
                <p className="text-[11px] uppercase tracking-[0.14em] text-[#892B84] font-semibold">
                  Motivo del traspaso
                </p>
                <p className="mt-1 text-sm italic text-[#161513]">
                  &ldquo;{traspaso.transferReason}&rdquo;
                </p>
              </div>
            )}
          </section>

          {/* Included Inventory & Assets */}
          {traspaso.inventoryItems.length > 0 && (
            <section className="space-y-3">
              <h3 className="font-sans text-base font-semibold text-[#161513] inline-flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#15803D]" />
                <span>Inventario, Mobiliario y Activos Incluidos</span>
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {traspaso.inventoryItems.map((item, idx) => (
                  <div
                    key={`${item}-${idx}`}
                    className="flex items-start gap-2.5 p-3 bg-[#F9F8FA] border border-[#E6E2E8] text-xs text-[#161513]"
                  >
                    <CheckCircle2 className="w-4 h-4 text-[#892B84] shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Direct & Confidential Inquiry Form (LFPDPPP + Anti-Spam) */}
          <section className="bg-[#161513] text-white border border-[#292524] p-6 sm:p-8 print:hidden">
            {submitted ? (
              <div className="py-6 text-center space-y-3 max-w-lg mx-auto">
                <div className="w-10 h-10 bg-[#892B84] text-white inline-flex items-center justify-center">
                  <Check className="w-5 h-5" />
                </div>
                <h3 className="text-xl font-medium text-white">
                  Consulta confidencial enviada
                </h3>
                <p className="text-sm text-[#D6D3D1]">
                  {traspaso.advisor.name} recibió tu solicitud sobre el traspaso{' '}
                  <span className="font-mono text-white">{traspaso.folio}</span> y te contactará a
                  la brevedad para coordinar revisión documental y visita.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmitInquiry} className="space-y-4">
                <div className="text-center space-y-1 pb-2">
                  <p className="text-[11px] uppercase tracking-[0.18em] text-[#D88FD4] font-semibold">
                    Contacto Directo y Seguro
                  </p>
                  <h3 className="text-xl sm:text-2xl font-medium text-white">
                    Solicita Información o Agenda una Llamada
                  </h3>
                  <p className="text-xs text-[#A8A29E]">
                    Tus datos están protegidos conforme a la Ley Federal de Protección de Datos
                    Personales en Posesión de los Particulares (LFPDPPP).
                  </p>
                </div>

                {/* Anti-spam honeypot */}
                <input
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                  className="hidden"
                  aria-hidden="true"
                />

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  <div>
                    <label className="block text-xs text-[#D6D3D1] mb-1">
                      Tu Nombre Completo
                    </label>
                    <input
                      type="text"
                      value={visitorName}
                      onChange={(e) => setVisitorName(e.target.value)}
                      placeholder="Ej. Carlos Mendoza"
                      className="w-full px-3 py-2 text-xs bg-[#1F1D1A] border border-white/20 text-white focus:outline-none focus:border-[#D88FD4]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#D6D3D1] mb-1">
                      Correo Electrónico
                    </label>
                    <input
                      type="email"
                      value={visitorEmail}
                      onChange={(e) => setVisitorEmail(e.target.value)}
                      placeholder="ejemplo@correo.com"
                      className="w-full px-3 py-2 text-xs bg-[#1F1D1A] border border-white/20 text-white focus:outline-none focus:border-[#D88FD4]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#D6D3D1] mb-1">
                      Teléfono / WhatsApp
                    </label>
                    <input
                      type="tel"
                      value={visitorPhone}
                      onChange={(e) => setVisitorPhone(e.target.value)}
                      placeholder="10 dígitos"
                      className="w-full px-3 py-2 text-xs bg-[#1F1D1A] border border-white/20 text-white focus:outline-none focus:border-[#D88FD4]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-[#D6D3D1] mb-1">
                    Mensaje o Dudas Específicas
                  </label>
                  <textarea
                    rows={3}
                    value={visitorMessage}
                    onChange={(e) => setVisitorMessage(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-[#1F1D1A] border border-white/20 text-white focus:outline-none focus:border-[#D88FD4]"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 px-3.5 py-2.5 bg-[#1F1D1A] border border-white/15">
                  <label className="inline-flex items-center gap-2.5 text-xs text-[#D6D3D1] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={humanVerified}
                      onChange={(e) => setHumanVerified(e.target.checked)}
                      className="w-4 h-4 accent-[#892B84]"
                    />
                    <span>No soy un robot (Verificación de seguridad anti-spam)</span>
                  </label>
                  <span className="text-[11px] font-mono text-[#78716C]">
                    Consulta protegida LFPDPPP
                  </span>
                </div>

                {formError && <p className="text-xs text-[#FCA5A5]">{formError}</p>}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 px-4 bg-[#892B84] hover:bg-[#9E3599] text-white text-xs font-semibold transition-colors inline-flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{submitting ? 'Enviando consulta...' : 'Enviar Consulta Confidencial'}</span>
                </button>
              </form>
            )}
          </section>

          {/* Similar Traspasos */}
          {similarTraspasos.length > 0 && (
            <section className="space-y-3 pt-2 border-t border-[#E6E2E8] print:hidden">
              <h3 className="font-sans text-base font-semibold text-[#161513]">
                Traspasos Similares que Podrían Interesarte
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {similarTraspasos.map((sim) => (
                  <button
                    key={sim.id}
                    type="button"
                    onClick={() => onSelectSimilar(sim)}
                    className="text-left border border-[#E6E2E8] hover:border-[#892B84] bg-[#F9F8FA] p-3.5 transition-colors cursor-pointer space-y-1.5"
                  >
                    <p className="text-[11px] font-semibold text-[#892B84] truncate">{sim.giro}</p>
                    <p className="text-xs font-semibold text-[#161513] line-clamp-2">{sim.title}</p>
                    <p className="font-mono text-xs font-semibold text-[#161513] tabular-nums">
                      {formatMxn(sim.priceMxn)} · {sim.state}
                    </p>
                  </button>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
};
