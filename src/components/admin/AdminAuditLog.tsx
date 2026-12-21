import React, { useEffect, useState } from 'react';
import { History, RefreshCw } from 'lucide-react';
import { AuditLogRecord } from '../../types/portal';
import { listAuditLogs } from '../../lib/portalStore';

interface AdminAuditLogProps {
  adminToken: string;
}

export const AdminAuditLog: React.FC<AdminAuditLogProps> = ({ adminToken }) => {
  const [logs, setLogs] = useState<AuditLogRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const list = await listAuditLogs(adminToken);
      setLogs(list);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'No se pudo consultar la bitácora. Verifica que ejecutaste el SQL actualizado.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, [adminToken]);

  return (
    <div className="space-y-5">
      <div className="bg-white border border-[#E6E2E8] p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-sans text-base font-semibold text-[#161513] inline-flex items-center gap-2">
            <History className="w-4 h-4 text-[#892B84]" />
            <span>Bitácora de actividad</span>
          </h2>
          <p className="text-xs text-[#57534E] mt-0.5">
            Registro cronológico de cambios realizados en inmuebles, traspasos, agenda, cuentas y contenidos.
          </p>
        </div>
        <button
          type="button"
          onClick={load}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#E6E2E8] text-xs font-semibold text-[#161513] hover:border-[#892B84] hover:text-[#892B84] cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Actualizar</span>
        </button>
      </div>

      {error && (
        <div className="p-3 bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#B91C1C]">
          {error}
        </div>
      )}

      <div className="bg-white border border-[#E6E2E8] overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[640px]">
          <thead>
            <tr className="border-b border-[#E6E2E8] bg-[#F9F8FA] text-[11px] uppercase tracking-[0.14em] text-[#57534E]">
              <th className="py-3 px-4 font-semibold">Fecha y hora</th>
              <th className="py-3 px-4 font-semibold">Usuario</th>
              <th className="py-3 px-4 font-semibold">Acción</th>
              <th className="py-3 px-4 font-semibold">Módulo</th>
              <th className="py-3 px-4 font-semibold">Detalle</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E6E2E8] text-xs">
            {loading ? (
              <tr>
                <td colSpan={5} className="py-10 text-center text-[#57534E]">
                  Cargando historial...
                </td>
              </tr>
            ) : logs.length > 0 ? (
              logs.map((log) => (
                <tr key={log.id} className="hover:bg-[#F9F8FA]">
                  <td className="py-3 px-4 font-mono text-[11px] text-[#57534E] tabular-nums">
                    {new Date(log.createdAt).toLocaleString('es-MX')}
                  </td>
                  <td className="py-3 px-4">
                    <span className="font-semibold text-[#161513]">{log.actorName}</span>{' '}
                    <span className="text-[11px] text-[#892B84] uppercase">({log.actorRole})</span>
                  </td>
                  <td className="py-3 px-4 text-[#161513]">{log.action}</td>
                  <td className="py-3 px-4 text-[#57534E]">{log.entityType}</td>
                  <td className="py-3 px-4 font-mono text-[11px] text-[#57534E]">
                    {log.entityLabel || '—'}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={5} className="py-10 text-center text-[#57534E]">
                  Sin movimientos registrados todavía.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
