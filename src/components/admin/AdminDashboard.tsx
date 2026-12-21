import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Building2,
  Calendar,
  Check,
  ClipboardList,
  Download,
  Edit3,
  FileLock2,
  FileText,
  History,
  Image as ImageIcon,
  Inbox,
  LayoutDashboard,
  LogOut,
  Mail,
  MapPin,
  Menu,
  MessageCircle,
  Phone,
  Plus,
  Search,
  ShieldCheck,
  Star,
  Store,
  Trash2,
  Upload,
  User,
  Users,
  X,
} from 'lucide-react';
import {
  AdminSession,
  Advisor,
  ConsignmentRecord,
  LeadRecord,
  LeadStatus,
  ListingDocument,
  OperationType,
  PropertyListing,
  PropertyStatus,
  SiteContent,
  TraspasoListing,
  TraspasoStatus,
  VisitAppointment,
} from '../../types/portal';
import { HERO_IMAGE, TRASPASO_GIROS, formatMxn } from '../../data/properties';
import { formatReadableDate } from '../../lib/calendarUtils';
import { downloadCsv } from '../../lib/csvUtils';
import {
  getInitials,
  sanitizeImageUrl,
  sanitizePhoneForTel,
  uploadPortalMedia,
} from '../../lib/imageUtils';
import { BrandLogo } from '../BrandLogo';
import { buildWhatsAppHref } from '../WhatsAppButton';
import { PropertyEditorModal } from './PropertyEditorModal';
import { TraspasoEditorModal } from './TraspasoEditorModal';
import { AdminCmsEditor } from './AdminCmsEditor';
import { AdminAgenda } from './AdminAgenda';
import { AdminPhotosManager } from './AdminPhotosManager';
import { AdminProfile, AdminProfileUpdates } from './AdminProfile';
import { AdminConsignments } from './AdminConsignments';
import { AdminDocuments } from './AdminDocuments';
import { AdminUsersManager } from './AdminUsersManager';
import { AdminAuditLog } from './AdminAuditLog';

type AdminView =
  | 'overview'
  | 'agenda'
  | 'photos'
  | 'properties'
  | 'traspasos'
  | 'leads'
  | 'consignments'
  | 'documents'
  | 'advisors'
  | 'users'
  | 'cms'
  | 'audit'
  | 'profile';

interface AdminDashboardProps {
  session: AdminSession;
  properties: PropertyListing[];
  traspasos: TraspasoListing[];
  advisors: Advisor[];
  leads: LeadRecord[];
  appointments: VisitAppointment[];
  consignments: ConsignmentRecord[];
  documents: ListingDocument[];
  siteContent: SiteContent;
  onBackToPortal: () => void;
  onLogout: () => void;
  onUpdateProfile: (updates: AdminProfileUpdates) => Promise<void>;
  onChangePassword: (currentPassword: string, newPassword: string) => Promise<void>;
  onSaveProperty: (property: PropertyListing) => Promise<void>;
  onDeleteProperty: (id: string) => Promise<void>;
  onSaveTraspaso: (traspaso: TraspasoListing) => Promise<void>;
  onDeleteTraspaso: (id: string) => Promise<void>;
  onUpdateLead: (lead: LeadRecord) => Promise<void>;
  onDeleteLead: (id: string) => Promise<void>;
  onSaveAdvisor: (advisor: Advisor) => Promise<void>;
  onDeleteAdvisor: (id: string, reassignToId?: string) => Promise<void>;
  onSaveAppointment: (appointment: VisitAppointment) => Promise<void>;
  onDeleteAppointment: (id: string) => Promise<void>;
  onUpdateConsignment: (item: ConsignmentRecord) => Promise<void>;
  onDeleteConsignment: (id: string) => Promise<void>;
  onSaveDocument: (doc: ListingDocument) => Promise<void>;
  onDeleteDocument: (id: string) => Promise<void>;
  onSaveSiteContent: (content: SiteContent) => Promise<void>;
  onResetDefaults: () => Promise<void>;
}

const LEAD_STATUS_OPTIONS: LeadStatus[] = [
  'Nuevo',
  'Contactado',
  'Visita agendada',
  'En negociación',
  'Cerrado',
  'Archivado',
];

const PROPERTY_STATUS_OPTIONS: PropertyStatus[] = [
  'Disponible',
  'Apartada',
  'Vendida',
  'Rentada',
  'Oculta',
];

const TRASPASO_STATUS_OPTIONS: TraspasoStatus[] = [
  'Disponible',
  'Apartado',
  'Traspasado',
  'Oculto',
];

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  session,
  properties,
  traspasos,
  advisors,
  leads,
  appointments,
  consignments,
  documents,
  siteContent,
  onBackToPortal,
  onLogout,
  onUpdateProfile,
  onChangePassword,
  onSaveProperty,
  onDeleteProperty,
  onSaveTraspaso,
  onDeleteTraspaso,
  onUpdateLead,
  onDeleteLead,
  onSaveAdvisor,
  onDeleteAdvisor,
  onSaveAppointment,
  onDeleteAppointment,
  onUpdateConsignment,
  onDeleteConsignment,
  onSaveDocument,
  onDeleteDocument,
  onSaveSiteContent,
  onResetDefaults,
}) => {
  const [view, setView] = useState<AdminView>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [agendaPrefill, setAgendaPrefill] = useState<Partial<VisitAppointment> | null>(null);
  const [dashboardError, setDashboardError] = useState('');

  // Properties table controls
  const [propQuery, setPropQuery] = useState('');
  const [propOpFilter, setPropOpFilter] = useState<'Todas' | OperationType>('Todas');
  const [propStatusFilter, setPropStatusFilter] = useState<'Todos' | PropertyStatus>('Todos');
  const [editingPriceId, setEditingPriceId] = useState<string | null>(null);
  const [editingPriceValue, setEditingPriceValue] = useState('');
  const [confirmDeletePropId, setConfirmDeletePropId] = useState<string | null>(null);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editorProperty, setEditorProperty] = useState<PropertyListing | null>(null);

  // Traspasos table controls
  const [traspQuery, setTraspQuery] = useState('');
  const [traspGiroFilter, setTraspGiroFilter] = useState<string>('Todos');
  const [traspStatusFilter, setTraspStatusFilter] = useState<'Todos' | TraspasoStatus>('Todos');
  const [editingTraspPriceId, setEditingTraspPriceId] = useState<string | null>(null);
  const [editingTraspPriceValue, setEditingTraspPriceValue] = useState('');
  const [confirmDeleteTraspId, setConfirmDeleteTraspId] = useState<string | null>(null);
  const [traspEditorOpen, setTraspEditorOpen] = useState(false);
  const [editorTraspaso, setEditorTraspaso] = useState<TraspasoListing | null>(null);

  // Leads CRM controls
  const [leadStatusFilter, setLeadStatusFilter] = useState<'Todos' | LeadStatus>('Todos');
  const [leadQuery, setLeadQuery] = useState('');
  const [selectedLeadId, setSelectedLeadId] = useState<string | null>(leads[0]?.id ?? null);
  const [notesDraft, setNotesDraft] = useState('');
  const [notesDirty, setNotesDirty] = useState(false);
  const [notesSaving, setNotesSaving] = useState(false);
  const [notesSavedNotice, setNotesSavedNotice] = useState(false);

  // Advisors form state
  const [advFormOpen, setAdvFormOpen] = useState(false);
  const [advEditingId, setAdvEditingId] = useState<string | null>(null);
  const [advName, setAdvName] = useState('');
  const [advRole, setAdvRole] = useState('');
  const [advLicense, setAdvLicense] = useState('');
  const [advEmail, setAdvEmail] = useState('');
  const [advPhone, setAdvPhone] = useState('');
  const [advZone, setAdvZone] = useState('');
  const [advBio, setAdvBio] = useState('');
  const [advAvatarUrl, setAdvAvatarUrl] = useState('');
  const [advActive, setAdvActive] = useState(true);
  const [advSaving, setAdvSaving] = useState(false);
  const [advError, setAdvError] = useState('');
  const [confirmDeleteAdvId, setConfirmDeleteAdvId] = useState<string | null>(null);
  const [reassignAdvisorId, setReassignAdvisorId] = useState<string>('');
  const [confirmDeleteLeadId, setConfirmDeleteLeadId] = useState<string | null>(null);

  const activeGiros =
    siteContent.traspasoGiros && siteContent.traspasoGiros.length > 0
      ? siteContent.traspasoGiros
      : TRASPASO_GIROS;

  const metrics = useMemo(() => {
    const active = properties.filter((p) => p.status === 'Disponible').length;
    const totalVisible = properties.filter((p) => p.status !== 'Oculta').length;
    const activeTraspasos = traspasos.filter((t) => t.status === 'Disponible').length;
    const totalVisibleTraspasos = traspasos.filter((t) => t.status !== 'Oculto').length;
    const scheduledVisits = appointments.filter(
      (a) => a.status === 'Programada' || a.status === 'Confirmada'
    ).length;
    const newLeads = leads.filter((l) => l.status === 'Nuevo').length;
    const newConsignments = consignments.filter((c) => c.status === 'Nueva').length;
    return {
      active,
      totalVisible,
      activeTraspasos,
      totalVisibleTraspasos,
      scheduledVisits,
      newLeads,
      newConsignments,
    };
  }, [properties, traspasos, leads, appointments, consignments]);

  const filteredProps = useMemo(() => {
    const q = propQuery.trim().toLowerCase();
    return properties.filter((p) => {
      if (propOpFilter !== 'Todas' && p.operation !== propOpFilter) return false;
      if (propStatusFilter !== 'Todos' && p.status !== propStatusFilter) return false;
      if (q) {
        const hay = `${p.folio} ${p.title} ${p.zone} ${p.state}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [properties, propQuery, propOpFilter, propStatusFilter]);

  const filteredTraspasos = useMemo(() => {
    const q = traspQuery.trim().toLowerCase();
    return traspasos.filter((t) => {
      if (traspGiroFilter !== 'Todos' && t.giro !== traspGiroFilter) return false;
      if (traspStatusFilter !== 'Todos' && t.status !== traspStatusFilter) return false;
      if (q) {
        const hay = `${t.folio} ${t.title} ${t.giro} ${t.zone} ${t.state}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [traspasos, traspQuery, traspGiroFilter, traspStatusFilter]);

  const filteredLeads = useMemo(() => {
    const q = leadQuery.trim().toLowerCase();
    return leads.filter((l) => {
      if (leadStatusFilter !== 'Todos' && l.status !== leadStatusFilter) return false;
      if (q) {
        const hay = `${l.name} ${l.email} ${l.phone} ${l.propertyFolio ?? ''} ${l.intent}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [leads, leadStatusFilter, leadQuery]);

  const activeLead = useMemo(
    () => leads.find((l) => l.id === selectedLeadId) ?? filteredLeads[0] ?? null,
    [leads, selectedLeadId, filteredLeads]
  );

  useEffect(() => {
    setNotesDraft(activeLead?.internalNotes ?? '');
    setNotesDirty(false);
    setNotesSavedNotice(false);
  }, [activeLead?.id]);

  const handleSaveLeadNotes = async () => {
    if (!activeLead || notesSaving) return;
    setDashboardError('');
    setNotesSaving(true);
    try {
      await onUpdateLead({
        ...activeLead,
        internalNotes: notesDraft,
      });
      setNotesDirty(false);
      setNotesSavedNotice(true);
      window.setTimeout(() => setNotesSavedNotice(false), 2500);
    } catch (err) {
      setDashboardError(
        err instanceof Error ? err.message : 'No se pudieron guardar las notas internas.'
      );
    } finally {
      setNotesSaving(false);
    }
  };

  const navItems: { id: AdminView; label: string; icon: React.ReactNode; adminOnly?: boolean }[] =
    [
      { id: 'overview', label: 'Resumen', icon: <LayoutDashboard className="w-4 h-4" /> },
      { id: 'agenda', label: 'Agenda de visitas', icon: <Calendar className="w-4 h-4" /> },
      { id: 'photos', label: 'Fotos y Portada', icon: <ImageIcon className="w-4 h-4" /> },
      { id: 'properties', label: 'Inmuebles y precios', icon: <Building2 className="w-4 h-4" /> },
      { id: 'traspasos', label: 'Traspasos comerciales', icon: <Store className="w-4 h-4" /> },
      { id: 'leads', label: 'Prospectos y visitas', icon: <Inbox className="w-4 h-4" /> },
      { id: 'consignments', label: 'Consignaciones', icon: <ClipboardList className="w-4 h-4" /> },
      { id: 'documents', label: 'Expedientes y NDA', icon: <FileLock2 className="w-4 h-4" /> },
      { id: 'advisors', label: 'Asesoras', icon: <Users className="w-4 h-4" /> },
      {
        id: 'users',
        label: 'Usuarios y accesos',
        icon: <ShieldCheck className="w-4 h-4" />,
        adminOnly: true,
      },
      { id: 'cms', label: 'Contenidos del portal', icon: <FileText className="w-4 h-4" /> },
      {
        id: 'audit',
        label: 'Bitácora',
        icon: <History className="w-4 h-4" />,
        adminOnly: true,
      },
      { id: 'profile', label: 'Mi Perfil', icon: <User className="w-4 h-4" /> },
    ];

  const visibleNavItems = navItems.filter(
    (item) => !item.adminOnly || session.role === 'administradora'
  );

  const currentTitle =
    visibleNavItems.find((i) => i.id === view)?.label ?? 'Resumen';

  const handleInlinePriceSave = async (prop: PropertyListing) => {
    const val = Number(editingPriceValue);
    if (!isNaN(val) && val > 0) {
      setDashboardError('');
      try {
        await onSaveProperty({
          ...prop,
          priceMxn: val,
          updatedAt: new Date().toISOString(),
        });
        setEditingPriceId(null);
      } catch (err) {
        setDashboardError(
          err instanceof Error ? err.message : 'No se pudo actualizar el precio del inmueble.'
        );
      }
      return;
    }
    setEditingPriceId(null);
  };

  const handleInlineTraspPriceSave = async (trasp: TraspasoListing) => {
    const val = Number(editingTraspPriceValue);
    if (!isNaN(val) && val > 0) {
      setDashboardError('');
      try {
        await onSaveTraspaso({
          ...trasp,
          priceMxn: val,
          updatedAt: new Date().toISOString(),
        });
        setEditingTraspPriceId(null);
      } catch (err) {
        setDashboardError(
          err instanceof Error ? err.message : 'No se pudo actualizar el monto del traspaso.'
        );
      }
      return;
    }
    setEditingTraspPriceId(null);
  };

  const openAdvisorForm = (adv?: Advisor) => {
    setAdvError('');
    if (adv) {
      setAdvEditingId(adv.id);
      setAdvName(adv.name);
      setAdvRole(adv.role);
      setAdvLicense(adv.license);
      setAdvEmail(adv.email);
      setAdvPhone(adv.phone);
      setAdvZone(adv.zone ?? '');
      setAdvBio(adv.bio ?? '');
      setAdvAvatarUrl(adv.avatarUrl ?? '');
      setAdvActive(adv.active);
    } else {
      setAdvEditingId(null);
      setAdvName('');
      setAdvRole('Asesora Inmobiliaria');
      setAdvLicense('');
      setAdvEmail('');
      setAdvPhone('');
      setAdvZone('');
      setAdvBio('');
      setAdvAvatarUrl('');
      setAdvActive(true);
    }
    setAdvFormOpen(true);
  };

  const handleAdvisorPhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAdvError('');
    try {
      const uploaded = await uploadPortalMedia(file, 'avatars', 600, 0.85);
      setAdvAvatarUrl(uploaded);
    } catch (err) {
      setAdvError(err instanceof Error ? err.message : 'No se pudo procesar la foto.');
    }
    e.target.value = '';
  };

  const handleSaveAdvisorForm = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdvError('');
    if (!advName.trim() || !advEmail.includes('@')) {
      setAdvError('Ingresa el nombre completo y un correo electrónico válido.');
      return;
    }
    if (advAvatarUrl.trim() && !sanitizeImageUrl(advAvatarUrl)) {
      setAdvError('La URL de la foto debe iniciar con https:// o ser una imagen subida.');
      return;
    }
    setAdvSaving(true);
    try {
      await onSaveAdvisor({
        id: advEditingId ?? `adv-${Date.now()}`,
        name: advName.trim(),
        role: advRole.trim() || 'Asesora Inmobiliaria',
        license: advLicense.trim(),
        email: advEmail.trim(),
        phone: advPhone.trim(),
        zone: advZone.trim(),
        bio: advBio.trim(),
        avatarUrl: sanitizeImageUrl(advAvatarUrl),
        active: advActive,
      });
      setAdvFormOpen(false);
    } catch (err) {
      setAdvError(
        err instanceof Error ? err.message : 'No se pudo guardar la información de la asesora.'
      );
    } finally {
      setAdvSaving(false);
    }
  };

  const sessionAvatar = sanitizeImageUrl(session.avatarUrl);

  return (
    <div className="min-h-screen bg-[#F9F8FA] text-[#161513] flex">
      {/* Sidebar Desktop */}
      <aside className="hidden lg:flex w-[260px] shrink-0 bg-white border-r border-[#E6E2E8] flex-col sticky top-0 h-screen">
        <div className="h-16 px-5 border-b border-[#E6E2E8] flex items-center shrink-0">
          <BrandLogo className="h-9 w-auto" />
        </div>

        <nav aria-label="Menú de administración" className="flex-1 overflow-y-auto p-3 space-y-1">
            {visibleNavItems.map((item) => {
              const active = view === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setView(item.id)}
                  className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 text-xs font-medium transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#892B84] text-white'
                      : 'text-[#57534E] hover:bg-[#F9F8FA] hover:text-[#161513]'
                  }`}
                >
                  <span className="inline-flex items-center gap-2.5 truncate">
                    {item.icon}
                    <span>{item.label}</span>
                  </span>
                  {item.id === 'leads' && metrics.newLeads > 0 && (
                    <span
                      className={`font-mono text-[11px] tabular-nums ${
                        active ? 'text-white/90' : 'text-[#892B84] font-semibold'
                      }`}
                    >
                      {metrics.newLeads}
                    </span>
                  )}
                  {item.id === 'agenda' && metrics.scheduledVisits > 0 && (
                    <span
                      className={`font-mono text-[11px] tabular-nums ${
                        active ? 'text-white/90' : 'text-[#892B84] font-semibold'
                      }`}
                    >
                      {metrics.scheduledVisits}
                    </span>
                  )}
                  {item.id === 'consignments' && metrics.newConsignments > 0 && (
                    <span
                      className={`font-mono text-[11px] tabular-nums ${
                        active ? 'text-white/90' : 'text-[#892B84] font-semibold'
                      }`}
                    >
                      {metrics.newConsignments}
                    </span>
                  )}
                </button>
              );
            })}
        </nav>

        <div className="p-4 border-t border-[#E6E2E8] space-y-3 shrink-0 bg-white">
          <button
            type="button"
            onClick={() => setView('profile')}
            className="w-full text-left flex items-center gap-3 p-2 -mx-2 hover:bg-[#F9F8FA] transition-colors cursor-pointer"
          >
            <div className="w-10 h-10 shrink-0 border border-[#E6E2E8] bg-[#F9F5F9] overflow-hidden flex items-center justify-center">
              {sessionAvatar ? (
                <img
                  src={sessionAvatar}
                  alt={session.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="font-editorial text-sm font-medium text-[#892B84]">
                  {getInitials(session.name)}
                </span>
              )}
            </div>
            <div className="min-w-0 text-xs">
              <p className="font-semibold text-[#161513] truncate">{session.name}</p>
              <p className="text-[#57534E] truncate">{session.jobTitle || session.email}</p>
              <p className="mt-0.5 text-[10px] uppercase tracking-[0.14em] text-[#892B84] font-semibold">
                {session.role} · Editar perfil
              </p>
            </div>
          </button>
          <button
            type="button"
            onClick={onLogout}
            className="w-full py-2 px-3 border border-[#E6E2E8] text-xs font-medium text-[#57534E] hover:text-[#161513] hover:border-[#161513]/30 inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Cerrar sesión</span>
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden bg-[#161513]/50"
          onClick={() => setSidebarOpen(false)}
        >
          <aside
            className="w-[260px] h-full bg-white border-r border-[#E6E2E8] flex flex-col justify-between"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <div className="h-16 px-4 border-b border-[#E6E2E8] flex items-center justify-between">
                <BrandLogo className="h-9 w-auto" />
                <button
                  type="button"
                  onClick={() => setSidebarOpen(false)}
                  aria-label="Cerrar navegación"
                  className="w-8 h-8 inline-flex items-center justify-center border border-[#E6E2E8]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <nav className="p-3 space-y-1 overflow-y-auto">
                {visibleNavItems.map((item) => {
                  const active = view === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setView(item.id);
                        setSidebarOpen(false);
                      }}
                      className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 text-xs font-medium ${
                        active ? 'bg-[#892B84] text-white' : 'text-[#57534E]'
                      }`}
                    >
                      <span className="inline-flex items-center gap-2.5 truncate">
                        {item.icon}
                        <span>{item.label}</span>
                      </span>
                      {item.id === 'leads' && metrics.newLeads > 0 && (
                        <span className={`font-mono text-[11px] ${active ? 'text-white' : 'text-[#892B84] font-semibold'}`}>
                          {metrics.newLeads}
                        </span>
                      )}
                      {item.id === 'agenda' && metrics.scheduledVisits > 0 && (
                        <span className={`font-mono text-[11px] ${active ? 'text-white' : 'text-[#892B84] font-semibold'}`}>
                          {metrics.scheduledVisits}
                        </span>
                      )}
                      {item.id === 'consignments' && metrics.newConsignments > 0 && (
                        <span className={`font-mono text-[11px] ${active ? 'text-white' : 'text-[#892B84] font-semibold'}`}>
                          {metrics.newConsignments}
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>
            </div>
            <div className="p-4 border-t border-[#E6E2E8] space-y-3">
              <button
                type="button"
                onClick={() => {
                  setView('profile');
                  setSidebarOpen(false);
                }}
                className="w-full text-left flex items-center gap-2.5 p-1.5 -mx-1.5 hover:bg-[#F9F8FA]"
              >
                <div className="w-9 h-9 shrink-0 border border-[#E6E2E8] bg-[#F9F5F9] overflow-hidden flex items-center justify-center">
                  {sessionAvatar ? (
                    <img
                      src={sessionAvatar}
                      alt={session.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="font-editorial text-xs font-medium text-[#892B84]">
                      {getInitials(session.name)}
                    </span>
                  )}
                </div>
                <div className="min-w-0 text-xs">
                  <p className="font-semibold text-[#161513] truncate">{session.name}</p>
                  <p className="text-[10px] uppercase tracking-[0.14em] text-[#892B84] font-semibold">
                    {session.role} · Perfil
                  </p>
                </div>
              </button>
              <button
                type="button"
                onClick={onLogout}
                className="w-full py-2 px-3 border border-[#E6E2E8] text-xs font-medium text-[#57534E] inline-flex items-center justify-center gap-2"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Cerrar sesión</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Breadcrumb Bar */}
        <header className="sticky top-0 z-30 h-16 bg-white border-b border-[#E6E2E8] px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Abrir menú de administración"
              className="lg:hidden w-9 h-9 inline-flex items-center justify-center border border-[#E6E2E8] text-[#161513] cursor-pointer"
            >
              <Menu className="w-4 h-4" />
            </button>
            <p className="text-xs sm:text-sm text-[#57534E] truncate">
              <span>Administración</span>
              <span className="mx-2" aria-hidden="true">
                /
              </span>
              <span className="font-semibold text-[#161513]">{currentTitle}</span>
            </p>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onBackToPortal}
              className="inline-flex items-center gap-1.5 px-3 py-2 border border-[#E6E2E8] bg-white text-xs font-medium text-[#161513] hover:border-[#892B84] hover:text-[#892B84] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Ver portal público</span>
              <span className="sm:hidden">Portal</span>
            </button>
            <button
              type="button"
              onClick={onLogout}
              aria-label="Cerrar sesión"
              title="Cerrar sesión"
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 border border-[#E6E2E8] bg-white text-xs font-medium text-[#57534E] hover:border-[#B91C1C]/40 hover:text-[#B91C1C] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Cerrar sesión</span>
            </button>
            {(view === 'traspasos' || view === 'properties' || view === 'overview') &&
              (view === 'traspasos' ? (
                <button
                  type="button"
                  onClick={() => {
                    setEditorTraspaso(null);
                    setTraspEditorOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#892B84] text-white text-xs font-semibold hover:bg-[#6E206A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Nuevo traspaso</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setEditorProperty(null);
                    setEditorOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#892B84] text-white text-xs font-semibold hover:bg-[#6E206A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Nuevo inmueble</span>
                </button>
              ))}
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1320px] w-full mx-auto space-y-8">
          {dashboardError && (
            <div className="p-3.5 bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#B91C1C] flex items-center justify-between gap-3">
              <span>{dashboardError}</span>
              <button
                type="button"
                onClick={() => setDashboardError('')}
                aria-label="Cerrar error"
                className="text-[#B91C1C] hover:opacity-75 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}
          {/* VIEW 1: OVERVIEW */}
          {view === 'overview' && (
            <>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white border border-[#E6E2E8] p-5">
                  <p className="text-xs text-[#57534E]">Inmuebles disponibles</p>
                  <p className="mt-2 font-mono text-2xl font-medium text-[#161513] tabular-nums">
                    {metrics.active}
                  </p>
                  <p className="mt-1 text-[11px] text-[#78716C] tabular-nums">
                    {metrics.totalVisible} visibles en total
                  </p>
                </div>
                <div className="bg-white border border-[#E6E2E8] p-5">
                  <p className="text-xs text-[#57534E]">Traspasos disponibles</p>
                  <p className="mt-2 font-mono text-2xl font-medium text-[#161513] tabular-nums">
                    {metrics.activeTraspasos}
                  </p>
                  <p className="mt-1 text-[11px] text-[#78716C] tabular-nums">
                    {metrics.totalVisibleTraspasos} visibles en total
                  </p>
                </div>
                <div className="bg-white border border-[#E6E2E8] p-5">
                  <p className="text-xs text-[#57534E]">Visitas en agenda</p>
                  <p className="mt-2 font-mono text-2xl font-medium text-[#892B84] tabular-nums">
                    {metrics.scheduledVisits}
                  </p>
                </div>
                <div className="bg-white border border-[#E6E2E8] p-5">
                  <p className="text-xs text-[#57534E]">Solicitudes nuevas</p>
                  <p className="mt-2 font-mono text-2xl font-medium text-[#892B84] tabular-nums">
                    {metrics.newLeads}
                  </p>
                  {metrics.newConsignments > 0 && (
                    <p className="mt-1 text-[11px] text-[#892B84] font-medium tabular-nums">
                      + {metrics.newConsignments} consignaciones
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <button
                  type="button"
                  onClick={() => setView('traspasos')}
                  className="bg-white border border-[#E6E2E8] hover:border-[#892B84] p-4 text-left transition-colors cursor-pointer"
                >
                  <p className="text-xs font-semibold text-[#892B84] inline-flex items-center gap-1.5">
                    <Store className="w-3.5 h-3.5" />
                    <span>Traspasos Comerciales</span>
                  </p>
                  <p className="mt-1 text-xs text-[#57534E]">
                    Publica negocios con métricas financieras, ROI, inventario y confidencialidad.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setView('photos')}
                  className="bg-white border border-[#E6E2E8] hover:border-[#892B84] p-4 text-left transition-colors cursor-pointer"
                >
                  <p className="text-xs font-semibold text-[#892B84] inline-flex items-center gap-1.5">
                    <ImageIcon className="w-3.5 h-3.5" />
                    <span>Fotos y Portada</span>
                  </p>
                  <p className="mt-1 text-xs text-[#57534E]">
                    Cambia la foto principal del portal, inmuebles y traspasos.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setView('cms')}
                  className="bg-white border border-[#E6E2E8] hover:border-[#892B84] p-4 text-left transition-colors cursor-pointer"
                >
                  <p className="text-xs font-semibold text-[#892B84] inline-flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5" />
                    <span>Textos, Títulos y WhatsApp</span>
                  </p>
                  <p className="mt-1 text-xs text-[#57534E]">
                    Edita título, subtítulo, bienvenida, secciones, teléfonos y botón WhatsApp.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setView('agenda')}
                  className="bg-white border border-[#E6E2E8] hover:border-[#892B84] p-4 text-left transition-colors cursor-pointer"
                >
                  <p className="text-xs font-semibold text-[#892B84] inline-flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>Agenda de Visitas</span>
                  </p>
                  <p className="mt-1 text-xs text-[#57534E]">
                    Programa citas en calendario, descarga al móvil (.ics) y activa alertas.
                  </p>
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Recent Leads */}
                <div className="lg:col-span-7 bg-white border border-[#E6E2E8]">
                  <div className="px-5 py-4 border-b border-[#E6E2E8] flex items-center justify-between gap-4">
                    <h2 className="font-sans text-sm font-semibold text-[#161513]">
                      Últimos prospectos y visitas
                    </h2>
                    <button
                      type="button"
                      onClick={() => setView('leads')}
                      className="text-xs font-semibold text-[#892B84] hover:underline cursor-pointer"
                    >
                      Abrir bandeja completa
                    </button>
                  </div>
                  <div className="divide-y divide-[#E6E2E8]">
                    {leads.slice(0, 5).map((lead) => (
                      <div
                        key={lead.id}
                        className="px-5 py-3.5 flex items-center justify-between gap-4 hover:bg-[#F9F8FA]"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-[#161513] truncate">{lead.name}</p>
                          <p className="text-xs text-[#57534E] truncate">
                            {lead.intent}
                            {lead.propertyFolio ? ` · ${lead.propertyFolio}` : ''}
                          </p>
                        </div>
                        <div className="flex items-center gap-3 shrink-0">
                          <span
                            className={`text-xs font-medium ${
                              lead.status === 'Nuevo' ? 'text-[#892B84]' : 'text-[#57534E]'
                            }`}
                          >
                            {lead.status}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedLeadId(lead.id);
                              setView('leads');
                            }}
                            className="text-xs font-semibold text-[#161513] hover:text-[#892B84] cursor-pointer"
                          >
                            Revisar
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Upcoming Appointments Preview */}
                <div className="lg:col-span-5 bg-white border border-[#E6E2E8]">
                  <div className="px-5 py-4 border-b border-[#E6E2E8] flex items-center justify-between gap-4">
                    <h2 className="font-sans text-sm font-semibold text-[#161513]">
                      Próximas visitas en agenda
                    </h2>
                    <button
                      type="button"
                      onClick={() => setView('agenda')}
                      className="text-xs font-semibold text-[#892B84] hover:underline cursor-pointer"
                    >
                      Abrir calendario
                    </button>
                  </div>
                  <div className="divide-y divide-[#E6E2E8]">
                    {appointments.filter((a) => a.status !== 'Cancelada').length > 0 ? (
                      appointments
                        .filter((a) => a.status !== 'Cancelada')
                        .slice(0, 5)
                        .map((apt) => (
                          <div
                            key={apt.id}
                            className="px-5 py-3.5 flex items-center justify-between gap-3"
                          >
                            <div className="min-w-0">
                              <p className="text-sm font-medium text-[#161513] truncate">
                                {apt.title}
                              </p>
                              <p className="text-xs text-[#57534E] font-mono tabular-nums truncate">
                                {formatReadableDate(apt.date)} · {apt.startTime} · {apt.clientName}
                              </p>
                            </div>
                            <span className="text-[11px] font-semibold text-[#892B84] shrink-0">
                              {apt.status}
                            </span>
                          </div>
                        ))
                    ) : (
                      <div className="p-6 text-center text-xs text-[#57534E]">
                        No hay visitas programadas todavía.
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </>
          )}

          {/* VIEW 2: AGENDA & CALENDAR */}
          {view === 'agenda' && (
            <AdminAgenda
              appointments={appointments}
              properties={properties}
              traspasos={traspasos}
              advisors={advisors}
              prefillDraft={agendaPrefill}
              onClearPrefill={() => setAgendaPrefill(null)}
              onSaveAppointment={onSaveAppointment}
              onDeleteAppointment={onDeleteAppointment}
            />
          )}

          {/* VIEW 2B: PHOTOS & COVER MANAGER */}
          {view === 'photos' && (
            <AdminPhotosManager
              siteContent={siteContent}
              properties={properties}
              traspasos={traspasos}
              onSaveSiteContent={onSaveSiteContent}
              onSaveProperty={onSaveProperty}
              onSaveTraspaso={onSaveTraspaso}
            />
          )}

          {/* VIEW 2: PROPERTIES & INLINE PRICING */}
          {view === 'properties' && (
            <div className="space-y-4">
              {/* Filter bar */}
              <div className="bg-white border border-[#E6E2E8] p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-3 flex-1 min-w-0">
                  <div className="relative w-full sm:w-64">
                    <Search className="w-4 h-4 text-[#57534E] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="search"
                      value={propQuery}
                      onChange={(e) => setPropQuery(e.target.value)}
                      placeholder="Buscar folio, título o zona..."
                      className="w-full pl-9 pr-3 py-2 text-xs bg-[#F9F8FA] border border-[#E6E2E8] focus:outline-none focus:border-[#892B84]"
                    />
                  </div>

                  <select
                    value={propOpFilter}
                    onChange={(e) => setPropOpFilter(e.target.value as 'Todas' | OperationType)}
                    className="px-3 py-2 text-xs bg-[#F9F8FA] border border-[#E6E2E8] focus:outline-none focus:border-[#892B84]"
                  >
                    <option value="Todas">Todas las operaciones</option>
                    <option value="Venta">Venta</option>
                    <option value="Renta">Renta</option>
                    <option value="Terreno">Terreno</option>
                  </select>

                  <select
                    value={propStatusFilter}
                    onChange={(e) =>
                      setPropStatusFilter(e.target.value as 'Todos' | PropertyStatus)
                    }
                    className="px-3 py-2 text-xs bg-[#F9F8FA] border border-[#E6E2E8] focus:outline-none focus:border-[#892B84]"
                  >
                    <option value="Todos">Todos los estatus</option>
                    {PROPERTY_STATUS_OPTIONS.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center gap-3">
                  <span className="font-mono text-xs text-[#57534E] tabular-nums">
                    {filteredProps.length} resultados
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      downloadCsv(
                        'inmuebles-mujer-inmobiliaria',
                        ['Folio', 'Título', 'Operación', 'Categoría', 'Estado', 'Zona', 'Precio MXN', 'Estatus', 'Asesora'],
                        filteredProps.map((p) => [
                          p.folio,
                          p.title,
                          p.operation,
                          p.category,
                          p.state,
                          p.zone,
                          p.priceMxn,
                          p.status,
                          p.advisor.name,
                        ])
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-2 border border-[#E6E2E8] bg-white text-xs font-semibold text-[#161513] hover:border-[#892B84] hover:text-[#892B84] cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>CSV</span>
                  </button>
                </div>
              </div>

              {/* High-Density Data Table */}
              <div className="bg-white border border-[#E6E2E8] overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[780px]">
                  <thead>
                    <tr className="border-b border-[#E6E2E8] bg-[#F9F8FA] text-[11px] uppercase tracking-[0.14em] text-[#57534E]">
                      <th className="py-3 px-4 font-semibold">Folio</th>
                      <th className="py-3 px-4 font-semibold">Inmueble / Plaza</th>
                      <th className="py-3 px-4 font-semibold">Operación</th>
                      <th className="py-3 px-4 font-semibold">Estatus</th>
                      <th className="py-3 px-4 font-semibold text-right">Precio (MXN)</th>
                      <th className="py-3 px-4 font-semibold text-center">Destacada</th>
                      <th className="py-3 px-4 font-semibold text-right">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E6E2E8] text-xs">
                    {filteredProps.map((prop) => (
                      <tr key={prop.id} className="hover:bg-[#F9F8FA]">
                        <td className="py-3 px-4 font-mono text-[#892B84] font-medium whitespace-nowrap">
                          {prop.folio}
                        </td>
                        <td className="py-3 px-4 min-w-[210px]">
                          <p className="font-semibold text-[#161513]">{prop.title}</p>
                          <p className="text-[11px] text-[#57534E] truncate">{prop.zone}</p>
                        </td>
                        <td className="py-3 px-4 text-[#161513] whitespace-nowrap">
                          {prop.operation}
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          <select
                            aria-label={`Cambiar estatus de ${prop.title}`}
                            value={prop.status}
                            onChange={async (e) => {
                              setDashboardError('');
                              try {
                                await onSaveProperty({
                                  ...prop,
                                  status: e.target.value as PropertyStatus,
                                  updatedAt: new Date().toISOString(),
                                });
                              } catch (err) {
                                setDashboardError(
                                  err instanceof Error
                                    ? err.message
                                    : 'No se pudo actualizar el estatus del inmueble.'
                                );
                              }
                            }}
                            className={`px-2 py-1 text-xs border bg-white focus:outline-none focus:border-[#892B84] ${
                              prop.status === 'Disponible'
                                ? 'text-[#16A34A] border-[#E6E2E8]'
                                : prop.status === 'Apartada'
                                ? 'text-[#D97706] border-[#E6E2E8]'
                                : 'text-[#57534E] border-[#E6E2E8]'
                            }`}
                          >
                            {PROPERTY_STATUS_OPTIONS.map((st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums whitespace-nowrap">
                          {editingPriceId === prop.id ? (
                            <div className="inline-flex items-center gap-1 justify-end">
                              <input
                                type="number"
                                min={0}
                                step={1000}
                                value={editingPriceValue}
                                onChange={(e) => setEditingPriceValue(e.target.value)}
                                className="w-28 px-2 py-1 text-xs text-right border border-[#892B84] bg-white focus:outline-none"
                              />
                              <button
                                type="button"
                                onClick={() => handleInlinePriceSave(prop)}
                                aria-label="Guardar precio"
                                className="p-1 bg-[#892B84] text-white cursor-pointer"
                              >
                                <Check className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingPriceId(null)}
                                aria-label="Cancelar"
                                className="p-1 border border-[#E6E2E8] text-[#57534E] cursor-pointer"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                setEditingPriceId(prop.id);
                                setEditingPriceValue(String(prop.priceMxn));
                              }}
                              title="Clic para editar precio rápido"
                              className="inline-flex items-center gap-1.5 text-[#161513] hover:text-[#892B84] cursor-pointer"
                            >
                              <span>
                                {formatMxn(prop.priceMxn)}
                                {prop.priceSuffix ? ` ${prop.priceSuffix}` : ''}
                              </span>
                              <Edit3 className="w-3 h-3 opacity-60" />
                            </button>
                          )}
                        </td>
                        <td className="py-3 px-4 text-center">
                          <button
                            type="button"
                            onClick={async () => {
                              setDashboardError('');
                              try {
                                await onSaveProperty({
                                  ...prop,
                                  featured: !prop.featured,
                                  updatedAt: new Date().toISOString(),
                                });
                              } catch (err) {
                                setDashboardError(
                                  err instanceof Error
                                    ? err.message
                                    : 'No se pudo actualizar el inmueble.'
                                );
                              }
                            }}
                            aria-label={
                              prop.featured ? 'Quitar de destacadas' : 'Marcar como destacada'
                            }
                            className={`p-1.5 inline-flex items-center justify-center cursor-pointer ${
                              prop.featured
                                ? 'text-[#892B84]'
                                : 'text-[#A8A29E] hover:text-[#161513]'
                            }`}
                          >
                            <Star className={`w-4 h-4 ${prop.featured ? 'fill-current' : ''}`} />
                          </button>
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap">
                          {confirmDeletePropId === prop.id ? (
                            <div className="inline-flex items-center gap-2">
                              <button
                                type="button"
                                onClick={async () => {
                                  setDashboardError('');
                                  try {
                                    await onDeleteProperty(prop.id);
                                    setConfirmDeletePropId(null);
                                  } catch (err) {
                                    setDashboardError(
                                      err instanceof Error
                                        ? err.message
                                        : 'No se pudo eliminar el inmueble.'
                                    );
                                  }
                                }}
                                className="px-2 py-1 bg-[#DC2626] text-white text-[11px] font-semibold cursor-pointer"
                              >
                                Eliminar
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeletePropId(null)}
                                className="px-2 py-1 border border-[#E6E2E8] text-[11px] cursor-pointer"
                              >
                                No
                              </button>
                            </div>
                          ) : (
                            <div className="inline-flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditorProperty(prop);
                                  setEditorOpen(true);
                                }}
                                className="px-2.5 py-1 border border-[#E6E2E8] text-xs font-medium text-[#161513] hover:border-[#892B84] hover:text-[#892B84] cursor-pointer"
                              >
                                Editar
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeletePropId(prop.id)}
                                aria-label={`Eliminar ${prop.title}`}
                                className="p-1.5 text-[#57534E] hover:text-[#DC2626] cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {filteredProps.length === 0 && (
                  <div className="p-10 text-center space-y-3">
                    <p className="text-sm font-medium text-[#161513]">
                      No hay propiedades que coincidan con la búsqueda.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setPropQuery('');
                        setPropOpFilter('Todas');
                        setPropStatusFilter('Todos');
                      }}
                      className="px-3.5 py-2 border border-[#E6E2E8] text-xs font-semibold cursor-pointer"
                    >
                      Limpiar filtros
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* VIEW 2C: INDEPENDENT TRASPASOS MANAGEMENT */}
          {view === 'traspasos' && (
            <div className="space-y-4">
              <div className="bg-white border border-[#E6E2E8] p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-3 flex-1 min-w-0">
                  <div className="relative w-full sm:w-64">
                    <Search className="w-4 h-4 text-[#57534E] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="search"
                      value={traspQuery}
                      onChange={(e) => setTraspQuery(e.target.value)}
                      placeholder="Buscar folio, negocio, giro o zona..."
                      className="w-full pl-9 pr-3 py-2 text-xs bg-[#F9F8FA] border border-[#E6E2E8] focus:outline-none focus:border-[#892B84]"
                    />
                  </div>

                  <select
                    value={traspGiroFilter}
                    onChange={(e) => setTraspGiroFilter(e.target.value)}
                    className="px-3 py-2 text-xs bg-[#F9F8FA] border border-[#E6E2E8] focus:outline-none focus:border-[#892B84]"
                  >
                    <option value="Todos">Todos los giros</option>
                    {TRASPASO_GIROS.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>

                  <select
                    value={traspStatusFilter}
                    onChange={(e) =>
                      setTraspStatusFilter(e.target.value as 'Todos' | TraspasoStatus)
                    }
                    className="px-3 py-2 text-xs bg-[#F9F8FA] border border-[#E6E2E8] focus:outline-none focus:border-[#892B84]"
                  >
                    <option value="Todos">Todos los estatus</option>
                    {TRASPASO_STATUS_OPTIONS.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center gap-3">
                  <span className="font-mono text-xs text-[#57534E] tabular-nums">
                    {filteredTraspasos.length} traspasos
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      downloadCsv(
                        'traspasos-mujer-inmobiliaria',
                        ['Folio', 'Título', 'Giro', 'Estado', 'Zona', 'Traspaso MXN', 'Renta MXN', 'Ventas MXN', 'Utilidad MXN', 'Estatus', 'Vistas'],
                        filteredTraspasos.map((t) => [
                          t.folio,
                          t.title,
                          t.giro,
                          t.state,
                          t.zone,
                          t.priceMxn,
                          t.monthlyRentMxn,
                          t.monthlySalesMxn,
                          t.monthlyNetProfitMxn,
                          t.status,
                          t.viewsCount,
                        ])
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-2 border border-[#E6E2E8] bg-white text-xs font-semibold text-[#161513] hover:border-[#892B84] hover:text-[#892B84] cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>CSV</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditorTraspaso(null);
                      setTraspEditorOpen(true);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-2 bg-[#892B84] text-white text-xs font-semibold hover:bg-[#6E206A] cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Agregar traspaso</span>
                  </button>
                </div>
              </div>

              <div className="bg-white border border-[#E6E2E8] overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[860px]">
                  <thead>
                    <tr className="border-b border-[#E6E2E8] bg-[#F9F8FA] text-[11px] uppercase tracking-[0.14em] text-[#57534E]">
                      <th className="py-3 px-4 font-semibold">Folio</th>
                      <th className="py-3 px-4 font-semibold">Negocio / Giro / Plaza</th>
                      <th className="py-3 px-4 font-semibold">Ventas / Utilidad</th>
                      <th className="py-3 px-4 font-semibold">Estatus</th>
                      <th className="py-3 px-4 font-semibold text-right">Traspaso (MXN)</th>
                      <th className="py-3 px-4 font-semibold text-center">Visitas</th>
                      <th className="py-3 px-4 font-semibold text-center">Destacado</th>
                      <th className="py-3 px-4 font-semibold text-right">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E6E2E8] text-xs">
                    {filteredTraspasos.map((trasp) => (
                      <tr key={trasp.id} className="hover:bg-[#F9F8FA]">
                        <td className="py-3 px-4 font-mono text-[#892B84] font-medium whitespace-nowrap">
                          {trasp.folio}
                        </td>
                        <td className="py-3 px-4 min-w-[230px]">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <p className="font-semibold text-[#161513]">{trasp.title}</p>
                            {trasp.verified && (
                              <span className="px-1.5 py-0.5 bg-[#ECFDF5] text-[#047857] text-[10px] font-semibold">
                                Verificado
                              </span>
                            )}
                            {trasp.urgent && (
                              <span className="px-1.5 py-0.5 bg-[#FFFBEB] text-[#B45309] text-[10px] font-semibold">
                                Urgente
                              </span>
                            )}
                            {trasp.confidentialLocation && (
                              <span className="px-1.5 py-0.5 bg-[#F5F5F4] text-[#57534E] text-[10px] font-semibold">
                                Confidencial
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-[#57534E] truncate">
                            {trasp.giro} · {trasp.zone}, {trasp.state}
                          </p>
                        </td>
                        <td className="py-3 px-4 font-mono tabular-nums whitespace-nowrap">
                          <p className="text-[#161513]">{formatMxn(trasp.monthlySalesMxn)} vta</p>
                          <p className="text-[11px] text-[#15803D]">
                            {formatMxn(trasp.monthlyNetProfitMxn)} util · {trasp.paybackMonths}m ROI
                          </p>
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          <select
                            aria-label={`Cambiar estatus de ${trasp.title}`}
                            value={trasp.status}
                            onChange={async (e) => {
                              setDashboardError('');
                              try {
                                await onSaveTraspaso({
                                  ...trasp,
                                  status: e.target.value as TraspasoStatus,
                                  updatedAt: new Date().toISOString(),
                                });
                              } catch (err) {
                                setDashboardError(
                                  err instanceof Error
                                    ? err.message
                                    : 'No se pudo actualizar el estatus del traspaso.'
                                );
                              }
                            }}
                            className={`px-2 py-1 text-xs border bg-white focus:outline-none focus:border-[#892B84] ${
                              trasp.status === 'Disponible'
                                ? 'text-[#16A34A] border-[#E6E2E8]'
                                : trasp.status === 'Apartado'
                                ? 'text-[#D97706] border-[#E6E2E8]'
                                : 'text-[#57534E] border-[#E6E2E8]'
                            }`}
                          >
                            {TRASPASO_STATUS_OPTIONS.map((st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums whitespace-nowrap">
                          {editingTraspPriceId === trasp.id ? (
                            <div className="inline-flex items-center gap-1 justify-end">
                              <input
                                type="number"
                                min={0}
                                step={5000}
                                value={editingTraspPriceValue}
                                onChange={(e) => setEditingTraspPriceValue(e.target.value)}
                                className="w-28 px-2 py-1 text-xs text-right border border-[#892B84] bg-white focus:outline-none"
                              />
                              <button
                                type="button"
                                onClick={() => handleInlineTraspPriceSave(trasp)}
                                aria-label="Guardar monto de traspaso"
                                className="p-1 bg-[#892B84] text-white cursor-pointer"
                              >
                                <Check className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingTraspPriceId(null)}
                                aria-label="Cancelar"
                                className="p-1 border border-[#E6E2E8] text-[#57534E] cursor-pointer"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                setEditingTraspPriceId(trasp.id);
                                setEditingTraspPriceValue(String(trasp.priceMxn));
                              }}
                              title="Clic para editar monto rápido"
                              className="inline-flex items-center gap-1.5 text-[#161513] hover:text-[#892B84] cursor-pointer"
                            >
                              <span>{formatMxn(trasp.priceMxn)}</span>
                              <Edit3 className="w-3 h-3 opacity-60" />
                            </button>
                          )}
                          <p className="text-[10px] text-[#57534E]">
                            Renta {formatMxn(trasp.monthlyRentMxn)}/m
                          </p>
                        </td>
                        <td className="py-3 px-4 text-center font-mono text-[#57534E] tabular-nums">
                          {trasp.viewsCount}
                        </td>
                        <td className="py-3 px-4 text-center">
                          <button
                            type="button"
                            onClick={async () => {
                              setDashboardError('');
                              try {
                                await onSaveTraspaso({
                                  ...trasp,
                                  featured: !trasp.featured,
                                  updatedAt: new Date().toISOString(),
                                });
                              } catch (err) {
                                setDashboardError(
                                  err instanceof Error
                                    ? err.message
                                    : 'No se pudo actualizar el traspaso.'
                                );
                              }
                            }}
                            aria-label={
                              trasp.featured ? 'Quitar de destacados' : 'Marcar como destacado'
                            }
                            className={`p-1.5 inline-flex items-center justify-center cursor-pointer ${
                              trasp.featured
                                ? 'text-[#892B84]'
                                : 'text-[#A8A29E] hover:text-[#161513]'
                            }`}
                          >
                            <Star className={`w-4 h-4 ${trasp.featured ? 'fill-current' : ''}`} />
                          </button>
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap">
                          {confirmDeleteTraspId === trasp.id ? (
                            <div className="inline-flex items-center gap-2">
                              <button
                                type="button"
                                onClick={async () => {
                                  setDashboardError('');
                                  try {
                                    await onDeleteTraspaso(trasp.id);
                                    setConfirmDeleteTraspId(null);
                                  } catch (err) {
                                    setDashboardError(
                                      err instanceof Error
                                        ? err.message
                                        : 'No se pudo eliminar el traspaso.'
                                    );
                                  }
                                }}
                                className="px-2 py-1 bg-[#DC2626] text-white text-[11px] font-semibold cursor-pointer"
                              >
                                Eliminar
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteTraspId(null)}
                                className="px-2 py-1 border border-[#E6E2E8] text-[11px] cursor-pointer"
                              >
                                No
                              </button>
                            </div>
                          ) : (
                            <div className="inline-flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditorTraspaso(trasp);
                                  setTraspEditorOpen(true);
                                }}
                                className="px-2.5 py-1 border border-[#E6E2E8] text-xs font-medium text-[#161513] hover:border-[#892B84] hover:text-[#892B84] cursor-pointer"
                              >
                                Editar
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteTraspId(trasp.id)}
                                aria-label={`Eliminar ${trasp.title}`}
                                className="p-1.5 text-[#57534E] hover:text-[#DC2626] cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {filteredTraspasos.length === 0 && (
                  <div className="p-10 text-center space-y-3">
                    <p className="text-sm font-medium text-[#161513]">
                      No hay traspasos que coincidan con la búsqueda.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setTraspQuery('');
                        setTraspGiroFilter('Todos');
                        setTraspStatusFilter('Todos');
                      }}
                      className="px-3.5 py-2 border border-[#E6E2E8] text-xs font-semibold cursor-pointer"
                    >
                      Limpiar filtros
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* VIEW 3: LEADS & VISITS CRM */}
          {view === 'leads' && (
            <div className="space-y-4">
              <div className="bg-white border border-[#E6E2E8] p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-3 flex-1 min-w-0">
                  <div className="relative w-full sm:w-64">
                    <Search className="w-4 h-4 text-[#57534E] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="search"
                      value={leadQuery}
                      onChange={(e) => setLeadQuery(e.target.value)}
                      placeholder="Buscar nombre, teléfono o folio..."
                      className="w-full pl-9 pr-3 py-2 text-xs bg-[#F9F8FA] border border-[#E6E2E8] focus:outline-none focus:border-[#892B84]"
                    />
                  </div>
                  <select
                    value={leadStatusFilter}
                    onChange={(e) => {
                      if (notesDirty && activeLead) {
                        void handleSaveLeadNotes();
                      }
                      setLeadStatusFilter(e.target.value as 'Todos' | LeadStatus);
                    }}
                    className="px-3 py-2 text-xs bg-[#F9F8FA] border border-[#E6E2E8] focus:outline-none focus:border-[#892B84]"
                  >
                    <option value="Todos">Todos los estatus</option>
                    {LEAD_STATUS_OPTIONS.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-mono text-xs text-[#57534E] tabular-nums">
                    {filteredLeads.length} prospectos
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      downloadCsv(
                        'prospectos-mujer-inmobiliaria',
                        ['Nombre', 'Correo', 'Teléfono', 'Interés', 'Origen', 'Folio', 'Estatus', 'Asesora', 'Fecha', 'Notas'],
                        filteredLeads.map((l) => [
                          l.name,
                          l.email,
                          l.phone,
                          l.intent,
                          l.source,
                          l.propertyFolio ?? '',
                          l.status,
                          l.assignedAdvisor,
                          new Date(l.createdAt).toLocaleDateString('es-MX'),
                          l.internalNotes || l.notes,
                        ])
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-2 border border-[#E6E2E8] bg-white text-xs font-semibold text-[#161513] hover:border-[#892B84] hover:text-[#892B84] cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>CSV</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-7 bg-white border border-[#E6E2E8] divide-y divide-[#E6E2E8]">
                  {filteredLeads.length > 0 ? (
                    filteredLeads.map((lead) => {
                      const isSelected = activeLead?.id === lead.id;
                      return (
                        <button
                          key={lead.id}
                          type="button"
                          onClick={() => {
                            if (notesDirty && activeLead && activeLead.id !== lead.id) {
                              void handleSaveLeadNotes();
                            }
                            setSelectedLeadId(lead.id);
                          }}
                          className={`w-full text-left px-5 py-4 flex items-center justify-between gap-4 transition-colors cursor-pointer ${
                            isSelected ? 'bg-[#F9F5F9]' : 'hover:bg-[#F9F8FA]'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 text-xs text-[#57534E]">
                              <span
                                className={`font-semibold ${
                                  lead.status === 'Nuevo' ? 'text-[#892B84]' : 'text-[#161513]'
                                }`}
                              >
                                {lead.status}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span>{lead.source}</span>
                            </div>
                            <p className="mt-1 text-sm font-semibold text-[#161513] truncate">
                              {lead.name}
                            </p>
                            <p className="text-xs text-[#57534E] truncate">
                              {lead.intent}
                              {lead.propertyTitle ? ` — ${lead.propertyTitle}` : ''}
                            </p>
                          </div>
                          <span className="font-mono text-[11px] text-[#57534E] tabular-nums shrink-0">
                            {new Date(lead.createdAt).toLocaleDateString('es-MX')}
                          </span>
                        </button>
                      );
                    })
                  ) : (
                    <div className="p-10 text-center text-sm text-[#57534E]">
                      No hay solicitudes registradas con estos filtros.
                    </div>
                  )}
                </div>

                {/* Lead Detail Panel */}
                <div className="lg:col-span-5 bg-white border border-[#E6E2E8] p-5 sm:p-6 space-y-5">
                  {activeLead ? (
                    <>
                      <div className="pb-4 border-b border-[#E6E2E8] flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-[11px] uppercase tracking-[0.16em] text-[#892B84] font-semibold">
                            Detalle de solicitud
                          </p>
                          <h3 className="mt-1 text-xl font-medium text-[#161513]">
                            {activeLead.name}
                          </h3>
                          <p className="mt-1 text-xs text-[#57534E] break-all">
                            {activeLead.email} · {activeLead.phone}
                          </p>
                        </div>
                        {session.role === 'administradora' && (
                          <div className="shrink-0">
                            {confirmDeleteLeadId === activeLead.id ? (
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={async () => {
                                    setDashboardError('');
                                    try {
                                      await onDeleteLead(activeLead.id);
                                      setConfirmDeleteLeadId(null);
                                      setSelectedLeadId(null);
                                    } catch (err) {
                                      setDashboardError(
                                        err instanceof Error
                                          ? err.message
                                          : 'No se pudo eliminar el prospecto.'
                                      );
                                    }
                                  }}
                                  className="px-2 py-1 bg-[#DC2626] text-white text-[11px] font-semibold cursor-pointer"
                                >
                                  Sí
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteLeadId(null)}
                                  className="px-2 py-1 border border-[#E6E2E8] text-[11px] cursor-pointer"
                                >
                                  No
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteLeadId(activeLead.id)}
                                aria-label="Eliminar prospecto"
                                className="p-1.5 text-[#57534E] hover:text-[#DC2626] cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        )}
                      </div>

                      <div className="space-y-3 text-xs">
                        <div>
                          <span className="text-[#57534E]">Interés:</span>{' '}
                          <span className="font-medium text-[#161513]">{activeLead.intent}</span>
                        </div>
                        {activeLead.propertyTitle && (
                          <div>
                            <span className="text-[#57534E]">Propiedad:</span>{' '}
                            <span className="font-medium text-[#161513]">
                              {activeLead.propertyTitle} ({activeLead.propertyFolio})
                            </span>
                          </div>
                        )}
                        {activeLead.preferredDate && (
                          <div>
                            <span className="text-[#57534E]">Fecha sugerida:</span>{' '}
                            <span className="font-mono text-[#161513]">
                              {activeLead.preferredDate}
                            </span>
                          </div>
                        )}
                        {activeLead.notes && (
                          <div className="p-3 bg-[#F9F8FA] border border-[#E6E2E8] text-[#161513] leading-relaxed">
                            {activeLead.notes}
                          </div>
                        )}
                      </div>

                      <div className="space-y-3 pt-2 border-t border-[#E6E2E8]">
                        <div>
                          <label className="block text-xs text-[#57534E] mb-1">
                            Estatus comercial
                          </label>
                          <select
                            value={activeLead.status}
                            onChange={async (e) => {
                              setDashboardError('');
                              try {
                                await onUpdateLead({
                                  ...activeLead,
                                  status: e.target.value as LeadStatus,
                                });
                              } catch (err) {
                                setDashboardError(
                                  err instanceof Error
                                    ? err.message
                                    : 'No se pudo actualizar el estatus del prospecto.'
                                );
                              }
                            }}
                            className="w-full px-3 py-2 text-xs bg-[#F9F8FA] border border-[#E6E2E8] focus:outline-none focus:border-[#892B84]"
                          >
                            {LEAD_STATUS_OPTIONS.map((st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block text-xs text-[#57534E] mb-1">
                            Asesora responsable
                          </label>
                          <select
                            value={activeLead.assignedAdvisor}
                            onChange={async (e) => {
                              setDashboardError('');
                              try {
                                const selectedAdv = advisors.find((a) => a.name === e.target.value);
                                await onUpdateLead({
                                  ...activeLead,
                                  advisorId: selectedAdv?.id,
                                  assignedAdvisor: e.target.value,
                                });
                              } catch (err) {
                                setDashboardError(
                                  err instanceof Error
                                    ? err.message
                                    : 'No se pudo reasignar la asesora.'
                                );
                              }
                            }}
                            className="w-full px-3 py-2 text-xs bg-[#F9F8FA] border border-[#E6E2E8] focus:outline-none focus:border-[#892B84]"
                          >
                            <option value="">Sin asignar</option>
                            {advisors.map((adv) => (
                              <option key={adv.id} value={adv.name}>
                                {adv.name}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <label className="block text-xs text-[#57534E]">
                              Notas internas de seguimiento
                            </label>
                            {notesSavedNotice && (
                              <span className="text-[11px] font-semibold text-[#15803D] inline-flex items-center gap-1">
                                <Check className="w-3 h-3" />
                                <span>Notas guardadas</span>
                              </span>
                            )}
                          </div>
                          <textarea
                            rows={3}
                            value={notesDraft}
                            onChange={(e) => {
                              setNotesDraft(e.target.value);
                              setNotesDirty(true);
                            }}
                            onBlur={() => {
                              if (notesDirty && notesDraft !== activeLead.internalNotes) {
                                void handleSaveLeadNotes();
                              }
                            }}
                            placeholder="Registra acuerdos, presupuesto o siguiente paso..."
                            className="w-full px-3 py-2 text-xs bg-[#F9F8FA] border border-[#E6E2E8] focus:outline-none focus:border-[#892B84]"
                          />
                          <div className="mt-1.5 flex justify-end">
                            <button
                              type="button"
                              onClick={handleSaveLeadNotes}
                              disabled={notesSaving || !notesDirty}
                              className="px-3 py-1.5 border border-[#E6E2E8] bg-white text-[11px] font-semibold text-[#161513] hover:border-[#892B84] hover:text-[#892B84] disabled:opacity-50 cursor-pointer"
                            >
                              {notesSaving ? 'Guardando...' : 'Guardar notas'}
                            </button>
                          </div>
                        </div>
                      </div>

                      <div className="space-y-2 pt-2">
                        <button
                          type="button"
                          onClick={() => {
                            const matchedProp = properties.find(
                              (p) => p.id === activeLead.propertyId
                            );
                            const matchedTrasp = traspasos.find(
                              (t) => t.id === activeLead.propertyId
                            );
                            const resolvedLocation = matchedProp
                              ? `${matchedProp.zone}, ${matchedProp.state}`
                              : matchedTrasp
                              ? matchedTrasp.confidentialLocation
                                ? `Ubicación confidencial · ${matchedTrasp.state}`
                                : `${matchedTrasp.zone}, ${matchedTrasp.state}`
                              : '';

                            setAgendaPrefill({
                              title: activeLead.propertyTitle
                                ? `Visita · ${activeLead.propertyTitle}`
                                : `Asesoría · ${activeLead.intent}`,
                              clientName: activeLead.name,
                              clientPhone: activeLead.phone,
                              clientEmail: activeLead.email,
                              propertyId: activeLead.propertyId,
                              propertyTitle: activeLead.propertyTitle,
                              propertyFolio: activeLead.propertyFolio,
                              itemType: matchedTrasp
                                ? 'traspaso'
                                : matchedProp
                                ? 'property'
                                : 'general',
                              advisorName:
                                activeLead.assignedAdvisor ||
                                matchedProp?.advisor.name ||
                                matchedTrasp?.advisor.name ||
                                '',
                              date:
                                activeLead.preferredDate ||
                                new Date().toISOString().slice(0, 10),
                              startTime: '11:00',
                              location: resolvedLocation,
                              notes: activeLead.notes,
                              status: 'Programada',
                              reminderMinutes: 60,
                              leadId: activeLead.id,
                            });
                            setView('agenda');
                          }}
                          className="w-full py-2 px-3 bg-[#161513] text-white text-xs font-semibold hover:bg-[#892B84] transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <Calendar className="w-3.5 h-3.5" />
                          <span>Agendar en calendario</span>
                        </button>
                        <div className="grid grid-cols-3 gap-2">
                          <a
                            href={buildWhatsAppHref(
                              activeLead.phone.replace(/\D/g, '').length === 10
                                ? `52${activeLead.phone.replace(/\D/g, '')}`
                                : activeLead.phone.replace(/\D/g, ''),
                              `Hola ${activeLead.name}, te contactamos de Mujer Inmobiliaria & Asociadas sobre tu solicitud.`
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="py-2 px-2 bg-[#F0FDF4] border border-[#16A34A]/40 text-[#15803D] hover:bg-[#16A34A] hover:text-white text-xs font-semibold text-center inline-flex items-center justify-center gap-1"
                          >
                            <MessageCircle className="w-3.5 h-3.5" />
                            <span>WhatsApp</span>
                          </a>
                          <a
                            href={`mailto:${activeLead.email}?subject=Mujer%20Inmobiliaria%20-%20Seguimiento`}
                            className="py-2 px-2 bg-[#892B84] text-white text-xs font-semibold text-center hover:bg-[#6E206A]"
                          >
                            Correo
                          </a>
                          <a
                            href={`tel:${sanitizePhoneForTel(activeLead.phone)}`}
                            className="py-2 px-2 border border-[#E6E2E8] text-xs font-semibold text-center text-[#161513] hover:border-[#892B84]"
                          >
                            Llamar
                          </a>
                        </div>
                      </div>
                    </>
                  ) : (
                    <p className="text-sm text-[#57534E]">
                      Selecciona un prospecto para revisar su seguimiento.
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* VIEW 4: ADVISORS TEAM */}
          {view === 'advisors' && (
            <div className="space-y-6">
              <div className="bg-white border border-[#E6E2E8] p-5 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="font-sans text-base font-semibold text-[#161513]">
                    Directorio de Asesoras
                  </h2>
                  <p className="text-xs text-[#57534E] mt-0.5">
                    Consulta los datos completos, fotografía de perfil, plaza y propiedades asignadas de cada asesora.
                  </p>
                </div>
                {session.role === 'administradora' && (
                  <button
                    type="button"
                    onClick={() => openAdvisorForm()}
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#892B84] text-white text-xs font-semibold hover:bg-[#6E206A] cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Agregar asesora</span>
                  </button>
                )}
              </div>

              {advError && (
                <div className="p-3.5 bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#B91C1C]">
                  {advError}
                </div>
              )}

              {advFormOpen && (
                <form
                  onSubmit={handleSaveAdvisorForm}
                  className="bg-white border border-[#892B84]/40 p-5 sm:p-6 space-y-5"
                >
                  <div className="flex items-center justify-between gap-4 pb-3 border-b border-[#E6E2E8]">
                    <h3 className="font-sans text-sm font-semibold text-[#161513]">
                      {advEditingId ? 'Editar perfil de asesora' : 'Nueva asesora'}
                    </h3>
                    <button
                      type="button"
                      onClick={() => setAdvFormOpen(false)}
                      aria-label="Cerrar formulario"
                      className="text-[#57534E] hover:text-[#161513] cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    {/* Photo upload column */}
                    <div className="lg:col-span-4 flex flex-col items-center text-center space-y-3 bg-[#F9F8FA] border border-[#E6E2E8] p-4">
                      <div className="w-24 h-24 border border-[#E6E2E8] bg-white overflow-hidden flex items-center justify-center">
                        {sanitizeImageUrl(advAvatarUrl) ? (
                          <img
                            src={sanitizeImageUrl(advAvatarUrl)}
                            alt={advName || 'Asesora'}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <span className="font-editorial text-2xl font-medium text-[#892B84]">
                            {getInitials(advName || 'Asesora')}
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center justify-center gap-2">
                        <label className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#892B84] text-[#892B84] text-xs font-semibold hover:bg-[#892B84] hover:text-white transition-colors cursor-pointer">
                          <Upload className="w-3.5 h-3.5" />
                          <span>Subir foto</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleAdvisorPhotoUpload}
                            className="hidden"
                          />
                        </label>
                        {sanitizeImageUrl(advAvatarUrl) && (
                          <button
                            type="button"
                            onClick={() => setAdvAvatarUrl('')}
                            className="px-2.5 py-1.5 border border-[#E6E2E8] text-xs text-[#DC2626] bg-white cursor-pointer"
                          >
                            Quitar
                          </button>
                        )}
                      </div>

                      <input
                        type="text"
                        value={advAvatarUrl.startsWith('data:') ? '' : advAvatarUrl}
                        onChange={(e) => setAdvAvatarUrl(e.target.value)}
                        placeholder="O pega URL de foto (https://...)"
                        className="w-full px-3 py-2 text-xs bg-white border border-[#E6E2E8] focus:outline-none focus:border-[#892B84]"
                      />
                    </div>

                    {/* Advisor fields column */}
                    <div className="lg:col-span-8 space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-[11px] text-[#57534E] mb-1">
                            Nombre completo *
                          </label>
                          <input
                            type="text"
                            required
                            value={advName}
                            onChange={(e) => setAdvName(e.target.value)}
                            placeholder="Ej. Sofía Mendoza Villalobos"
                            className="w-full px-3 py-2 text-xs bg-[#F9F8FA] border border-[#E6E2E8] focus:outline-none focus:border-[#892B84]"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] text-[#57534E] mb-1">
                            Cargo / Especialidad
                          </label>
                          <input
                            type="text"
                            value={advRole}
                            onChange={(e) => setAdvRole(e.target.value)}
                            placeholder="Ej. Directora de Portafolio Residencial"
                            className="w-full px-3 py-2 text-xs bg-[#F9F8FA] border border-[#E6E2E8] focus:outline-none focus:border-[#892B84]"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] text-[#57534E] mb-1">
                            Licencia o registro
                          </label>
                          <input
                            type="text"
                            value={advLicense}
                            onChange={(e) => setAdvLicense(e.target.value)}
                            placeholder="Ej. Lic. Inmobiliaria Qro. 0418"
                            className="w-full px-3 py-2 text-xs bg-[#F9F8FA] border border-[#E6E2E8] focus:outline-none focus:border-[#892B84]"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] text-[#57534E] mb-1">
                            Plaza / Zona de atención
                          </label>
                          <input
                            type="text"
                            value={advZone}
                            onChange={(e) => setAdvZone(e.target.value)}
                            placeholder="Ej. Santiago de Querétaro, Qro."
                            className="w-full px-3 py-2 text-xs bg-[#F9F8FA] border border-[#E6E2E8] focus:outline-none focus:border-[#892B84]"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] text-[#57534E] mb-1">
                            Correo electrónico *
                          </label>
                          <input
                            type="email"
                            required
                            value={advEmail}
                            onChange={(e) => setAdvEmail(e.target.value)}
                            placeholder="asesora@mujerinmobiliariayasociadas.com"
                            className="w-full px-3 py-2 text-xs bg-[#F9F8FA] border border-[#E6E2E8] focus:outline-none focus:border-[#892B84]"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] text-[#57534E] mb-1">
                            Teléfono / WhatsApp
                          </label>
                          <input
                            type="tel"
                            value={advPhone}
                            onChange={(e) => setAdvPhone(e.target.value)}
                            placeholder="+52 442 275 9370"
                            className="w-full px-3 py-2 text-xs bg-[#F9F8FA] border border-[#E6E2E8] focus:outline-none focus:border-[#892B84]"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] text-[#57534E] mb-1">
                          Semblanza o especialidad
                        </label>
                        <textarea
                          rows={2}
                          value={advBio}
                          onChange={(e) => setAdvBio(e.target.value)}
                          placeholder="Experiencia, tipo de propiedades y zonas que atiende..."
                          className="w-full px-3 py-2 text-xs bg-[#F9F8FA] border border-[#E6E2E8] focus:outline-none focus:border-[#892B84]"
                        />
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                        <label className="inline-flex items-center gap-2 text-xs text-[#161513] cursor-pointer">
                          <input
                            type="checkbox"
                            checked={advActive}
                            onChange={(e) => setAdvActive(e.target.checked)}
                            className="accent-[#892B84]"
                          />
                          <span>Asesora activa en portal</span>
                        </label>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setAdvFormOpen(false)}
                            className="px-4 py-2 border border-[#E6E2E8] text-xs font-medium cursor-pointer"
                          >
                            Cancelar
                          </button>
                          <button
                            type="submit"
                            disabled={advSaving}
                            className="px-4 py-2 bg-[#892B84] text-white text-xs font-semibold hover:bg-[#6E206A] disabled:opacity-60 cursor-pointer"
                          >
                            {advSaving ? 'Guardando...' : 'Guardar asesora'}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </form>
              )}

              {/* Advisor Full Profile Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {advisors.map((adv) => {
                  const safePhoto = sanitizeImageUrl(adv.avatarUrl);
                  const assignedPropsCount = properties.filter(
                    (p) => p.advisorId === adv.id
                  ).length;
                  const assignedTraspCount = traspasos.filter(
                    (t) => t.advisorId === adv.id
                  ).length;

                  return (
                    <article
                      key={adv.id}
                      className="bg-white border border-[#E6E2E8] p-5 flex flex-col justify-between gap-4"
                    >
                      <div className="flex items-start gap-4">
                        <div className="w-20 h-20 shrink-0 border border-[#E6E2E8] bg-[#F9F5F9] overflow-hidden flex items-center justify-center">
                          {safePhoto ? (
                            <img
                              src={safePhoto}
                              alt={adv.name}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <span className="font-editorial text-2xl font-medium text-[#892B84]">
                              {getInitials(adv.name)}
                            </span>
                          )}
                        </div>

                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="font-sans text-sm font-semibold text-[#161513] leading-snug">
                              {adv.name}
                            </h3>
                            <span
                              className={`text-[10px] uppercase tracking-[0.12em] font-semibold px-2 py-0.5 shrink-0 ${
                                adv.active
                                  ? 'bg-[#F0FDF4] text-[#15803D]'
                                  : 'bg-[#F5F5F4] text-[#57534E]'
                              }`}
                            >
                              {adv.active ? 'Activa' : 'Inactiva'}
                            </span>
                          </div>
                          <p className="text-xs font-medium text-[#892B84]">{adv.role}</p>
                          {adv.license && (
                            <p className="font-mono text-[11px] text-[#57534E]">{adv.license}</p>
                          )}
                        </div>
                      </div>

                      {adv.bio && (
                        <p className="text-xs leading-relaxed text-[#57534E] border-t border-[#E6E2E8] pt-3">
                          {adv.bio}
                        </p>
                      )}

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-[#57534E] bg-[#F9F8FA] border border-[#E6E2E8] p-3">
                        <div className="inline-flex items-center gap-2 min-w-0">
                          <Mail className="w-3.5 h-3.5 text-[#892B84] shrink-0" />
                          <span className="truncate">{adv.email}</span>
                        </div>
                        <div className="inline-flex items-center gap-2 min-w-0">
                          <Phone className="w-3.5 h-3.5 text-[#892B84] shrink-0" />
                          <span className="font-mono truncate">{adv.phone || 'Sin teléfono'}</span>
                        </div>
                        {adv.zone && (
                          <div className="inline-flex items-center gap-2 min-w-0 sm:col-span-2">
                            <MapPin className="w-3.5 h-3.5 text-[#892B84] shrink-0" />
                            <span className="truncate">{adv.zone}</span>
                          </div>
                        )}
                      </div>

                      <div className="flex items-center justify-between gap-3 pt-1 border-t border-[#E6E2E8] text-xs">
                        <span className="font-mono text-[11px] text-[#57534E] tabular-nums">
                          {assignedPropsCount}{' '}
                          {assignedPropsCount === 1 ? 'inmueble' : 'inmuebles'} ·{' '}
                          {assignedTraspCount}{' '}
                          {assignedTraspCount === 1 ? 'traspaso' : 'traspasos'}
                        </span>

                        {session.role === 'administradora' && (
                          <div>
                            {confirmDeleteAdvId === adv.id ? (
                              <div className="flex flex-wrap items-center justify-end gap-2">
                                {assignedPropsCount + assignedTraspCount > 0 && (
                                  <select
                                    value={reassignAdvisorId}
                                    onChange={(e) => setReassignAdvisorId(e.target.value)}
                                    className="px-2 py-1 text-[11px] bg-[#F9F8FA] border border-[#E6E2E8]"
                                  >
                                    <option value="">Reasignar a...</option>
                                    {advisors
                                      .filter((other) => other.id !== adv.id)
                                      .map((other) => (
                                        <option key={other.id} value={other.id}>
                                          {other.name}
                                        </option>
                                      ))}
                                  </select>
                                )}
                                <button
                                  type="button"
                                  onClick={async () => {
                                    setAdvError('');
                                    try {
                                      await onDeleteAdvisor(adv.id, reassignAdvisorId || undefined);
                                      setConfirmDeleteAdvId(null);
                                      setReassignAdvisorId('');
                                    } catch (err) {
                                      setAdvError(
                                        err instanceof Error
                                          ? err.message
                                          : 'No se pudo eliminar la asesora.'
                                      );
                                    }
                                  }}
                                  className="px-2.5 py-1 bg-[#DC2626] text-white text-[11px] font-semibold cursor-pointer"
                                >
                                  Eliminar
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setConfirmDeleteAdvId(null);
                                    setReassignAdvisorId('');
                                  }}
                                  className="px-2.5 py-1 border border-[#E6E2E8] text-[11px] cursor-pointer"
                                >
                                  Cancelar
                                </button>
                              </div>
                            ) : (
                              <div className="inline-flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => openAdvisorForm(adv)}
                                  className="px-3 py-1.5 border border-[#E6E2E8] font-medium text-[#161513] hover:border-[#892B84] hover:text-[#892B84] cursor-pointer"
                                >
                                  Editar perfil y foto
                                </button>
                                {advisors.length > 1 && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const fallback = advisors.find((o) => o.id !== adv.id);
                                      setReassignAdvisorId(fallback?.id ?? '');
                                      setConfirmDeleteAdvId(adv.id);
                                    }}
                                    aria-label={`Eliminar a ${adv.name}`}
                                    className="p-1.5 text-[#57534E] hover:text-[#DC2626] cursor-pointer"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                )}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          )}

          {/* VIEW 4B: CONSIGNMENTS */}
          {view === 'consignments' && (
            <AdminConsignments
              consignments={consignments}
              isSuperAdmin={session.role === 'administradora'}
              onUpdate={onUpdateConsignment}
              onDelete={onDeleteConsignment}
              onPromoteToListing={(item) => {
                const defaultAdvisor = advisors[0] ?? {
                  id: 'adv-default',
                  name: session.name,
                  role: session.jobTitle || 'Asesora Inmobiliaria',
                  license: 'Certificación Vigente',
                };
                if (item.type === 'traspaso') {
                  setEditorTraspaso({
                    id: `trp-${Date.now()}`,
                    folio: `TRP-${String(Date.now()).slice(-4)}`,
                    title: item.title,
                    giro: item.categoryOrGiro || activeGiros[0],
                    state: item.state,
                    zone: item.zone || 'Por confirmar',
                    confidentialLocation: true,
                    status: 'Disponible',
                    featured: false,
                    verified: false,
                    urgent: false,
                    documentVerified: false,
                    priceMxn: item.expectedPriceMxn || 1000000,
                    monthlyRentMxn: 0,
                    monthlySalesMxn: 0,
                    monthlyNetProfitMxn: 0,
                    areaM2: 0,
                    paybackMonths: 0,
                    includesInventorySummary: '',
                    employeesCount: 0,
                    businessAgeYears: 0,
                    operatingStatus: 'En operación activa',
                    leaseRemainingYears: 0,
                    leaseRenewalGuaranteed: true,
                    securityDepositMonths: 2,
                    guaranteeRequirement: '',
                    alcoholLicense: 'No requerida / No',
                    trademarkImpi: '',
                    companyRfcClean: '',
                    sanitaryNotice: '',
                    description: item.description,
                    transferReason: '',
                    inventoryItems: [],
                    image: HERO_IMAGE,
                    gallery: [HERO_IMAGE],
                    advisorId: defaultAdvisor.id,
                    advisor: {
                      name: defaultAdvisor.name,
                      role: defaultAdvisor.role,
                      license: defaultAdvisor.license,
                    },
                    sellerLabel: defaultAdvisor.name,
                    viewsCount: 0,
                    publishedAt: new Date().toISOString().slice(0, 10),
                    updatedAt: new Date().toISOString(),
                  });
                  setTraspEditorOpen(true);
                } else {
                  setEditorProperty({
                    id: `prop-${Date.now()}`,
                    folio: `MIA-${String(Date.now()).slice(-4)}`,
                    title: item.title,
                    operation: item.categoryOrGiro.includes('Renta')
                      ? 'Renta'
                      : item.categoryOrGiro.includes('Terreno')
                      ? 'Terreno'
                      : 'Venta',
                    category: item.categoryOrGiro.includes('Terreno')
                      ? 'Terreno'
                      : item.categoryOrGiro.includes('Corporativo')
                      ? 'Corporativo'
                      : 'Residencial',
                    state: item.state,
                    zone: item.zone || 'Por confirmar',
                    priceMxn: item.expectedPriceMxn || 1000000,
                    areaLandM2: 0,
                    areaConstM2: 0,
                    bedrooms: 0,
                    bathrooms: 0,
                    parking: 0,
                    image: HERO_IMAGE,
                    gallery: [HERO_IMAGE],
                    status: 'Disponible',
                    featured: false,
                    legalStatus: 'En revisión documental',
                    advisorId: defaultAdvisor.id,
                    advisor: {
                      name: defaultAdvisor.name,
                      role: defaultAdvisor.role,
                      license: defaultAdvisor.license,
                    },
                    highlights: [],
                    description: item.description,
                    updatedAt: new Date().toISOString(),
                  });
                  setEditorOpen(true);
                }
              }}
            />
          )}

          {/* VIEW 4C: DOCUMENTS VAULT & NDA */}
          {view === 'documents' && (
            <AdminDocuments
              documents={documents}
              properties={properties}
              traspasos={traspasos}
              actorName={session.name}
              isSuperAdmin={session.role === 'administradora'}
              onSaveDocument={onSaveDocument}
              onDeleteDocument={onDeleteDocument}
            />
          )}

          {/* VIEW 4D: USERS & ACCESS (SUPER ADMIN ONLY) */}
          {view === 'users' && session.role === 'administradora' && (
            <AdminUsersManager adminToken={session.token} currentUserId={session.id} />
          )}

          {/* VIEW 4E: AUDIT LOG (SUPER ADMIN ONLY) */}
          {view === 'audit' && session.role === 'administradora' && (
            <AdminAuditLog adminToken={session.token} />
          )}

          {/* VIEW 5: CMS SITE CONTENT */}
          {view === 'cms' && (
            <AdminCmsEditor
              content={siteContent}
              onSave={onSaveSiteContent}
              onResetDefaults={onResetDefaults}
            />
          )}

          {/* VIEW 6: ADMIN PROFILE */}
          {view === 'profile' && (
            <AdminProfile
              session={session}
              onSaveProfile={onUpdateProfile}
              onChangePassword={onChangePassword}
            />
          )}
        </main>
      </div>

      {/* Full Property Editor Modal */}
      <PropertyEditorModal
        isOpen={editorOpen}
        initialProperty={editorProperty}
        advisors={advisors}
        onClose={() => setEditorOpen(false)}
        onSave={onSaveProperty}
      />

      {/* Full Independent Traspaso Editor Modal */}
      <TraspasoEditorModal
        isOpen={traspEditorOpen}
        initialTraspaso={editorTraspaso}
        advisors={advisors}
        giros={activeGiros}
        onClose={() => setTraspEditorOpen(false)}
        onSave={onSaveTraspaso}
      />
    </div>
  );
};
