import React, { useEffect, useState } from 'react';
import { Edit3, KeyRound, Plus, ShieldCheck, Trash2, X } from 'lucide-react';
import { AdminRole, PortalUserRecord } from '../../types/portal';
import { deletePortalUser, listPortalUsers, upsertPortalUser } from '../../lib/portalStore';

interface AdminUsersManagerProps {
  adminToken: string;
  currentUserId: string;
}

export const AdminUsersManager: React.FC<AdminUsersManagerProps> = ({
  adminToken,
  currentUserId,
}) => {
  const [users, setUsers] = useState<PortalUserRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [username, setUsername] = useState('');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [jobTitle, setJobTitle] = useState('');
  const [role, setRole] = useState<AdminRole | 'cliente'>('asesora');
  const [active, setActive] = useState(true);
  const [password, setPassword] = useState('');
  const [saving, setSaving] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const list = await listPortalUsers(adminToken);
      setUsers(list);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'No se pudieron cargar las cuentas. Verifica que ejecutaste el SQL actualizado.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, [adminToken]);

  const openForm = (user?: PortalUserRecord) => {
    setError('');
    if (user) {
      setEditingId(user.id);
      setUsername(user.username);
      setFullName(user.fullName);
      setEmail(user.email);
      setWhatsapp(user.whatsapp);
      setJobTitle(user.jobTitle);
      setRole(user.role);
      setActive(user.active);
      setPassword('');
    } else {
      setEditingId(null);
      setUsername('');
      setFullName('');
      setEmail('');
      setWhatsapp('');
      setJobTitle('Asesora Inmobiliaria');
      setRole('asesora');
      setActive(true);
      setPassword('');
    }
    setFormOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!editingId && password.length < 8) {
      setError('Define una contraseña inicial de al menos 8 caracteres.');
      return;
    }
    setSaving(true);
    try {
      await upsertPortalUser(adminToken, {
        id: editingId ?? undefined,
        username: username.trim().toLowerCase(),
        fullName: fullName.trim(),
        email: email.trim().toLowerCase(),
        whatsapp: whatsapp.trim(),
        jobTitle: jobTitle.trim(),
        role,
        active,
        password: password || undefined,
      });
      setFormOpen(false);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo guardar la cuenta.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="bg-white border border-[#E6E2E8] p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-sans text-base font-semibold text-[#161513] inline-flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#892B84]" />
            <span>Usuarios y accesos al panel</span>
          </h2>
          <p className="text-xs text-[#57534E] mt-0.5">
            Crea cuentas para tus asesoras, asigna roles o restablece contraseñas sin tocar Supabase.
          </p>
        </div>
        <button
          type="button"
          onClick={() => openForm()}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#892B84] text-white text-xs font-semibold hover:bg-[#6E206A] cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Nuevo acceso</span>
        </button>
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
            <h3 className="text-sm font-semibold text-[#161513]">
              {editingId ? 'Editar cuenta de acceso' : 'Crear cuenta de acceso'}
            </h3>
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
              <label className="block text-[11px] text-[#57534E] mb-1">Usuario *</label>
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="ej. sofia.mendoza"
                className="w-full px-3 py-2 text-xs font-mono bg-[#F9F8FA] border border-[#E6E2E8]"
              />
            </div>
            <div>
              <label className="block text-[11px] text-[#57534E] mb-1">Nombre completo *</label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-[#F9F8FA] border border-[#E6E2E8]"
              />
            </div>
            <div>
              <label className="block text-[11px] text-[#57534E] mb-1">Correo electrónico *</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-[#F9F8FA] border border-[#E6E2E8]"
              />
            </div>
            <div>
              <label className="block text-[11px] text-[#57534E] mb-1">WhatsApp</label>
              <input
                type="tel"
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-[#F9F8FA] border border-[#E6E2E8]"
              />
            </div>
            <div>
              <label className="block text-[11px] text-[#57534E] mb-1">Cargo</label>
              <input
                type="text"
                value={jobTitle}
                onChange={(e) => setJobTitle(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-[#F9F8FA] border border-[#E6E2E8]"
              />
            </div>
            <div>
              <label className="block text-[11px] text-[#57534E] mb-1">Rol</label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as AdminRole | 'cliente')}
                className="w-full px-3 py-2 text-xs bg-[#F9F8FA] border border-[#E6E2E8]"
              >
                <option value="asesora">Asesora (catálogo, CRM y agenda)</option>
                <option value="administradora">Administradora (acceso total)</option>
                <option value="cliente">Cliente (solo portal)</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-[11px] text-[#57534E] mb-1 inline-flex items-center gap-1">
                <KeyRound className="w-3 h-3" />
                <span>
                  {editingId
                    ? 'Nueva contraseña (opcional, deja vacío para conservar)'
                    : 'Contraseña inicial * (mín. 8 caracteres)'}
                </span>
              </label>
              <input
                type="password"
                autoComplete="new-password"
                required={!editingId}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3 py-2 text-xs bg-[#F9F8FA] border border-[#E6E2E8]"
              />
            </div>
            <div className="flex items-end pb-2">
              <label className="inline-flex items-center gap-2 text-xs cursor-pointer">
                <input
                  type="checkbox"
                  checked={active}
                  onChange={(e) => setActive(e.target.checked)}
                  className="accent-[#892B84]"
                />
                <span>Cuenta activa</span>
              </label>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#E6E2E8]">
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
              className="px-4 py-2 bg-[#892B84] text-white text-xs font-semibold hover:bg-[#6E206A] disabled:opacity-60 cursor-pointer"
            >
              {saving ? 'Guardando...' : 'Guardar cuenta'}
            </button>
          </div>
        </form>
      )}

      <div className="bg-white border border-[#E6E2E8] overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[680px]">
          <thead>
            <tr className="border-b border-[#E6E2E8] bg-[#F9F8FA] text-[11px] uppercase tracking-[0.14em] text-[#57534E]">
              <th className="py-3 px-4 font-semibold">Usuario</th>
              <th className="py-3 px-4 font-semibold">Nombre / Correo</th>
              <th className="py-3 px-4 font-semibold">Rol</th>
              <th className="py-3 px-4 font-semibold">Estado</th>
              <th className="py-3 px-4 font-semibold text-right">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E6E2E8] text-xs">
            {loading ? (
              <tr>
                <td colSpan={5} className="py-10 text-center text-[#57534E]">
                  Cargando cuentas registradas...
                </td>
              </tr>
            ) : users.length > 0 ? (
              users.map((u) => (
                <tr key={u.id} className="hover:bg-[#F9F8FA]">
                  <td className="py-3 px-4 font-mono text-[#161513]">@{u.username}</td>
                  <td className="py-3 px-4">
                    <p className="font-semibold text-[#161513]">{u.fullName}</p>
                    <p className="text-[11px] text-[#57534E]">{u.email}</p>
                  </td>
                  <td className="py-3 px-4 uppercase text-[11px] font-semibold text-[#892B84]">
                    {u.role}
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`text-[11px] font-semibold ${
                        u.active ? 'text-[#15803D]' : 'text-[#57534E]'
                      }`}
                    >
                      {u.active ? 'Activa' : 'Suspendida'}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openForm(u)}
                        className="p-1.5 border border-[#E6E2E8] text-[#161513] hover:border-[#892B84] hover:text-[#892B84] cursor-pointer"
                        aria-label={`Editar ${u.username}`}
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      {u.id !== currentUserId &&
                        (confirmDeleteId === u.id ? (
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={async () => {
                                try {
                                  await deletePortalUser(adminToken, u.id);
                                  setConfirmDeleteId(null);
                                  await load();
                                } catch (err) {
                                  setError(
                                    err instanceof Error
                                      ? err.message
                                      : 'No se pudo eliminar la cuenta.'
                                  );
                                }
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
                            onClick={() => setConfirmDeleteId(u.id)}
                            className="p-1.5 text-[#57534E] hover:text-[#DC2626] cursor-pointer"
                            aria-label={`Eliminar ${u.username}`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        ))}
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={5} className="py-10 text-center text-[#57534E]">
                  No hay cuentas para mostrar.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
