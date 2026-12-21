import React, { useEffect, useState } from 'react';
import { Building2, Check, Lock, Store, X } from 'lucide-react';
import { TRASPASO_GIROS } from '../data/properties';
import { createConsignment } from '../lib/portalStore';

interface ConsignmentModalProps {
  isOpen: boolean;
  defaultType?: 'inmueble' | 'traspaso';
  giros?: string[];
  onOpenPrivacy: () => void;
  onClose: () => void;
}

export const ConsignmentModal: React.FC<ConsignmentModalProps> = ({
  isOpen,
  defaultType = 'inmueble',
  giros,
  onOpenPrivacy,
  onClose,
}) => {
  const [type, setType] = useState<'inmueble' | 'traspaso'>(defaultType);
  const [ownerName, setOwnerName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [state, setState] = useState('Querétaro');
  const [zone, setZone] = useState('');
  const [title, setTitle] = useState('');
  const [categoryOrGiro, setCategoryOrGiro] = useState('');
  const [expectedPrice, setExpectedPrice] = useState('');
  const [description, setDescription] = useState('');
  const [acceptedPrivacy, setAcceptedPrivacy] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setType(defaultType);
      setSubmitted(false);
      setError('');
    }
  }, [isOpen, defaultType]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const giroOptions = giros && giros.length > 0 ? giros : TRASPASO_GIROS;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!acceptedPrivacy) {
      setError('Confirma que has leído el Aviso de Privacidad para continuar.');
      return;
    }
    if (ownerName.trim().length < 2 || !email.includes('@') || phone.replace(/\D/g, '').length < 8) {
      setError('Completa tu nombre, correo electrónico válido y teléfono/WhatsApp.');
      return;
    }
    if (title.trim().length < 3 || !state.trim()) {
      setError('Describe el título de tu inmueble o negocio y selecciona la plaza.');
      return;
    }

    setSubmitting(true);
    try {
      await createConsignment({
        type,
        ownerName: ownerName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        state: state.trim(),
        zone: zone.trim(),
        title: title.trim(),
        categoryOrGiro: categoryOrGiro || (type === 'traspaso' ? giroOptions[0] : 'Residencial'),
        expectedPriceMxn: Math.max(0, Number(expectedPrice.replace(/[^\d.]/g, '')) || 0),
        description: description.trim(),
      });
      setSubmitted(true);
      setOwnerName('');
      setEmail('');
      setPhone('');
      setZone('');
      setTitle('');
      setExpectedPrice('');
      setDescription('');
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'No se pudo enviar tu solicitud. Intenta nuevamente.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#161513]/70 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="consignment-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[92vh] overflow-y-auto bg-white border border-[#E6E2E8] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 bg-white border-b border-[#E6E2E8] px-6 py-4 flex items-center justify-between gap-4">
          <div>
            <p className="text-[10px] uppercase tracking-[0.18em] text-[#892B84] font-semibold">
              Captación confidencial
            </p>
            <h2 id="consignment-modal-title" className="text-xl font-medium text-[#161513]">
              Publica tu inmueble o traspasa tu negocio
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar formulario"
            className="w-9 h-9 inline-flex items-center justify-center border border-[#E6E2E8] text-[#161513] hover:border-[#892B84] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6">
          {submitted ? (
            <div className="py-10 text-center space-y-4">
              <div className="w-12 h-12 mx-auto bg-[#892B84] text-white inline-flex items-center justify-center">
                <Check className="w-6 h-6" />
              </div>
              <h3 className="text-2xl font-medium text-[#161513]">
                Propuesta recibida con éxito
              </h3>
              <p className="text-sm text-[#57534E] max-w-md mx-auto leading-relaxed">
                Nuestro equipo revisará la información de manera confidencial y te contactará en
                menos de 24 horas hábiles para coordinar valuación y estrategia comercial.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="px-6 py-2.5 bg-[#161513] text-white text-xs font-semibold hover:bg-[#892B84] cursor-pointer"
              >
                Volver al portal
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Type Toggle */}
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setType('inmueble');
                    setCategoryOrGiro('Residencial');
                  }}
                  className={`p-3.5 border text-left transition-colors cursor-pointer ${
                    type === 'inmueble'
                      ? 'border-[#892B84] bg-[#F9F5F9] text-[#892B84]'
                      : 'border-[#E6E2E8] bg-white text-[#57534E] hover:border-[#892B84]/50'
                  }`}
                >
                  <div className="inline-flex items-center gap-2 text-xs font-semibold">
                    <Building2 className="w-4 h-4" />
                    <span>Vender o rentar inmueble</span>
                  </div>
                  <p className="mt-1 text-[11px] text-[#57534E]">
                    Casa, departamento, terreno o local
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setType('traspaso');
                    setCategoryOrGiro(giroOptions[0] ?? 'Restaurante / Cafetería');
                  }}
                  className={`p-3.5 border text-left transition-colors cursor-pointer ${
                    type === 'traspaso'
                      ? 'border-[#892B84] bg-[#F9F5F9] text-[#892B84]'
                      : 'border-[#E6E2E8] bg-white text-[#57534E] hover:border-[#892B84]/50'
                  }`}
                >
                  <div className="inline-flex items-center gap-2 text-xs font-semibold">
                    <Store className="w-4 h-4" />
                    <span>Traspasar mi negocio</span>
                  </div>
                  <p className="mt-1 text-[11px] text-[#57534E]">
                    Promoción discreta y bajo acuerdo NDA
                  </p>
                </button>
              </div>

              {type === 'traspaso' && (
                <div className="p-3 bg-[#FFFBEB] border border-[#FDE68A] text-xs text-[#92400E] flex items-start gap-2">
                  <Lock className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>
                    Podemos publicar tu traspaso con ubicación confidencial para proteger a tus
                    empleados, proveedores y clientes.
                  </span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-[#57534E] mb-1">Tu nombre completo *</label>
                  <input
                    type="text"
                    required
                    value={ownerName}
                    onChange={(e) => setOwnerName(e.target.value)}
                    placeholder="Nombre del propietario o representante"
                    className="w-full px-3 py-2 text-xs bg-[#F9F8FA] border border-[#E6E2E8] focus:outline-none focus:border-[#892B84]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#57534E] mb-1">Teléfono / WhatsApp *</label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+52 442 000 0000"
                    className="w-full px-3 py-2 text-xs bg-[#F9F8FA] border border-[#E6E2E8] focus:outline-none focus:border-[#892B84]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#57534E] mb-1">Correo electrónico *</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="tu@correo.com"
                    className="w-full px-3 py-2 text-xs bg-[#F9F8FA] border border-[#E6E2E8] focus:outline-none focus:border-[#892B84]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#57534E] mb-1">
                    {type === 'traspaso' ? 'Giro comercial' : 'Tipo / Operación'}
                  </label>
                  {type === 'traspaso' ? (
                    <select
                      value={categoryOrGiro || giroOptions[0]}
                      onChange={(e) => setCategoryOrGiro(e.target.value)}
                      className="w-full px-3 py-2 text-xs bg-[#F9F8FA] border border-[#E6E2E8] focus:outline-none focus:border-[#892B84]"
                    >
                      {giroOptions.map((g) => (
                        <option key={g} value={g}>
                          {g}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <select
                      value={categoryOrGiro || 'Residencial · Venta'}
                      onChange={(e) => setCategoryOrGiro(e.target.value)}
                      className="w-full px-3 py-2 text-xs bg-[#F9F8FA] border border-[#E6E2E8] focus:outline-none focus:border-[#892B84]"
                    >
                      <option value="Residencial · Venta">Residencial · Venta</option>
                      <option value="Residencial · Renta">Residencial · Renta</option>
                      <option value="Terreno / Desarrollo">Terreno / Desarrollo</option>
                      <option value="Corporativo / Comercial">Corporativo / Comercial</option>
                    </select>
                  )}
                </div>
                <div>
                  <label className="block text-xs text-[#57534E] mb-1">Estado / Plaza *</label>
                  <input
                    type="text"
                    required
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    placeholder="Ej. Querétaro, Yucatán, CDMX..."
                    className="w-full px-3 py-2 text-xs bg-[#F9F8FA] border border-[#E6E2E8] focus:outline-none focus:border-[#892B84]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#57534E] mb-1">Colonia o zona</label>
                  <input
                    type="text"
                    value={zone}
                    onChange={(e) => setZone(e.target.value)}
                    placeholder="Opcional si prefieres reserva"
                    className="w-full px-3 py-2 text-xs bg-[#F9F8FA] border border-[#E6E2E8] focus:outline-none focus:border-[#892B84]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs text-[#57534E] mb-1">
                    Título o nombre breve *
                  </label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder={
                      type === 'traspaso'
                        ? 'Ej. Cafetería equipada en plaza comercial'
                        : 'Ej. Casa de 3 recámaras en Juriquilla'
                    }
                    className="w-full px-3 py-2 text-xs bg-[#F9F8FA] border border-[#E6E2E8] focus:outline-none focus:border-[#892B84]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#57534E] mb-1">Precio estimado (MXN)</label>
                  <input
                    type="number"
                    min="0"
                    value={expectedPrice}
                    onChange={(e) => setExpectedPrice(e.target.value)}
                    placeholder="Ej. 1500000"
                    className="w-full px-3 py-2 text-xs font-mono bg-[#F9F8FA] border border-[#E6E2E8] focus:outline-none focus:border-[#892B84]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-[#57534E] mb-1">
                  Detalles clave (superficie, equipamiento, ventas o situación jurídica)
                </label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Comparte la información general que nos permita preparar una propuesta..."
                  className="w-full px-3 py-2 text-xs bg-[#F9F8FA] border border-[#E6E2E8] focus:outline-none focus:border-[#892B84]"
                />
              </div>

              <label className="flex items-start gap-2 text-xs text-[#57534E] cursor-pointer">
                <input
                  type="checkbox"
                  checked={acceptedPrivacy}
                  onChange={(e) => setAcceptedPrivacy(e.target.checked)}
                  className="mt-0.5 accent-[#892B84]"
                />
                <span>
                  Acepto el{' '}
                  <button
                    type="button"
                    onClick={onOpenPrivacy}
                    className="text-[#892B84] underline font-medium cursor-pointer"
                  >
                    Aviso de Privacidad
                  </button>{' '}
                  para que el equipo me contacte sobre esta solicitud.
                </span>
              </label>

              {error && (
                <div className="p-3 bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#B91C1C]">
                  {error}
                </div>
              )}

              <div className="flex items-center justify-end gap-3 pt-2 border-t border-[#E6E2E8]">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 border border-[#E6E2E8] text-xs font-medium text-[#57534E] cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-2.5 bg-[#892B84] text-white text-xs font-semibold hover:bg-[#6E206A] disabled:opacity-60 cursor-pointer"
                >
                  {submitting ? 'Enviando solicitud...' : 'Enviar para evaluación'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
