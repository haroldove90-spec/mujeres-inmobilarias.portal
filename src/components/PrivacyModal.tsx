import React, { useEffect } from 'react';
import { ShieldCheck, X } from 'lucide-react';

interface PrivacyModalProps {
  isOpen: boolean;
  customText?: string;
  officeEmail?: string;
  officePhone?: string;
  onClose: () => void;
}

const DEFAULT_PRIVACY_TEXT = `Mujer Inmobiliaria & Asociadas, con domicilio comercial en México, es responsable del tratamiento, uso y protección de sus datos personales conforme a la Ley Federal de Protección de Datos Personales en Posesión de los Particulares (LFPDPPP).

Finalidad del tratamiento de datos
Los datos personales que usted nos proporciona (nombre, correo electrónico, teléfono/WhatsApp, preferencias inmobiliarias o datos de su inmueble o negocio en consignación) serán utilizados exclusivamente para:
• Dar seguimiento a solicitudes de información, valuación y visitas guiadas.
• Coordinar procesos de compraventa, renta o traspaso comercial con estricta confidencialidad.
• Enviar fichas técnicas, propuestas patrimoniales y acuerdos de no divulgación (NDA) cuando aplique.

Confidencialidad en traspasos comerciales
En operaciones de traspaso de negocios, la ubicación exacta, razón social y estados financieros se resguardan bajo estricta reserva y únicamente se comparten previa validación del perfil del interesado y firma de acuerdo de confidencialidad.

Derechos ARCO
Usted tiene derecho a Acceder, Rectificar, Cancelar u Oponerse al tratamiento de sus datos personales enviando una solicitud al correo oficial de la firma. Nos comprometemos a responder en un plazo máximo de 20 días hábiles.

Cambios al aviso de privacidad
Cualquier modificación a este aviso será publicada directamente en esta sección del portal.`;

export const PrivacyModal: React.FC<PrivacyModalProps> = ({
  isOpen,
  customText,
  officeEmail,
  officePhone,
  onClose,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const text = (customText ?? '').trim() || DEFAULT_PRIVACY_TEXT;
  const paragraphs = text.split(/\n{2,}/).filter(Boolean);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#161513]/70 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="privacy-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[86vh] overflow-y-auto bg-white border border-[#E6E2E8] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 bg-white border-b border-[#E6E2E8] px-6 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <ShieldCheck className="w-5 h-5 text-[#892B84] shrink-0" />
            <div>
              <p className="text-[10px] uppercase tracking-[0.18em] text-[#892B84] font-semibold">
                Cumplimiento LFPDPPP
              </p>
              <h2 id="privacy-modal-title" className="text-lg font-medium text-[#161513]">
                Aviso de Privacidad y Confidencialidad
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar aviso de privacidad"
            className="w-9 h-9 inline-flex items-center justify-center border border-[#E6E2E8] text-[#161513] hover:border-[#892B84] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-4 text-sm leading-relaxed text-[#44403C]">
          {paragraphs.map((p, idx) => (
            <p key={idx} className="whitespace-pre-line">
              {p}
            </p>
          ))}

          {(officeEmail || officePhone) && (
            <div className="mt-6 p-4 bg-[#F9F8FA] border border-[#E6E2E8] text-xs space-y-1">
              <p className="font-semibold text-[#161513]">Contacto para derechos ARCO:</p>
              {officeEmail && <p>Correo: {officeEmail}</p>}
              {officePhone && <p>Teléfono: {officePhone}</p>}
            </div>
          )}
        </div>

        <div className="px-6 py-4 border-t border-[#E6E2E8] flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 bg-[#892B84] text-white text-xs font-semibold hover:bg-[#6E206A] cursor-pointer"
          >
            Entendido
          </button>
        </div>
      </div>
    </div>
  );
};
