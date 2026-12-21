import React, { useMemo, useState } from 'react';
import { CheckCircle2, ExternalLink, FileLock2, Plus, Trash2, X } from 'lucide-react';
import { ListingDocument, PropertyListing, TraspasoListing } from '../../types/portal';
import { sanitizeDocumentUrl } from '../../lib/imageUtils';

interface AdminDocumentsProps {
  documents: ListingDocument[];
  properties: PropertyListing[];
  traspasos: TraspasoListing[];
  actorName: string;
  isSuperAdmin: boolean;
  onSaveDocument: (doc: ListingDocument) => Promise<void>;
  onDeleteDocument: (id: string) => Promise<void>;
}

const DOC_TYPES = [
  'Escrituras / Título de propiedad',
  'Contrato de arrendamiento',
  'Estado financiero / P&L',
  'Registro de marca IMPI',
  'Licencia de alcoholes / Uso de suelo',
  'Constancia fiscal / RFC limpio',
  'Acuerdo de confidencialidad (NDA)',
  'Aviso sanitario / COFEPRIS',
  'Avalúo / Dictamen comercial',
  'Otro documento',
];

export const AdminDocuments: React.FC<AdminDocumentsProps> = ({
  documents,
  properties,
  traspasos,
  actorName,
  isSuperAdmin,
  onSaveDocument,
  onDeleteDocument,
}) => {
  const [filterType, setFilterType] = useState<'all' | 'property' | 'traspaso'>('all');
  const [formOpen, setFormOpen] = useState(false);
  const [itemType, setItemType] = useState<'property' | 'traspaso'>('traspaso');
  const [itemId, setItemId] = useState('');
  const [docType, setDocType] = useState(DOC_TYPES[1]);
  const [fileName, setFileName] = useState('');
  const [fileUrl, setFileUrl] = useState('');
  const [isConfidentialNda, setIsConfidentialNda] = useState(true);
  const [verified, setVerified] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const catalogOptions = itemType === 'traspaso' ? traspasos : properties;

  const filtered = useMemo(() => {
    return documents.filter((d) => filterType === 'all' || d.itemType === filterType);
  }, [documents, filterType]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const cleanUrl = sanitizeDocumentUrl(fileUrl);
    if (!itemId) {
      setError('Selecciona el inmueble o traspaso al que pertenece el documento.');
      return;
    }
    if (!fileName.trim()) {
      setError('Ingresa el nombre descriptivo del archivo.');
      return;
    }
    if (!cleanUrl) {
      setError('Ingresa un enlace seguro (https://...) de Google Drive, Dropbox o tu repositorio privado.');
      return;
    }
    const target = catalogOptions.find((x) => x.id === itemId);
    setSaving(true);
    try {
      await onSaveDocument({
        id: `doc-${Date.now()}`,
        itemType,
        itemId,
        itemFolio: target?.folio ?? '',
        docType,
        fileName: fileName.trim(),
        fileUrl: cleanUrl,
        isConfidentialNda,
        verified,
        uploadedBy: actorName,
        createdAt: new Date().toISOString(),
      });
      setFileName('');
      setFileUrl('');
      setFormOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo guardar el documento.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="bg-white border border-[#E6E2E8] p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-sans text-base font-semibold text-[#161513] inline-flex items-center gap-2">
            <FileLock2 className="w-4 h-4 text-[#892B84]" />
            <span>Expediente documental y NDA</span>
          </h2>
          <p className="text-xs text-[#57534E] mt-0.5">
            Resguarda enlaces privados a escrituras, contratos, estados financieros y acuerdos de confidencialidad. No se exponen al público.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value as 'all' | 'property' | 'traspaso')}
            className="px-3 py-2 text-xs bg-[#F9F8FA] border border-[#E6E2E8]"
          >
            <option value="all">Todos los expedientes</option>
            <option value="traspaso">Solo traspasos</option>
            <option value="property">Solo inmuebles</option>
          </select>
          <button
            type="button"
            onClick={() => {
              setItemId(catalogOptions[0]?.id ?? '');
              setFormOpen(true);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#892B84] text-white text-xs font-semibold hover:bg-[#6E206A] cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Agregar documento</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="p-3 bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#B91C1C]">
          {error}
        </div>
      )}

      {formOpen && (
        <form
          onSubmit={handleSubmit}
          className="bg-white border border-[#892B84]/40 p-5 sm:p-6 space-y-4"
        >
          <div className="flex items-center justify-between pb-3 border-b border-[#E6E2E8]">
            <h3 className="text-sm font-semibold text-[#161513]">Registrar documento en expediente</h3>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="text-[#57534E] hover:text-[#161513] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-[11px] text-[#57534E] mb-1">Módulo</label>
              <select
                value={itemType}
                onChange={(e) => {
                  const next = e.target.value as 'property' | 'traspaso';
                  setItemType(next);
                  const list = next === 'traspaso' ? traspasos : properties;
                  setItemId(list[0]?.id ?? '');
                }}
                className="w-full px-3 py-2 text-xs bg-[#F9F8FA] border border-[#E6E2E8]"
              >
                <option value="traspaso">Traspaso comercial</option>
                <option value="property">Inmueble</option>
              </select>
            </div>
            <div className="lg:col-span-2">
              <label className="block text-[11px] text-[#57534E] mb-1">Folio asociado *</label>
              <select
                value={itemId}
                onChange={(e) => setItemId(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-[#F9F8FA] border border-[#E6E2E8]"
              >
                <option value="">Selecciona un registro...</option>
                {catalogOptions.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.folio} — {item.title}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] text-[#57534E] mb-1">Tipo de documento</label>
              <select
                value={docType}
                onChange={(e) => setDocType(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-[#F9F8FA] border border-[#E6E2E8]"
              >
                {DOC_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] text-[#57534E] mb-1">Nombre del archivo *</label>
              <input
                type="text"
                required
                value={fileName}
                onChange={(e) => setFileName(e.target.value)}
                placeholder="Ej. Contrato_Arrendamiento_2026.pdf"
                className="w-full px-3 py-2 text-xs bg-[#F9F8FA] border border-[#E6E2E8]"
              />
            </div>
            <div>
              <label className="block text-[11px] text-[#57534E] mb-1">Enlace privado (HTTPS) *</label>
              <input
                type="url"
                required
                value={fileUrl}
                onChange={(e) => setFileUrl(e.target.value)}
                placeholder="https://drive.google.com/..."
                className="w-full px-3 py-2 text-xs bg-[#F9F8FA] border border-[#E6E2E8]"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            <div className="flex flex-wrap items-center gap-4 text-xs">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isConfidentialNda}
                  onChange={(e) => setIsConfidentialNda(e.target.checked)}
                  className="accent-[#892B84]"
                />
                <span>Requiere firma NDA</span>
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={verified}
                  onChange={(e) => setVerified(e.target.checked)}
                  className="accent-[#15803D]"
                />
                <span>Validado jurídicamente</span>
              </label>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="px-4 py-2 border border-[#E6E2E8] text-xs font-medium cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-4 py-2 bg-[#892B84] text-white text-xs font-semibold hover:bg-[#6E206A] cursor-pointer"
              >
                {saving ? 'Guardando...' : 'Guardar documento'}
              </button>
            </div>
          </div>
        </form>
      )}

      <div className="bg-white border border-[#E6E2E8] overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[720px]">
          <thead>
            <tr className="border-b border-[#E6E2E8] bg-[#F9F8FA] text-[11px] uppercase tracking-[0.14em] text-[#57534E]">
              <th className="py-3 px-4 font-semibold">Folio</th>
              <th className="py-3 px-4 font-semibold">Documento</th>
              <th className="py-3 px-4 font-semibold">Tipo</th>
              <th className="py-3 px-4 font-semibold">Control</th>
              <th className="py-3 px-4 font-semibold">Fecha</th>
              <th className="py-3 px-4 font-semibold text-right">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E6E2E8] text-xs">
            {filtered.length > 0 ? (
              filtered.map((doc) => {
                const safeHref = sanitizeDocumentUrl(doc.fileUrl);
                return (
                  <tr key={doc.id} className="hover:bg-[#F9F8FA]">
                    <td className="py-3 px-4 font-mono font-semibold text-[#892B84]">
                      {doc.itemFolio || doc.itemId}
                    </td>
                    <td className="py-3 px-4 font-medium text-[#161513]">{doc.fileName}</td>
                    <td className="py-3 px-4 text-[#57534E]">{doc.docType}</td>
                    <td className="py-3 px-4">
                      <div className="flex flex-wrap items-center gap-2 text-[11px]">
                        {doc.isConfidentialNda && (
                          <span className="font-semibold text-[#B45309]">NDA</span>
                        )}
                        <button
                          type="button"
                          onClick={async () => {
                            try {
                              await onSaveDocument({ ...doc, verified: !doc.verified });
                            } catch (err) {
                              setError(
                                err instanceof Error ? err.message : 'No se pudo actualizar.'
                              );
                            }
                          }}
                          className={`inline-flex items-center gap-1 font-semibold cursor-pointer ${
                            doc.verified ? 'text-[#15803D]' : 'text-[#57534E] hover:text-[#15803D]'
                          }`}
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>{doc.verified ? 'Validado' : 'Por validar'}</span>
                        </button>
                      </div>
                    </td>
                    <td className="py-3 px-4 font-mono text-[#57534E] tabular-nums">
                      {new Date(doc.createdAt).toLocaleDateString('es-MX')}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        {safeHref && (
                          <a
                            href={safeHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 px-2.5 py-1 border border-[#E6E2E8] text-[#161513] hover:border-[#892B84] hover:text-[#892B84]"
                          >
                            <ExternalLink className="w-3 h-3" />
                            <span>Abrir</span>
                          </a>
                        )}
                        {isSuperAdmin &&
                          (confirmDeleteId === doc.id ? (
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                onClick={async () => {
                                  await onDeleteDocument(doc.id);
                                  setConfirmDeleteId(null);
                                }}
                                className="px-2 py-1 bg-[#DC2626] text-white text-[11px] font-semibold cursor-pointer"
                              >
                                Sí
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
                              onClick={() => setConfirmDeleteId(doc.id)}
                              aria-label="Eliminar documento"
                              className="p-1 text-[#57534E] hover:text-[#DC2626] cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          ))}
                      </div>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={6} className="py-10 text-center text-[#57534E]">
                  No hay documentos registrados en expedientes todavía.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
