import React, { useMemo, useState } from 'react';
import { Building2, Check, MessageCircle, Phone, Search, Store, Trash2 } from 'lucide-react';
import { ConsignmentRecord, ConsignmentStatus } from '../../types/portal';
import { formatMxn } from '../../data/properties';
import { sanitizePhoneForTel } from '../../lib/imageUtils';
import { buildWhatsAppHref } from '../WhatsAppButton';

interface AdminConsignmentsProps {
  consignments: ConsignmentRecord[];
  isSuperAdmin: boolean;
  onUpdate: (item: ConsignmentRecord) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  onPromoteToListing: (item: ConsignmentRecord) => void;
}

const STATUS_OPTIONS: ConsignmentStatus[] = ['Nueva', 'En revisión', 'Aprobada', 'Descartada'];

export const AdminConsignments: React.FC<AdminConsignmentsProps> = ({
  consignments,
  isSuperAdmin,
  onUpdate,
  onDelete,
  onPromoteToListing,
}) => {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'Todas' | ConsignmentStatus>('Todas');
  const [selectedId, setSelectedId] = useState<string | null>(consignments[0]?.id ?? null);
  const [notesDraft, setNotesDraft] = useState('');
  const [saving, setSaving] = useState(false);
  const [savedOk, setSavedOk] = useState(false);
  const [error, setError] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return consignments.filter((c) => {
      if (statusFilter !== 'Todas' && c.status !== statusFilter) return false;
      if (q) {
        const hay = `${c.title} ${c.ownerName} ${c.state} ${c.zone} ${c.categoryOrGiro}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [consignments, query, statusFilter]);

  const active = useMemo(
    () => consignments.find((c) => c.id === selectedId) ?? filtered[0] ?? null,
    [consignments, selectedId, filtered]
  );

  React.useEffect(() => {
    setNotesDraft(active?.internalNotes ?? '');
    setSavedOk(false);
  }, [active?.id]);

  const handleSaveNotes = async () => {
    if (!active) return;
    setError('');
    setSaving(true);
    try {
      await onUpdate({ ...active, internalNotes: notesDraft });
      setSavedOk(true);
      window.setTimeout(() => setSavedOk(false), 2500);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudieron guardar las notas.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="bg-white border border-[#E6E2E8] p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-sans text-base font-semibold text-[#161513]">
            Consignaciones de propietarios
          </h2>
          <p className="text-xs text-[#57534E] mt-0.5">
            Revisa solicitudes enviadas desde &ldquo;Publica tu inmueble / Traspasa tu negocio&rdquo; y apruébalas para pasarlas al catálogo.
          </p>
        </div>
        <span className="font-mono text-xs text-[#57534E] tabular-nums">
          {filtered.length} {filtered.length === 1 ? 'solicitud' : 'solicitudes'}
        </span>
      </div>

      <div className="bg-white border border-[#E6E2E8] p-4 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search className="w-4 h-4 text-[#57534E] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar propietario, título o plaza..."
            className="w-full pl-9 pr-3 py-2 text-xs bg-[#F9F8FA] border border-[#E6E2E8] focus:outline-none focus:border-[#892B84]"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'Todas' | ConsignmentStatus)}
          className="px-3 py-2 text-xs bg-[#F9F8FA] border border-[#E6E2E8] focus:outline-none focus:border-[#892B84]"
        >
          <option value="Todas">Todos los estatus</option>
          {STATUS_OPTIONS.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      {error && (
        <div className="p-3 bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#B91C1C]">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 bg-white border border-[#E6E2E8] divide-y divide-[#E6E2E8]">
          {filtered.length > 0 ? (
            filtered.map((item) => {
              const isSelected = active?.id === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedId(item.id)}
                  className={`w-full text-left px-5 py-4 flex items-center justify-between gap-4 transition-colors cursor-pointer ${
                    isSelected ? 'bg-[#F9F5F9]' : 'hover:bg-[#F9F8FA]'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-xs text-[#57534E]">
                      <span className="inline-flex items-center gap-1 font-semibold text-[#892B84]">
                        {item.type === 'traspaso' ? (
                          <Store className="w-3 h-3" />
                        ) : (
                          <Building2 className="w-3 h-3" />
                        )}
                        {item.type === 'traspaso' ? 'Traspaso' : 'Inmueble'}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-medium text-[#161513]">{item.status}</span>
                    </div>
                    <p className="mt-1 text-sm font-semibold text-[#161513] truncate">
                      {item.title}
                    </p>
                    <p className="text-xs text-[#57534E] truncate">
                      {item.ownerName} · {item.state}
                      {item.zone ? `, ${item.zone}` : ''}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    {item.expectedPriceMxn > 0 && (
                      <p className="font-mono text-xs font-semibold text-[#161513] tabular-nums">
                        {formatMxn(item.expectedPriceMxn)}
                      </p>
                    )}
                    <p className="font-mono text-[11px] text-[#57534E] tabular-nums">
                      {new Date(item.createdAt).toLocaleDateString('es-MX')}
                    </p>
                  </div>
                </button>
              );
            })
          ) : (
            <div className="p-10 text-center text-sm text-[#57534E]">
              Aún no hay propuestas enviadas por propietarios.
            </div>
          )}
        </div>

        <div className="lg:col-span-5 bg-white border border-[#E6E2E8] p-5 sm:p-6 space-y-5">
          {active ? (
            <>
              <div className="pb-4 border-b border-[#E6E2E8] flex items-start justify-between gap-3">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.16em] text-[#892B84] font-semibold">
                    {active.type === 'traspaso' ? 'Propuesta de traspaso' : 'Propuesta de inmueble'}
                  </p>
                  <h3 className="mt-1 text-lg font-medium text-[#161513]">{active.title}</h3>
                  <p className="mt-1 text-xs text-[#57534E]">
                    {active.ownerName} · {active.email}
                  </p>
                </div>
                {isSuperAdmin && (
                  <div>
                    {confirmDeleteId === active.id ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={async () => {
                            try {
                              await onDelete(active.id);
                              setConfirmDeleteId(null);
                            } catch (err) {
                              setError(
                                err instanceof Error ? err.message : 'No se pudo eliminar.'
                              );
                            }
                          }}
                          className="px-2 py-1 bg-[#DC2626] text-white text-[11px] font-semibold cursor-pointer"
                        >
                          Confirmar
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-2 py-1 border border-[#E6E2E8] text-[11px] cursor-pointer"
                        >
                          No
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(active.id)}
                        aria-label="Eliminar consignación"
                        className="p-1.5 text-[#57534E] hover:text-[#DC2626] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                )}
              </div>

              <div className="space-y-2 text-xs">
                <p>
                  <span className="text-[#57534E]">Plaza / Zona:</span>{' '}
                  <span className="font-medium text-[#161513]">
                    {active.state}
                    {active.zone ? ` · ${active.zone}` : ''}
                  </span>
                </p>
                {active.categoryOrGiro && (
                  <p>
                    <span className="text-[#57534E]">Categoría / Giro:</span>{' '}
                    <span className="font-medium text-[#161513]">{active.categoryOrGiro}</span>
                  </p>
                )}
                {active.expectedPriceMxn > 0 && (
                  <p>
                    <span className="text-[#57534E]">Precio pretendido:</span>{' '}
                    <span className="font-mono font-semibold text-[#161513]">
                      {formatMxn(active.expectedPriceMxn)}
                    </span>
                  </p>
                )}
                {active.description && (
                  <div className="p-3 bg-[#F9F8FA] border border-[#E6E2E8] leading-relaxed text-[#161513]">
                    {active.description}
                  </div>
                )}
              </div>

              <div className="space-y-3 pt-2 border-t border-[#E6E2E8]">
                <div>
                  <label className="block text-xs text-[#57534E] mb-1">Estatus de revisión</label>
                  <select
                    value={active.status}
                    onChange={async (e) => {
                      setError('');
                      try {
                        await onUpdate({ ...active, status: e.target.value as ConsignmentStatus });
                      } catch (err) {
                        setError(
                          err instanceof Error ? err.message : 'No se pudo actualizar el estatus.'
                        );
                      }
                    }}
                    className="w-full px-3 py-2 text-xs bg-[#F9F8FA] border border-[#E6E2E8] focus:outline-none focus:border-[#892B84]"
                  >
                    {STATUS_OPTIONS.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs text-[#57534E]">Notas de evaluación</label>
                    {savedOk && (
                      <span className="text-[11px] font-semibold text-[#15803D] inline-flex items-center gap-1">
                        <Check className="w-3 h-3" />
                        <span>Guardado</span>
                      </span>
                    )}
                  </div>
                  <textarea
                    rows={3}
                    value={notesDraft}
                    onChange={(e) => setNotesDraft(e.target.value)}
                    placeholder="Acuerdos de valuación, comisión o documentación solicitada..."
                    className="w-full px-3 py-2 text-xs bg-[#F9F8FA] border border-[#E6E2E8] focus:outline-none focus:border-[#892B84]"
                  />
                  <div className="mt-1.5 flex justify-end">
                    <button
                      type="button"
                      onClick={handleSaveNotes}
                      disabled={saving}
                      className="px-3 py-1.5 border border-[#E6E2E8] text-[11px] font-semibold hover:border-[#892B84] hover:text-[#892B84] cursor-pointer"
                    >
                      {saving ? 'Guardando...' : 'Guardar notas'}
                    </button>
                  </div>
                </div>
              </div>

              <div className="space-y-2 pt-2">
                <button
                  type="button"
                  onClick={() => onPromoteToListing(active)}
                  className="w-full py-2.5 px-3 bg-[#161513] text-white text-xs font-semibold hover:bg-[#892B84] transition-colors cursor-pointer"
                >
                  {active.type === 'traspaso'
                    ? 'Dar de alta en catálogo de Traspasos'
                    : 'Dar de alta en catálogo de Inmuebles'}
                </button>
                <div className="grid grid-cols-2 gap-2">
                  <a
                    href={buildWhatsAppHref(
                      active.phone.replace(/\D/g, '').length === 10
                        ? `52${active.phone.replace(/\D/g, '')}`
                        : active.phone.replace(/\D/g, ''),
                      `Hola ${active.ownerName}, recibimos tu propuesta "${active.title}" en Mujer Inmobiliaria & Asociadas.`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="py-2 px-3 bg-[#F0FDF4] border border-[#16A34A]/40 text-[#15803D] hover:bg-[#16A34A] hover:text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>WhatsApp</span>
                  </a>
                  <a
                    href={`tel:${sanitizePhoneForTel(active.phone)}`}
                    className="py-2 px-3 border border-[#E6E2E8] text-[#161513] hover:border-[#892B84] text-xs font-semibold inline-flex items-center justify-center gap-1.5"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    <span>Llamar</span>
                  </a>
                </div>
              </div>
            </>
          ) : (
            <p className="text-sm text-[#57534E]">
              Selecciona una solicitud para revisarla y darle seguimiento.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
