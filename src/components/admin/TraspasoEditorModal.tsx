import React, { useEffect, useState } from 'react';
import { Plus, Trash2, Upload, X } from 'lucide-react';
import {
  Advisor,
  TraspasoListing,
  TraspasoOperatingStatus,
  TraspasoStatus,
} from '../../types/portal';
import { HERO_IMAGE, MEXICAN_STATES, TRASPASO_GIROS, formatMxn } from '../../data/properties';
import { sanitizeImageUrl, uploadPortalMedia } from '../../lib/imageUtils';

interface TraspasoEditorModalProps {
  isOpen: boolean;
  initialTraspaso: TraspasoListing | null;
  advisors: Advisor[];
  giros?: string[];
  onClose: () => void;
  onSave: (traspaso: TraspasoListing) => Promise<void>;
}

const DEFAULT_TRASPASO_IMAGE = HERO_IMAGE;

export const TraspasoEditorModal: React.FC<TraspasoEditorModalProps> = ({
  isOpen,
  initialTraspaso,
  advisors,
  giros,
  onClose,
  onSave,
}) => {
  const availableGiros = giros && giros.length > 0 ? giros : TRASPASO_GIROS;
  const [folio, setFolio] = useState('');
  const [title, setTitle] = useState('');
  const [giro, setGiro] = useState(TRASPASO_GIROS[0]);
  const [state, setState] = useState('Ciudad de México');
  const [zone, setZone] = useState('');
  const [confidentialLocation, setConfidentialLocation] = useState(false);
  const [status, setStatus] = useState<TraspasoStatus>('Disponible');
  const [featured, setFeatured] = useState(false);
  const [verified, setVerified] = useState(true);
  const [urgent, setUrgent] = useState(false);
  const [documentVerified, setDocumentVerified] = useState(true);

  // Financials
  const [priceMxn, setPriceMxn] = useState('1450000');
  const [monthlyRentMxn, setMonthlyRentMxn] = useState('42000');
  const [monthlySalesMxn, setMonthlySalesMxn] = useState('310000');
  const [monthlyNetProfitMxn, setMonthlyNetProfitMxn] = useState('86000');
  const [areaM2, setAreaM2] = useState('110');
  const [paybackMonths, setPaybackMonths] = useState('');
  const [includesInventorySummary, setIncludesInventorySummary] = useState(
    'Incluye todo el mobiliario, equipo y contratos vigentes.'
  );

  // Installations & Lease
  const [employeesCount, setEmployeesCount] = useState('4');
  const [businessAgeYears, setBusinessAgeYears] = useState('3');
  const [operatingStatus, setOperatingStatus] =
    useState<TraspasoOperatingStatus>('En operación activa');
  const [leaseRemainingYears, setLeaseRemainingYears] = useState('3');
  const [leaseRenewalGuaranteed, setLeaseRenewalGuaranteed] = useState(true);
  const [securityDepositMonths, setSecurityDepositMonths] = useState('2');
  const [guaranteeRequirement, setGuaranteeRequirement] = useState(
    'Póliza jurídica o aval con bien raíz'
  );

  // Licenses & Legal
  const [alcoholLicense, setAlcoholLicense] = useState('No requerida / No');
  const [trademarkImpi, setTrademarkImpi] = useState('Registrada y transferible');
  const [companyRfcClean, setCompanyRfcClean] = useState('Al corriente');
  const [sanitaryNotice, setSanitaryNotice] = useState('En orden');

  // Story & Inventory
  const [description, setDescription] = useState('');
  const [transferReason, setTransferReason] = useState('');
  const [inventoryText, setInventoryText] = useState('');

  // Media & Seller
  const [advisorId, setAdvisorId] = useState(advisors[0]?.id ?? '');
  const [sellerLabel, setSellerLabel] = useState('');
  const [gallery, setGallery] = useState<string[]>([DEFAULT_TRASPASO_IMAGE]);
  const [newImageUrl, setNewImageUrl] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    if (initialTraspaso) {
      setFolio(initialTraspaso.folio);
      setTitle(initialTraspaso.title);
      setGiro(initialTraspaso.giro);
      setState(initialTraspaso.state);
      setZone(initialTraspaso.zone);
      setConfidentialLocation(initialTraspaso.confidentialLocation);
      setStatus(initialTraspaso.status);
      setFeatured(initialTraspaso.featured);
      setVerified(initialTraspaso.verified);
      setUrgent(initialTraspaso.urgent);
      setDocumentVerified(initialTraspaso.documentVerified);
      setPriceMxn(String(initialTraspaso.priceMxn));
      setMonthlyRentMxn(String(initialTraspaso.monthlyRentMxn));
      setMonthlySalesMxn(String(initialTraspaso.monthlySalesMxn));
      setMonthlyNetProfitMxn(String(initialTraspaso.monthlyNetProfitMxn));
      setAreaM2(String(initialTraspaso.areaM2));
      setPaybackMonths(
        initialTraspaso.paybackMonths > 0 ? String(initialTraspaso.paybackMonths) : ''
      );
      setIncludesInventorySummary(initialTraspaso.includesInventorySummary);
      setEmployeesCount(String(initialTraspaso.employeesCount));
      setBusinessAgeYears(String(initialTraspaso.businessAgeYears));
      setOperatingStatus(initialTraspaso.operatingStatus);
      setLeaseRemainingYears(String(initialTraspaso.leaseRemainingYears));
      setLeaseRenewalGuaranteed(initialTraspaso.leaseRenewalGuaranteed);
      setSecurityDepositMonths(String(initialTraspaso.securityDepositMonths));
      setGuaranteeRequirement(initialTraspaso.guaranteeRequirement);
      setAlcoholLicense(initialTraspaso.alcoholLicense);
      setTrademarkImpi(initialTraspaso.trademarkImpi);
      setCompanyRfcClean(initialTraspaso.companyRfcClean);
      setSanitaryNotice(initialTraspaso.sanitaryNotice);
      setDescription(initialTraspaso.description);
      setTransferReason(initialTraspaso.transferReason);
      setInventoryText(initialTraspaso.inventoryItems.join('\n'));
      setAdvisorId(initialTraspaso.advisorId || advisors[0]?.id || '');
      setSellerLabel(initialTraspaso.sellerLabel);
      setGallery(
        initialTraspaso.gallery.length > 0
          ? initialTraspaso.gallery
          : [initialTraspaso.image || DEFAULT_TRASPASO_IMAGE]
      );
    } else {
      const code = Math.floor(1100 + Math.random() * 8800);
      setFolio(`TRP-${code}`);
      setTitle('');
      setGiro(TRASPASO_GIROS[0]);
      setState('Ciudad de México');
      setZone('');
      setConfidentialLocation(false);
      setStatus('Disponible');
      setFeatured(false);
      setVerified(true);
      setUrgent(false);
      setDocumentVerified(true);
      setPriceMxn('1250000');
      setMonthlyRentMxn('35000');
      setMonthlySalesMxn('250000');
      setMonthlyNetProfitMxn('70000');
      setAreaM2('120');
      setPaybackMonths('');
      setIncludesInventorySummary('Incluye todo el mobiliario, equipo y contratos vigentes.');
      setEmployeesCount('4');
      setBusinessAgeYears('3');
      setOperatingStatus('En operación activa');
      setLeaseRemainingYears('3');
      setLeaseRenewalGuaranteed(true);
      setSecurityDepositMonths('2');
      setGuaranteeRequirement('Póliza jurídica o aval con bien raíz');
      setAlcoholLicense('No requerida / No');
      setTrademarkImpi('Registrada y transferible');
      setCompanyRfcClean('Al corriente');
      setSanitaryNotice('En orden');
      setDescription('');
      setTransferReason('');
      setInventoryText('');
      setAdvisorId(advisors[0]?.id ?? '');
      setSellerLabel('Mujer Inmobiliaria · Área de Traspasos');
      setGallery([DEFAULT_TRASPASO_IMAGE]);
    }
    setNewImageUrl('');
    setError('');
  }, [isOpen, initialTraspaso, advisors]);

  if (!isOpen) return null;

  const numPrice = Number(priceMxn) || 0;
  const numSales = Number(monthlySalesMxn) || 0;
  const numProfit = Number(monthlyNetProfitMxn) || 0;
  const numRent = Number(monthlyRentMxn) || 0;
  const numArea = Number(areaM2) || 0;

  const autoMargin = numSales > 0 ? ((numProfit / numSales) * 100).toFixed(1) : '0.0';
  const autoRentPerM2 = numArea > 0 ? Math.round(numRent / numArea) : 0;
  const autoPayback =
    numProfit > 0 && numPrice > 0 ? Math.max(1, Math.round(numPrice / numProfit)) : 0;

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setError('');
    try {
      const uploaded = await Promise.all(
        Array.from(files).map((file) => uploadPortalMedia(file, 'traspasos'))
      );
      setGallery((prev) => [...prev, ...uploaded]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudieron subir las fotos.');
    }
    e.target.value = '';
  };

  const handleAddImageUrl = () => {
    const clean = sanitizeImageUrl(newImageUrl);
    if (!clean) {
      setError('Ingresa una URL válida de fotografía (https://...).');
      return;
    }
    setError('');
    setGallery((prev) => [...prev, clean]);
    setNewImageUrl('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !zone.trim() || !folio.trim() || numPrice <= 0) {
      setError('Completa folio, título, zona/colonia y un monto de traspaso válido mayor a cero.');
      return;
    }

    setError('');
    setSaving(true);

    const selectedAdvisor =
      advisors.find((a) => a.id === advisorId) ??
      advisors[0] ?? {
        id: 'adv-default',
        name: 'Sofía Mendoza Villalobos',
        role: 'Asesora Inmobiliaria',
        license: 'Certificación Vigente',
      };

    const parsedInventory = inventoryText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);

    const sanitized = gallery.map((u) => sanitizeImageUrl(u)).filter(Boolean);
    const cleanGallery = sanitized.length > 0 ? sanitized : [DEFAULT_TRASPASO_IMAGE];
    const finalPayback =
      paybackMonths.trim() && Number(paybackMonths) > 0 ? Number(paybackMonths) : autoPayback;

    const record: TraspasoListing = {
      id: initialTraspaso?.id ?? `trp-${Date.now()}`,
      folio: folio.trim().toUpperCase(),
      title: title.trim(),
      giro,
      state,
      zone: zone.trim(),
      confidentialLocation,
      status,
      featured,
      verified,
      urgent,
      documentVerified,
      priceMxn: numPrice,
      monthlyRentMxn: numRent,
      monthlySalesMxn: numSales,
      monthlyNetProfitMxn: numProfit,
      areaM2: numArea,
      paybackMonths: finalPayback,
      includesInventorySummary: includesInventorySummary.trim(),
      employeesCount: Number(employeesCount) || 0,
      businessAgeYears: Number(businessAgeYears) || 0,
      operatingStatus,
      leaseRemainingYears: Number(leaseRemainingYears) || 0,
      leaseRenewalGuaranteed,
      securityDepositMonths: Number(securityDepositMonths) || 0,
      guaranteeRequirement: guaranteeRequirement.trim(),
      alcoholLicense: alcoholLicense.trim(),
      trademarkImpi: trademarkImpi.trim(),
      companyRfcClean: companyRfcClean.trim(),
      sanitaryNotice: sanitaryNotice.trim(),
      description:
        description.trim() ||
        'Traspaso comercial verificado por Mujer Inmobiliaria & Asociadas.',
      transferReason: transferReason.trim(),
      inventoryItems: parsedInventory,
      image: cleanGallery[0],
      gallery: cleanGallery,
      advisorId: selectedAdvisor.id,
      advisor: {
        name: selectedAdvisor.name,
        role: selectedAdvisor.role,
        license: selectedAdvisor.license,
      },
      sellerLabel: sellerLabel.trim() || selectedAdvisor.name,
      viewsCount: initialTraspaso?.viewsCount ?? 0,
      publishedAt: initialTraspaso?.publishedAt ?? new Date().toISOString().slice(0, 10),
      updatedAt: new Date().toISOString(),
    };

    try {
      await onSave(record);
      onClose();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'No se pudo guardar el traspaso en Supabase.'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#161513]/70 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="editor-traspaso-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-5xl max-h-[92vh] overflow-y-auto bg-white border border-[#E6E2E8] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 px-5 sm:px-6 py-4 bg-white border-b border-[#E6E2E8]">
          <div>
            <p className="text-[11px] uppercase tracking-[0.18em] text-[#892B84] font-semibold">
              {initialTraspaso ? `Editar ${initialTraspaso.folio}` : 'Nuevo Traspaso'}
            </p>
            <h2 id="editor-traspaso-title" className="text-xl font-medium text-[#161513]">
              {initialTraspaso
                ? initialTraspaso.title
                : 'Alta de traspaso comercial en catálogo'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar editor de traspaso"
            className="w-9 h-9 inline-flex items-center justify-center border border-[#E6E2E8] text-[#161513] hover:border-[#892B84] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-6">
          {/* Classification */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs text-[#57534E] mb-1">Folio oficial</label>
              <input
                type="text"
                value={folio}
                onChange={(e) => setFolio(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono bg-[#F9F8FA] border border-[#E6E2E8] focus:outline-none focus:border-[#892B84]"
              />
            </div>
            <div>
              <label className="block text-xs text-[#57534E] mb-1">Giro comercial</label>
              <select
                value={giro}
                onChange={(e) => setGiro(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-[#F9F8FA] border border-[#E6E2E8] focus:outline-none focus:border-[#892B84]"
              >
                {availableGiros.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs text-[#57534E] mb-1">Estatus comercial</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as TraspasoStatus)}
                className="w-full px-3 py-2 text-sm bg-[#F9F8FA] border border-[#E6E2E8] focus:outline-none focus:border-[#892B84]"
              >
                <option value="Disponible">Disponible</option>
                <option value="Apartado">Apartado</option>
                <option value="Traspasado">Traspasado</option>
                <option value="Oculto">Oculto (borrador)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-3">
              <label className="block text-xs text-[#57534E] mb-1">
                Título del traspaso / negocio *
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ej. Cafetería de Especialidad & Panadería Francesa en Roma Norte"
                className="w-full px-3 py-2 text-sm bg-[#F9F8FA] border border-[#E6E2E8] focus:outline-none focus:border-[#892B84]"
              />
            </div>
            <div>
              <label className="block text-xs text-[#57534E] mb-1">Estado (República)</label>
              <select
                value={state}
                onChange={(e) => setState(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-[#F9F8FA] border border-[#E6E2E8] focus:outline-none focus:border-[#892B84]"
              >
                {MEXICAN_STATES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs text-[#57534E] mb-1">
                Colonia / Alcaldía / Municipio *
              </label>
              <input
                type="text"
                value={zone}
                onChange={(e) => setZone(e.target.value)}
                placeholder="Ej. Roma Norte, Cuauhtémoc"
                className="w-full px-3 py-2 text-sm bg-[#F9F8FA] border border-[#E6E2E8] focus:outline-none focus:border-[#892B84]"
              />
            </div>
          </div>

          {/* Badges & Privacy Switches */}
          <div className="flex flex-wrap gap-4 p-4 bg-[#F9F8FA] border border-[#E6E2E8] text-xs">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={confidentialLocation}
                onChange={(e) => setConfidentialLocation(e.target.checked)}
                className="accent-[#892B84]"
              />
              <span>Ubicación confidencial (oculta colonia en catálogo)</span>
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={verified}
                onChange={(e) => setVerified(e.target.checked)}
                className="accent-[#892B84]"
              />
              <span>Badge Verificado</span>
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={urgent}
                onChange={(e) => setUrgent(e.target.checked)}
                className="accent-[#892B84]"
              />
              <span>Badge Urgente</span>
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={documentVerified}
                onChange={(e) => setDocumentVerified(e.target.checked)}
                className="accent-[#892B84]"
              />
              <span>Verificación Documental Aprobada</span>
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={featured}
                onChange={(e) => setFeatured(e.target.checked)}
                className="accent-[#892B84]"
              />
              <span>Destacado (aparece primero)</span>
            </label>
          </div>

          {/* Financials with Live Auto-Calculations */}
          <div className="border border-[#E6E2E8] p-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-sans text-sm font-semibold text-[#161513]">
                Métricas Financieras y Desglose
              </h3>
              <p className="text-xs font-mono text-[#892B84]">
                Margen calc.: {autoMargin}% · Renta/m²: {formatMxn(autoRentPerM2)} · Payback calc.:{' '}
                {autoPayback > 0 ? `${autoPayback} meses` : '—'}
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              <div>
                <label className="block text-[11px] text-[#57534E] mb-1">Monto Traspaso *</label>
                <input
                  type="number"
                  min={0}
                  step={10000}
                  value={priceMxn}
                  onChange={(e) => setPriceMxn(e.target.value)}
                  className="w-full px-2.5 py-2 text-xs font-mono bg-[#F9F8FA] border border-[#E6E2E8]"
                />
              </div>
              <div>
                <label className="block text-[11px] text-[#57534E] mb-1">Renta Mensual</label>
                <input
                  type="number"
                  min={0}
                  step={500}
                  value={monthlyRentMxn}
                  onChange={(e) => setMonthlyRentMxn(e.target.value)}
                  className="w-full px-2.5 py-2 text-xs font-mono bg-[#F9F8FA] border border-[#E6E2E8]"
                />
              </div>
              <div>
                <label className="block text-[11px] text-[#57534E] mb-1">Ventas / Mes</label>
                <input
                  type="number"
                  min={0}
                  step={1000}
                  value={monthlySalesMxn}
                  onChange={(e) => setMonthlySalesMxn(e.target.value)}
                  className="w-full px-2.5 py-2 text-xs font-mono bg-[#F9F8FA] border border-[#E6E2E8]"
                />
              </div>
              <div>
                <label className="block text-[11px] text-[#57534E] mb-1">Utilidad Neta / Mes</label>
                <input
                  type="number"
                  min={0}
                  step={1000}
                  value={monthlyNetProfitMxn}
                  onChange={(e) => setMonthlyNetProfitMxn(e.target.value)}
                  className="w-full px-2.5 py-2 text-xs font-mono bg-[#F9F8FA] border border-[#E6E2E8]"
                />
              </div>
              <div>
                <label className="block text-[11px] text-[#57534E] mb-1">Superficie (m²)</label>
                <input
                  type="number"
                  min={0}
                  value={areaM2}
                  onChange={(e) => setAreaM2(e.target.value)}
                  className="w-full px-2.5 py-2 text-xs font-mono bg-[#F9F8FA] border border-[#E6E2E8]"
                />
              </div>
              <div>
                <label className="block text-[11px] text-[#57534E] mb-1">
                  ROI (meses, auto)
                </label>
                <input
                  type="number"
                  min={0}
                  value={paybackMonths}
                  onChange={(e) => setPaybackMonths(e.target.value)}
                  placeholder={autoPayback > 0 ? String(autoPayback) : 'Auto'}
                  className="w-full px-2.5 py-2 text-xs font-mono bg-[#F9F8FA] border border-[#E6E2E8]"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] text-[#57534E] mb-1">
                Nota breve bajo precio (qué incluye)
              </label>
              <input
                type="text"
                value={includesInventorySummary}
                onChange={(e) => setIncludesInventorySummary(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-[#F9F8FA] border border-[#E6E2E8]"
              />
            </div>
          </div>

          {/* 3-Block Technical Sheet */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="border border-[#E6E2E8] p-4 space-y-3">
              <p className="text-xs font-semibold text-[#892B84]">Instalaciones</p>
              <div>
                <label className="block text-[11px] text-[#57534E] mb-1">
                  Plantilla de empleados
                </label>
                <input
                  type="number"
                  min={0}
                  value={employeesCount}
                  onChange={(e) => setEmployeesCount(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-xs bg-[#F9F8FA] border border-[#E6E2E8]"
                />
              </div>
              <div>
                <label className="block text-[11px] text-[#57534E] mb-1">
                  Antigüedad del negocio (años)
                </label>
                <input
                  type="number"
                  min={0}
                  step="0.5"
                  value={businessAgeYears}
                  onChange={(e) => setBusinessAgeYears(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-xs bg-[#F9F8FA] border border-[#E6E2E8]"
                />
              </div>
              <div>
                <label className="block text-[11px] text-[#57534E] mb-1">
                  Estado de operación
                </label>
                <select
                  value={operatingStatus}
                  onChange={(e) => setOperatingStatus(e.target.value as TraspasoOperatingStatus)}
                  className="w-full px-2.5 py-1.5 text-xs bg-[#F9F8FA] border border-[#E6E2E8]"
                >
                  <option value="En operación activa">En operación activa</option>
                  <option value="Cerrado / listo para abrir">Cerrado / listo para abrir</option>
                </select>
              </div>
            </div>

            <div className="border border-[#E6E2E8] p-4 space-y-3">
              <p className="text-xs font-semibold text-[#892B84]">Términos del Arrendamiento</p>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] text-[#57534E] mb-1">Vigencia (años)</label>
                  <input
                    type="number"
                    min={0}
                    step="0.5"
                    value={leaseRemainingYears}
                    onChange={(e) => setLeaseRemainingYears(e.target.value)}
                    className="w-full px-2.5 py-1.5 text-xs bg-[#F9F8FA] border border-[#E6E2E8]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-[#57534E] mb-1">Depósito (meses)</label>
                  <input
                    type="number"
                    min={0}
                    value={securityDepositMonths}
                    onChange={(e) => setSecurityDepositMonths(e.target.value)}
                    className="w-full px-2.5 py-1.5 text-xs bg-[#F9F8FA] border border-[#E6E2E8]"
                  />
                </div>
              </div>
              <label className="inline-flex items-center gap-2 text-xs text-[#161513] cursor-pointer">
                <input
                  type="checkbox"
                  checked={leaseRenewalGuaranteed}
                  onChange={(e) => setLeaseRenewalGuaranteed(e.target.checked)}
                  className="accent-[#892B84]"
                />
                <span>Renovación garantizada</span>
              </label>
              <div>
                <label className="block text-[11px] text-[#57534E] mb-1">
                  Requisito de garantía
                </label>
                <input
                  type="text"
                  value={guaranteeRequirement}
                  onChange={(e) => setGuaranteeRequirement(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-xs bg-[#F9F8FA] border border-[#E6E2E8]"
                />
              </div>
            </div>

            <div className="border border-[#E6E2E8] p-4 space-y-2.5">
              <p className="text-xs font-semibold text-[#892B84]">Licencias y Aspectos Legales</p>
              <div>
                <label className="block text-[11px] text-[#57534E] mb-1">
                  Licencia de alcoholes
                </label>
                <input
                  type="text"
                  value={alcoholLicense}
                  onChange={(e) => setAlcoholLicense(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-xs bg-[#F9F8FA] border border-[#E6E2E8]"
                />
              </div>
              <div>
                <label className="block text-[11px] text-[#57534E] mb-1">Marca en IMPI</label>
                <input
                  type="text"
                  value={trademarkImpi}
                  onChange={(e) => setTrademarkImpi(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-xs bg-[#F9F8FA] border border-[#E6E2E8]"
                />
              </div>
              <div>
                <label className="block text-[11px] text-[#57534E] mb-1">Sociedad / RFC</label>
                <input
                  type="text"
                  value={companyRfcClean}
                  onChange={(e) => setCompanyRfcClean(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-xs bg-[#F9F8FA] border border-[#E6E2E8]"
                />
              </div>
              <div>
                <label className="block text-[11px] text-[#57534E] mb-1">
                  Avisos sanitarios / Uso de suelo
                </label>
                <input
                  type="text"
                  value={sanitaryNotice}
                  onChange={(e) => setSanitaryNotice(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-xs bg-[#F9F8FA] border border-[#E6E2E8]"
                />
              </div>
            </div>
          </div>

          {/* Description, Transfer Reason & Inventory */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-3">
              <div>
                <label className="block text-xs text-[#57534E] mb-1">
                  Historia del negocio y descripción detallada
                </label>
                <textarea
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe ubicación estratégica, cartera de clientes, equipamiento y potencial..."
                  className="w-full px-3 py-2 text-xs bg-[#F9F8FA] border border-[#E6E2E8] focus:outline-none focus:border-[#892B84]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#57534E] mb-1">Motivo del traspaso</label>
                <input
                  type="text"
                  value={transferReason}
                  onChange={(e) => setTransferReason(e.target.value)}
                  placeholder="Ej. Socios fundadores mudándose al extranjero..."
                  className="w-full px-3 py-2 text-xs bg-[#F9F8FA] border border-[#E6E2E8] focus:outline-none focus:border-[#892B84]"
                />
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs text-[#57534E] mb-1">
                  Inventario, mobiliario y activos incluidos (uno por línea)
                </label>
                <textarea
                  rows={4}
                  value={inventoryText}
                  onChange={(e) => setInventoryText(e.target.value)}
                  placeholder={'Máquina de espresso 2 grupos\nMobiliario completo\nSistema POS y capacitación'}
                  className="w-full px-3 py-2 text-xs bg-[#F9F8FA] border border-[#E6E2E8] focus:outline-none focus:border-[#892B84]"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-[#57534E] mb-1">Asesora asignada</label>
                  <select
                    value={advisorId}
                    onChange={(e) => setAdvisorId(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-[#F9F8FA] border border-[#E6E2E8]"
                  >
                    {advisors.map((adv) => (
                      <option key={adv.id} value={adv.id}>
                        {adv.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-[#57534E] mb-1">
                    Etiqueta de vendedor / división
                  </label>
                  <input
                    type="text"
                    value={sellerLabel}
                    onChange={(e) => setSellerLabel(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-[#F9F8FA] border border-[#E6E2E8]"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Photo Gallery */}
          <div className="border-t border-[#E6E2E8] pt-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-sans text-sm font-semibold text-[#161513]">
                  Galería fotográfica del negocio ({gallery.length})
                </h3>
                <p className="text-xs text-[#57534E]">
                  La primera fotografía aparece como portada del traspaso.
                </p>
              </div>
              <label className="inline-flex items-center gap-2 px-3.5 py-2 border border-[#892B84] text-[#892B84] text-xs font-semibold hover:bg-[#892B84] hover:text-white transition-colors cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                <span>Subir fotos</span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
            </div>

            <div className="flex gap-2">
              <input
                type="url"
                value={newImageUrl}
                onChange={(e) => setNewImageUrl(e.target.value)}
                placeholder="O pega la URL de una fotografía..."
                className="flex-1 px-3 py-2 text-xs bg-[#F9F8FA] border border-[#E6E2E8]"
              />
              <button
                type="button"
                onClick={handleAddImageUrl}
                className="px-3.5 py-2 border border-[#E6E2E8] text-xs font-semibold hover:border-[#892B84] inline-flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Agregar URL</span>
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {gallery.map((url, idx) => (
                <div
                  key={`${url.slice(0, 24)}-${idx}`}
                  className="border border-[#E6E2E8] bg-[#F9F8FA] p-2 space-y-2"
                >
                  <div className="aspect-[4/3] overflow-hidden bg-white">
                    <img
                      src={url}
                      alt={`Foto ${idx + 1}`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    {idx === 0 ? (
                      <span className="font-semibold text-[#892B84]">Portada</span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          const picked = gallery[idx];
                          setGallery([picked, ...gallery.filter((_, i) => i !== idx)]);
                        }}
                        className="text-[#57534E] hover:text-[#892B84] font-medium cursor-pointer"
                      >
                        Hacer portada
                      </button>
                    )}
                    {gallery.length > 1 && (
                      <button
                        type="button"
                        onClick={() => setGallery(gallery.filter((_, i) => i !== idx))}
                        aria-label="Quitar foto"
                        className="text-[#DC2626] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {error && <p className="text-xs text-[#DC2626]">{error}</p>}

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#E6E2E8]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 border border-[#E6E2E8] text-xs font-semibold cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 bg-[#892B84] text-white text-xs font-semibold hover:bg-[#6E206A] disabled:opacity-60 cursor-pointer"
            >
              {saving ? 'Guardando...' : 'Guardar traspaso'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
