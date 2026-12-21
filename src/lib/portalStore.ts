import {
  DEFAULT_ADVISORS,
  DEFAULT_APPOINTMENTS,
  DEFAULT_LEADS,
  DEFAULT_PROPERTIES,
  DEFAULT_SITE_CONTENT,
  DEFAULT_TRASPASOS,
} from '../data/properties';
import {
  AdminRole,
  AdminSession,
  Advisor,
  AppointmentStatus,
  AuditLogRecord,
  ClientSession,
  ConsignmentRecord,
  LeadRecord,
  ListingDocument,
  PortalUserRecord,
  PropertyListing,
  SiteContent,
  TraspasoListing,
  VisitAppointment,
} from '../types/portal';
import { isSupabaseConfigured, supabase } from './supabase';

const KEYS = {
  properties: 'mia_portal_properties_v1',
  traspasos: 'mia_portal_traspasos_v1',
  advisors: 'mia_portal_advisors_v1',
  leads: 'mia_portal_leads_v1',
  siteContent: 'mia_portal_site_content_v1',
  appointments: 'mia_portal_appointments_v1',
};

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function readLocal<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeLocal<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

function mapSupabaseProperty(row: Record<string, unknown>): PropertyListing {
  return {
    id: String(row.id),
    folio: String(row.folio),
    title: String(row.title),
    operation: row.operation as PropertyListing['operation'],
    category: row.category as PropertyListing['category'],
    state: row.state as PropertyListing['state'],
    zone: String(row.zone),
    priceMxn: Number(row.price_mxn ?? 0),
    priceSuffix: row.price_suffix ? String(row.price_suffix) : undefined,
    areaLandM2: Number(row.area_land_m2 ?? 0),
    areaConstM2: Number(row.area_const_m2 ?? 0),
    bedrooms: Number(row.bedrooms ?? 0),
    bathrooms: Number(row.bathrooms ?? 0),
    parking: Number(row.parking ?? 0),
    image: String(row.image ?? ''),
    gallery: Array.isArray(row.gallery) ? (row.gallery as string[]) : [],
    status: (row.status as PropertyListing['status']) ?? 'Disponible',
    featured: Boolean(row.featured),
    legalStatus: String(row.legal_status ?? ''),
    advisorId: String(row.advisor_id ?? ''),
    advisor: {
      name: String(row.advisor_name ?? ''),
      role: String(row.advisor_role ?? ''),
      license: String(row.advisor_license ?? ''),
    },
    highlights: Array.isArray(row.highlights) ? (row.highlights as string[]) : [],
    description: String(row.description ?? ''),
    updatedAt: String(row.updated_at ?? new Date().toISOString()),
  };
}

function mapSupabaseLead(r: Record<string, unknown>): LeadRecord {
  return {
    id: String(r.id),
    name: String(r.name),
    email: String(r.email),
    phone: String(r.phone),
    intent: String(r.intent),
    source: r.source as LeadRecord['source'],
    propertyId: r.property_id ? String(r.property_id) : undefined,
    propertyTitle: r.property_title ? String(r.property_title) : undefined,
    propertyFolio: r.property_folio ? String(r.property_folio) : undefined,
    preferredDate: r.preferred_date ? String(r.preferred_date) : undefined,
    notes: String(r.notes ?? ''),
    internalNotes: String(r.internal_notes ?? ''),
    advisorId: r.advisor_id ? String(r.advisor_id) : undefined,
    assignedAdvisor: String(r.assigned_advisor ?? ''),
    status: r.status as LeadRecord['status'],
    createdAt: String(r.created_at),
  };
}

function toSupabaseProperty(item: PropertyListing) {
  return {
    id: item.id,
    folio: item.folio,
    title: item.title,
    operation: item.operation,
    category: item.category,
    state: item.state,
    zone: item.zone,
    price_mxn: item.priceMxn,
    price_suffix: item.priceSuffix ?? '',
    area_land_m2: item.areaLandM2,
    area_const_m2: item.areaConstM2,
    bedrooms: item.bedrooms,
    bathrooms: item.bathrooms,
    parking: item.parking,
    image: item.image,
    gallery: item.gallery,
    status: item.status,
    featured: item.featured,
    legal_status: item.legalStatus,
    advisor_id: item.advisorId,
    advisor_name: item.advisor.name,
    advisor_role: item.advisor.role,
    advisor_license: item.advisor.license,
    highlights: item.highlights,
    description: item.description,
    updated_at: new Date().toISOString(),
  };
}

function mapSupabaseAppointment(r: Record<string, unknown>): VisitAppointment {
  const rawType = String(r.item_type ?? 'property');
  const itemType: VisitAppointment['itemType'] =
    rawType === 'traspaso' || rawType === 'general' ? rawType : 'property';

  return {
    id: String(r.id),
    title: String(r.title ?? ''),
    clientName: String(r.client_name ?? ''),
    clientPhone: String(r.client_phone ?? ''),
    clientEmail: String(r.client_email ?? ''),
    propertyId: r.property_id ? String(r.property_id) : undefined,
    propertyTitle: r.property_title ? String(r.property_title) : undefined,
    propertyFolio: r.property_folio ? String(r.property_folio) : undefined,
    itemType,
    advisorId: r.advisor_id ? String(r.advisor_id) : undefined,
    advisorName: String(r.advisor_name ?? ''),
    date: String(r.visit_date ?? ''),
    startTime: String(r.start_time ?? '10:00'),
    durationMinutes: Number(r.duration_minutes ?? 60),
    location: String(r.location ?? ''),
    notes: String(r.notes ?? ''),
    status: (r.status as AppointmentStatus) ?? 'Programada',
    reminderMinutes: Number(r.reminder_minutes ?? 60),
    leadId: r.lead_id ? String(r.lead_id) : undefined,
    createdAt: String(r.created_at ?? new Date().toISOString()),
  };
}

function toSupabaseAppointment(item: VisitAppointment) {
  return {
    id: item.id,
    title: item.title,
    client_name: item.clientName,
    client_phone: item.clientPhone,
    client_email: item.clientEmail,
    property_id: item.propertyId ?? '',
    property_title: item.propertyTitle ?? '',
    property_folio: item.propertyFolio ?? '',
    item_type: item.itemType ?? (item.propertyId ? 'property' : 'general'),
    advisor_id: item.advisorId ?? '',
    advisor_name: item.advisorName,
    visit_date: item.date,
    start_time: item.startTime,
    duration_minutes: item.durationMinutes,
    location: item.location,
    notes: item.notes,
    status: item.status,
    reminder_minutes: item.reminderMinutes,
    lead_id: item.leadId ?? '',
  };
}

function mapSupabaseAdvisor(r: Record<string, unknown>): Advisor {
  return {
    id: String(r.id ?? ''),
    name: String(r.name ?? ''),
    role: String(r.role ?? ''),
    license: String(r.license ?? ''),
    email: String(r.email ?? ''),
    phone: String(r.phone ?? ''),
    zone: r.zone ? String(r.zone) : '',
    bio: r.bio ? String(r.bio) : '',
    avatarUrl: r.avatar_url ? String(r.avatar_url) : '',
    active: r.active !== false,
  };
}

function toSupabaseAdvisor(item: Advisor) {
  return {
    id: item.id,
    name: item.name,
    role: item.role,
    license: item.license,
    email: item.email,
    phone: item.phone,
    zone: item.zone ?? '',
    bio: item.bio ?? '',
    avatar_url: item.avatarUrl ?? '',
    active: item.active,
  };
}

function mapSupabaseTraspaso(row: Record<string, unknown>): TraspasoListing {
  return {
    id: String(row.id),
    folio: String(row.folio),
    title: String(row.title),
    giro: String(row.giro ?? ''),
    state: String(row.state ?? ''),
    zone: String(row.zone ?? ''),
    confidentialLocation: Boolean(row.confidential_location),
    status: (row.status as TraspasoListing['status']) ?? 'Disponible',
    featured: Boolean(row.featured),
    verified: row.verified !== false,
    urgent: Boolean(row.urgent),
    documentVerified: row.document_verified !== false,
    priceMxn: Number(row.price_mxn ?? 0),
    monthlyRentMxn: Number(row.monthly_rent_mxn ?? 0),
    monthlySalesMxn: Number(row.monthly_sales_mxn ?? 0),
    monthlyNetProfitMxn: Number(row.monthly_net_profit_mxn ?? 0),
    areaM2: Number(row.area_m2 ?? 0),
    paybackMonths: Number(row.payback_months ?? 0),
    includesInventorySummary: String(row.includes_inventory_summary ?? ''),
    employeesCount: Number(row.employees_count ?? 0),
    businessAgeYears: Number(row.business_age_years ?? 0),
    operatingStatus:
      (row.operating_status as TraspasoListing['operatingStatus']) ?? 'En operación activa',
    leaseRemainingYears: Number(row.lease_remaining_years ?? 0),
    leaseRenewalGuaranteed: row.lease_renewal_guaranteed !== false,
    securityDepositMonths: Number(row.security_deposit_months ?? 2),
    guaranteeRequirement: String(row.guarantee_requirement ?? ''),
    alcoholLicense: String(row.alcohol_license ?? 'No requerida / No'),
    trademarkImpi: String(row.trademark_impi ?? ''),
    companyRfcClean: String(row.company_rfc_clean ?? ''),
    sanitaryNotice: String(row.sanitary_notice ?? ''),
    description: String(row.description ?? ''),
    transferReason: String(row.transfer_reason ?? ''),
    inventoryItems: Array.isArray(row.inventory_items) ? (row.inventory_items as string[]) : [],
    image: String(row.image ?? ''),
    gallery: Array.isArray(row.gallery) ? (row.gallery as string[]) : [],
    advisorId: String(row.advisor_id ?? ''),
    advisor: {
      name: String(row.advisor_name ?? ''),
      role: String(row.advisor_role ?? ''),
      license: String(row.advisor_license ?? ''),
    },
    sellerLabel: String(row.seller_label ?? ''),
    viewsCount: Number(row.views_count ?? 0),
    publishedAt: String(row.published_at ?? new Date().toISOString().slice(0, 10)),
    updatedAt: String(row.updated_at ?? new Date().toISOString()),
  };
}

function toSupabaseTraspaso(item: TraspasoListing) {
  return {
    id: item.id,
    folio: item.folio,
    title: item.title,
    giro: item.giro,
    state: item.state,
    zone: item.zone,
    confidential_location: item.confidentialLocation,
    status: item.status,
    featured: item.featured,
    verified: item.verified,
    urgent: item.urgent,
    document_verified: item.documentVerified,
    price_mxn: item.priceMxn,
    monthly_rent_mxn: item.monthlyRentMxn,
    monthly_sales_mxn: item.monthlySalesMxn,
    monthly_net_profit_mxn: item.monthlyNetProfitMxn,
    area_m2: item.areaM2,
    payback_months: item.paybackMonths,
    includes_inventory_summary: item.includesInventorySummary,
    employees_count: item.employeesCount,
    business_age_years: item.businessAgeYears,
    operating_status: item.operatingStatus,
    lease_remaining_years: item.leaseRemainingYears,
    lease_renewal_guaranteed: item.leaseRenewalGuaranteed,
    security_deposit_months: item.securityDepositMonths,
    guarantee_requirement: item.guaranteeRequirement,
    alcohol_license: item.alcoholLicense,
    trademark_impi: item.trademarkImpi,
    company_rfc_clean: item.companyRfcClean,
    sanitary_notice: item.sanitaryNotice,
    description: item.description,
    transfer_reason: item.transferReason,
    inventory_items: item.inventoryItems,
    image: item.image,
    gallery: item.gallery,
    advisor_id: item.advisorId,
    advisor_name: item.advisor.name,
    advisor_role: item.advisor.role,
    advisor_license: item.advisor.license,
    seller_label: item.sellerLabel,
    views_count: item.viewsCount,
    published_at: item.publishedAt,
    updated_at: new Date().toISOString(),
  };
}

export async function loginAdminAccount(
  username: string,
  password: string
): Promise<{ ok: true; session: AdminSession } | { ok: false; error: string }> {
  if (!isSupabaseConfigured || !supabase) {
    return {
      ok: false,
      error: 'Configura las variables de Supabase para iniciar sesión.',
    };
  }

  const { data, error } = await supabase.rpc('login_portal_user', {
    p_username: username.trim(),
    p_password: password,
    p_expected_scope: 'admin',
  });

  if (error) {
    return {
      ok: false,
      error:
        'No se pudo validar el acceso en Supabase. Verifica que ejecutaste el script SQL en tu proyecto.',
    };
  }

  const res = data as {
    ok?: boolean;
    error?: string;
    token?: string;
    user?: {
      id: string;
      username: string;
      fullName: string;
      email: string;
      whatsapp?: string;
      jobTitle?: string;
      bio?: string;
      avatarUrl?: string;
      role: AdminRole;
    };
  } | null;

  if (!res?.ok || !res.user || !res.token) {
    return {
      ok: false,
      error: res?.error ?? 'Usuario o contraseña incorrectos.',
    };
  }

  return {
    ok: true,
    session: {
      id: res.user.id,
      username: res.user.username,
      email: res.user.email,
      name: res.user.fullName,
      whatsapp: res.user.whatsapp ?? '',
      jobTitle: res.user.jobTitle ?? '',
      bio: res.user.bio ?? '',
      avatarUrl: res.user.avatarUrl ?? '',
      role: res.user.role,
      token: res.token,
    },
  };
}

export async function updateAdminProfile(
  session: AdminSession,
  payload: {
    fullName: string;
    email: string;
    whatsapp: string;
    jobTitle: string;
    bio: string;
    avatarUrl: string;
  }
): Promise<AdminSession> {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Supabase no está configurado para actualizar el perfil.');
  }
  if (!session.token) {
    throw new Error('Tu sesión administrativa expiró. Vuelve a iniciar sesión.');
  }

  const { data, error } = await supabase.rpc('admin_update_own_profile', {
    p_token: session.token,
    p_full_name: payload.fullName.trim(),
    p_email: payload.email.trim(),
    p_whatsapp: payload.whatsapp.trim(),
    p_job_title: payload.jobTitle.trim(),
    p_bio: payload.bio.trim(),
    p_avatar_url: payload.avatarUrl.trim(),
  });

  if (error) {
    throw formatSupabaseError(error, 'actualizar tu perfil');
  }

  const res = data as {
    ok?: boolean;
    error?: string;
    user?: {
      id: string;
      username: string;
      fullName: string;
      email: string;
      whatsapp?: string;
      jobTitle?: string;
      bio?: string;
      avatarUrl?: string;
      role: AdminRole;
    };
  } | null;

  if (!res?.ok || !res.user) {
    throw new Error(res?.error ?? 'No se pudo actualizar el perfil en Supabase.');
  }

  return {
    ...session,
    name: res.user.fullName,
    email: res.user.email,
    whatsapp: res.user.whatsapp ?? '',
    jobTitle: res.user.jobTitle ?? '',
    bio: res.user.bio ?? '',
    avatarUrl: res.user.avatarUrl ?? '',
  };
}

export async function changeAdminPassword(
  session: AdminSession,
  currentPassword: string,
  newPassword: string
): Promise<void> {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Supabase no está configurado para cambiar la contraseña.');
  }
  if (!session.token) {
    throw new Error('Tu sesión administrativa expiró. Vuelve a iniciar sesión.');
  }

  const { data, error } = await supabase.rpc('admin_change_own_password', {
    p_token: session.token,
    p_current_password: currentPassword,
    p_new_password: newPassword,
  });

  if (error) {
    throw formatSupabaseError(error, 'actualizar tu contraseña');
  }

  const res = data as { ok?: boolean; error?: string } | null;
  if (!res?.ok) {
    throw new Error(res?.error ?? 'No se pudo actualizar la contraseña.');
  }
}

export async function registerClientAccount(payload: {
  fullName: string;
  email: string;
  username: string;
  password: string;
  whatsapp: string;
}): Promise<{ ok: true; session: ClientSession } | { ok: false; error: string }> {
  if (!isSupabaseConfigured || !supabase) {
    return {
      ok: false,
      error: 'Configura Supabase para registrar clientes.',
    };
  }

  const { data, error } = await supabase.rpc('register_client_user', {
    p_full_name: payload.fullName.trim(),
    p_email: payload.email.trim(),
    p_username: payload.username.trim(),
    p_password: payload.password,
    p_whatsapp: payload.whatsapp.trim(),
  });

  if (error) {
    return {
      ok: false,
      error:
        'No se pudo completar el registro en Supabase. Verifica que ejecutaste el script SQL en tu proyecto.',
    };
  }

  const res = data as {
    ok?: boolean;
    error?: string;
    token?: string;
    user?: {
      id: string;
      username: string;
      fullName: string;
      email: string;
      whatsapp: string;
    };
  } | null;

  if (!res?.ok || !res.user || !res.token) {
    return {
      ok: false,
      error: res?.error ?? 'No fue posible crear tu cuenta.',
    };
  }

  return {
    ok: true,
    session: {
      id: res.user.id,
      username: res.user.username,
      fullName: res.user.fullName,
      email: res.user.email,
      whatsapp: res.user.whatsapp,
      token: res.token,
    },
  };
}

export async function loginClientAccount(
  username: string,
  password: string
): Promise<{ ok: true; session: ClientSession } | { ok: false; error: string }> {
  if (!isSupabaseConfigured || !supabase) {
    return {
      ok: false,
      error: 'Configura Supabase para iniciar sesión.',
    };
  }

  const { data, error } = await supabase.rpc('login_portal_user', {
    p_username: username.trim(),
    p_password: password,
    p_expected_scope: 'client',
  });

  if (error) {
    return {
      ok: false,
      error:
        'No se pudo validar tu acceso en Supabase. Verifica que ejecutaste el script SQL en tu proyecto.',
    };
  }

  const res = data as {
    ok?: boolean;
    error?: string;
    token?: string;
    user?: {
      id: string;
      username: string;
      fullName: string;
      email: string;
      whatsapp: string;
    };
  } | null;

  if (!res?.ok || !res.user || !res.token) {
    return {
      ok: false,
      error: res?.error ?? 'Usuario o contraseña incorrectos.',
    };
  }

  return {
    ok: true,
    session: {
      id: res.user.id,
      username: res.user.username,
      fullName: res.user.fullName,
      email: res.user.email,
      whatsapp: res.user.whatsapp,
      token: res.token,
    },
  };
}

export async function logoutPortalToken(token?: string): Promise<void> {
  if (!token || !isSupabaseConfigured || !supabase) return;
  try {
    await supabase.rpc('logout_portal_user', { p_token: token });
  } catch {
    // Ignore logout network error gracefully
  }
}

function mergeSiteContent(partial: Partial<SiteContent> | null | undefined): SiteContent {
  if (!partial) return DEFAULT_SITE_CONTENT;
  const heroImage = partial.heroImage || DEFAULT_SITE_CONTENT.heroImage;
  const rawGallery = Array.isArray(partial.heroGallery) ? partial.heroGallery.filter(Boolean) : [];
  const heroGallery =
    rawGallery.length > 0
      ? rawGallery.includes(heroImage)
        ? rawGallery
        : [heroImage, ...rawGallery]
      : [heroImage];

  return {
    ...DEFAULT_SITE_CONTENT,
    ...partial,
    heroImage,
    heroGallery,
    sectionsEnabled: {
      ...DEFAULT_SITE_CONTENT.sectionsEnabled,
      ...(partial.sectionsEnabled ?? {}),
    },
  };
}

function formatSupabaseError(error: { message?: string; code?: string } | null, action: string): Error {
  const msg = error?.message ?? 'Error desconocido en Supabase';
  if (error?.code === '42501' || /permission denied/i.test(msg)) {
    return new Error(
      `Permisos pendientes en Supabase al ${action}. Ejecuta el SQL actualizado en el SQL Editor de tu proyecto.`
    );
  }
  return new Error(`No se pudo ${action} en Supabase: ${msg}`);
}

function mapSupabaseConsignment(r: Record<string, unknown>): ConsignmentRecord {
  return {
    id: String(r.id),
    type: r.type === 'traspaso' ? 'traspaso' : 'inmueble',
    ownerName: String(r.owner_name ?? ''),
    email: String(r.email ?? ''),
    phone: String(r.phone ?? ''),
    state: String(r.state ?? ''),
    zone: String(r.zone ?? ''),
    title: String(r.title ?? ''),
    categoryOrGiro: String(r.category_or_giro ?? ''),
    expectedPriceMxn: Number(r.expected_price_mxn ?? 0),
    description: String(r.description ?? ''),
    status: (r.status as ConsignmentRecord['status']) ?? 'Nueva',
    internalNotes: String(r.internal_notes ?? ''),
    createdAt: String(r.created_at ?? new Date().toISOString()),
  };
}

function mapSupabaseDocument(r: Record<string, unknown>): ListingDocument {
  return {
    id: String(r.id),
    itemType: r.item_type === 'traspaso' ? 'traspaso' : 'property',
    itemId: String(r.item_id ?? ''),
    itemFolio: String(r.item_folio ?? ''),
    docType: String(r.doc_type ?? 'Otro'),
    fileName: String(r.file_name ?? ''),
    fileUrl: String(r.file_url ?? ''),
    isConfidentialNda: r.is_confidential_nda !== false,
    verified: Boolean(r.verified),
    uploadedBy: String(r.uploaded_by ?? ''),
    createdAt: String(r.created_at ?? new Date().toISOString()),
  };
}

function mapSupabaseAuditLog(r: Record<string, unknown>): AuditLogRecord {
  return {
    id: String(r.id),
    actorName: String(r.actor_name ?? ''),
    actorRole: String(r.actor_role ?? ''),
    action: String(r.action ?? ''),
    entityType: String(r.entity_type ?? ''),
    entityLabel: String(r.entity_label ?? ''),
    createdAt: String(r.created_at ?? new Date().toISOString()),
  };
}

function isAuthError(error: { message?: string; code?: string } | null): boolean {
  if (!error) return false;
  return /sesi[oó]n no autorizada|no autorizada|expired|jwt/i.test(error.message ?? '');
}

function requireTokenWhenSupabase(adminToken?: string): void {
  if (isSupabaseConfigured && supabase && !adminToken) {
    throw new Error('Tu sesión administrativa expiró. Vuelve a iniciar sesión para guardar cambios.');
  }
}

function maskPublicTraspaso(t: TraspasoListing): TraspasoListing {
  if (!t.confidentialLocation) return t;
  return { ...t, zone: 'Ubicación confidencial' };
}

export async function loadPortalData(adminToken?: string): Promise<{
  properties: PropertyListing[];
  traspasos: TraspasoListing[];
  advisors: Advisor[];
  leads: LeadRecord[];
  siteContent: SiteContent;
  appointments: VisitAppointment[];
  consignments: ConsignmentRecord[];
  documents: ListingDocument[];
  authExpired: boolean;
}> {
  const localProps = readLocal(KEYS.properties, DEFAULT_PROPERTIES);
  const localTraspasos = readLocal(KEYS.traspasos, DEFAULT_TRASPASOS);
  const localAdvisors = readLocal(KEYS.advisors, DEFAULT_ADVISORS);
  const localContent = mergeSiteContent(
    readLocal<Partial<SiteContent>>(KEYS.siteContent, DEFAULT_SITE_CONTENT)
  );

  if (!isSupabaseConfigured || !supabase) {
    return {
      properties: localProps,
      traspasos: adminToken ? localTraspasos : localTraspasos.map(maskPublicTraspaso),
      advisors: localAdvisors,
      leads: adminToken ? readLocal(KEYS.leads, DEFAULT_LEADS) : [],
      siteContent: localContent,
      appointments: adminToken ? readLocal(KEYS.appointments, DEFAULT_APPOINTMENTS) : [],
      consignments: [],
      documents: [],
      authExpired: false,
    };
  }

  try {
    const propsPromise = adminToken
      ? supabase.rpc('admin_list_properties', { p_token: adminToken })
      : supabase.from('properties').select('*').order('featured', { ascending: false });

    const traspasosPromise = adminToken
      ? supabase.rpc('admin_list_traspasos', { p_token: adminToken })
      : supabase.rpc('list_public_traspasos');

    const advPromise = adminToken
      ? supabase.rpc('admin_list_advisors', { p_token: adminToken })
      : supabase.from('advisors').select('*').order('name');

    const leadsPromise = adminToken
      ? supabase.rpc('admin_list_leads', { p_token: adminToken })
      : Promise.resolve({ data: null, error: null });

    const aptPromise = adminToken
      ? supabase.rpc('admin_list_appointments', { p_token: adminToken })
      : Promise.resolve({ data: null, error: null });

    const consPromise = adminToken
      ? supabase.rpc('admin_list_consignments', { p_token: adminToken })
      : Promise.resolve({ data: null, error: null });

    const docsPromise = adminToken
      ? supabase.rpc('admin_list_documents', { p_token: adminToken })
      : Promise.resolve({ data: null, error: null });

    const cmsPromise = supabase
      .from('site_content')
      .select('content')
      .eq('id', 'main')
      .maybeSingle();

    const [propsRes, traspasosRes, advRes, leadsRes, cmsRes, aptRes, consRes, docsRes] =
      await Promise.all([
        propsPromise,
        traspasosPromise,
        advPromise,
        leadsPromise,
        cmsPromise,
        aptPromise,
        consPromise,
        docsPromise,
      ]);

    const authExpired =
      Boolean(adminToken) &&
      (isAuthError(propsRes.error) ||
        isAuthError(traspasosRes.error) ||
        isAuthError(leadsRes.error) ||
        isAuthError(aptRes.error));

    const nextProperties =
      !propsRes.error && Array.isArray(propsRes.data)
        ? propsRes.data.map((row) => mapSupabaseProperty(row as Record<string, unknown>))
        : localProps;
    if (!propsRes.error && Array.isArray(propsRes.data)) {
      writeLocal(KEYS.properties, nextProperties);
    }

    let rawTraspasosData = !traspasosRes.error && Array.isArray(traspasosRes.data) ? traspasosRes.data : null;
    // Fallback if list_public_traspasos() has not been run in SQL Editor yet
    if (!adminToken && traspasosRes.error) {
      const legacyTrasp = await supabase
        .from('traspasos')
        .select('*')
        .order('featured', { ascending: false });
      if (!legacyTrasp.error && Array.isArray(legacyTrasp.data)) {
        rawTraspasosData = legacyTrasp.data;
      }
    }

    const nextTraspasos = rawTraspasosData
      ? rawTraspasosData.map((row) => {
          const mapped = mapSupabaseTraspaso(row as Record<string, unknown>);
          return adminToken ? mapped : maskPublicTraspaso(mapped);
        })
      : adminToken
      ? localTraspasos
      : localTraspasos.map(maskPublicTraspaso);
    if (rawTraspasosData) {
      writeLocal(KEYS.traspasos, nextTraspasos);
    }

    const nextAdvisors =
      !advRes.error && Array.isArray(advRes.data)
        ? advRes.data.map((row) => mapSupabaseAdvisor(row as Record<string, unknown>))
        : localAdvisors;
    if (!advRes.error && Array.isArray(advRes.data)) {
      writeLocal(KEYS.advisors, nextAdvisors);
    }

    const nextLeads =
      adminToken && !authExpired && !leadsRes.error && Array.isArray(leadsRes.data)
        ? leadsRes.data.map((row) => mapSupabaseLead(row as Record<string, unknown>))
        : [];
    if (adminToken && !authExpired && !leadsRes.error && Array.isArray(leadsRes.data)) {
      writeLocal(KEYS.leads, nextLeads);
    }

    const nextContent =
      !cmsRes.error && cmsRes.data && cmsRes.data.content
        ? mergeSiteContent(cmsRes.data.content as Partial<SiteContent>)
        : localContent;
    if (!cmsRes.error && cmsRes.data && cmsRes.data.content) {
      writeLocal(KEYS.siteContent, nextContent);
    }

    const nextAppointments =
      adminToken && !authExpired && !aptRes.error && Array.isArray(aptRes.data)
        ? aptRes.data.map((row) => mapSupabaseAppointment(row as Record<string, unknown>))
        : [];
    if (adminToken && !authExpired && !aptRes.error && Array.isArray(aptRes.data)) {
      writeLocal(KEYS.appointments, nextAppointments);
    }

    const nextConsignments =
      adminToken && !authExpired && !consRes.error && Array.isArray(consRes.data)
        ? consRes.data.map((row) => mapSupabaseConsignment(row as Record<string, unknown>))
        : [];

    const nextDocuments =
      adminToken && !authExpired && !docsRes.error && Array.isArray(docsRes.data)
        ? docsRes.data.map((row) => mapSupabaseDocument(row as Record<string, unknown>))
        : [];

    return {
      properties: nextProperties,
      traspasos: nextTraspasos,
      advisors: nextAdvisors,
      leads: nextLeads,
      siteContent: nextContent,
      appointments: nextAppointments,
      consignments: nextConsignments,
      documents: nextDocuments,
      authExpired,
    };
  } catch {
    return {
      properties: localProps,
      traspasos: adminToken ? localTraspasos : localTraspasos.map(maskPublicTraspaso),
      advisors: localAdvisors,
      leads: [],
      siteContent: localContent,
      appointments: [],
      consignments: [],
      documents: [],
      authExpired: false,
    };
  }
}

export async function upsertProperty(
  item: PropertyListing,
  currentList: PropertyListing[],
  adminToken?: string
): Promise<PropertyListing[]> {
  requireTokenWhenSupabase(adminToken);
  if (isSupabaseConfigured && supabase && adminToken) {
    const { error } = await supabase.rpc('admin_upsert_property', {
      p_token: adminToken,
      p_item: toSupabaseProperty(item),
    });
    if (error) {
      throw formatSupabaseError(error, 'guardar el inmueble');
    }
  }

  const exists = currentList.some((p) => p.id === item.id);
  const next = exists
    ? currentList.map((p) => (p.id === item.id ? item : p))
    : [item, ...currentList];
  writeLocal(KEYS.properties, next);
  return next;
}

export async function removeProperty(
  id: string,
  currentList: PropertyListing[],
  adminToken?: string
): Promise<PropertyListing[]> {
  requireTokenWhenSupabase(adminToken);
  if (isSupabaseConfigured && supabase && adminToken) {
    const { error } = await supabase.rpc('admin_delete_property', {
      p_token: adminToken,
      p_id: id,
    });
    if (error) {
      throw formatSupabaseError(error, 'eliminar el inmueble');
    }
  }

  const next = currentList.filter((p) => p.id !== id);
  writeLocal(KEYS.properties, next);
  return next;
}

export async function upsertTraspaso(
  item: TraspasoListing,
  currentList: TraspasoListing[],
  adminToken?: string
): Promise<TraspasoListing[]> {
  requireTokenWhenSupabase(adminToken);
  if (isSupabaseConfigured && supabase && adminToken) {
    const { error } = await supabase.rpc('admin_upsert_traspaso', {
      p_token: adminToken,
      p_item: toSupabaseTraspaso(item),
    });
    if (error) {
      throw formatSupabaseError(error, 'guardar el traspaso');
    }
  }

  const exists = currentList.some((t) => t.id === item.id);
  const next = exists
    ? currentList.map((t) => (t.id === item.id ? item : t))
    : [item, ...currentList];
  writeLocal(KEYS.traspasos, next);
  return next;
}

export async function removeTraspaso(
  id: string,
  currentList: TraspasoListing[],
  adminToken?: string
): Promise<TraspasoListing[]> {
  requireTokenWhenSupabase(adminToken);
  if (isSupabaseConfigured && supabase && adminToken) {
    const { error } = await supabase.rpc('admin_delete_traspaso', {
      p_token: adminToken,
      p_id: id,
    });
    if (error) {
      throw formatSupabaseError(error, 'eliminar el traspaso');
    }
  }

  const next = currentList.filter((t) => t.id !== id);
  writeLocal(KEYS.traspasos, next);
  return next;
}

export async function incrementTraspasoViews(id: string): Promise<void> {
  if (!isSupabaseConfigured || !supabase) return;
  try {
    await supabase.rpc('increment_traspaso_views', { p_id: id });
  } catch {
    // Non-blocking
  }
}

export async function upsertAdvisor(
  advisor: Advisor,
  currentList: Advisor[],
  adminToken?: string
): Promise<Advisor[]> {
  requireTokenWhenSupabase(adminToken);
  if (isSupabaseConfigured && supabase && adminToken) {
    const { error } = await supabase.rpc('admin_upsert_advisor', {
      p_token: adminToken,
      p_item: toSupabaseAdvisor(advisor),
    });
    if (error) {
      throw formatSupabaseError(error, 'guardar la asesora');
    }
  }

  const exists = currentList.some((a) => a.id === advisor.id);
  const next = exists
    ? currentList.map((a) => (a.id === advisor.id ? advisor : a))
    : [...currentList, advisor];
  writeLocal(KEYS.advisors, next);
  return next;
}

export async function removeAdvisor(
  id: string,
  currentList: Advisor[],
  adminToken?: string,
  reassignToId?: string
): Promise<Advisor[]> {
  requireTokenWhenSupabase(adminToken);
  if (isSupabaseConfigured && supabase && adminToken) {
    const { error } = await supabase.rpc('admin_delete_advisor', {
      p_token: adminToken,
      p_id: id,
      p_reassign_to_id: reassignToId ?? null,
    });
    if (error) {
      throw formatSupabaseError(error, 'eliminar la asesora');
    }
  }

  const next = currentList.filter((a) => a.id !== id);
  writeLocal(KEYS.advisors, next);
  return next;
}

export async function createLead(
  lead: Omit<LeadRecord, 'id' | 'createdAt' | 'status' | 'internalNotes'>,
  currentList: LeadRecord[]
): Promise<LeadRecord[]> {
  let realId = `lead-${Date.now()}`;
  let realCreatedAt = new Date().toISOString();

  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.rpc('submit_public_lead', {
      p_item: {
        name: lead.name,
        email: lead.email,
        phone: lead.phone,
        intent: lead.intent,
        source: lead.source,
        property_id: lead.propertyId ?? null,
        property_title: lead.propertyTitle ?? null,
        property_folio: lead.propertyFolio ?? null,
        preferred_date: lead.preferredDate ?? null,
        notes: lead.notes,
        advisor_id: lead.advisorId ?? null,
        assigned_advisor: lead.assignedAdvisor,
      },
    });

    if (error) {
      throw formatSupabaseError(error, 'enviar tu solicitud');
    }

    const res = data as { ok?: boolean; error?: string; id?: string; created_at?: string } | null;
    if (!res?.ok || !res.id) {
      throw new Error(res?.error ?? 'No se pudo registrar tu solicitud en el sistema.');
    }

    realId = String(res.id);
    if (res.created_at) {
      realCreatedAt = String(res.created_at);
    }
  }

  const newLead: LeadRecord = {
    ...lead,
    id: realId,
    status: 'Nuevo',
    internalNotes: '',
    createdAt: realCreatedAt,
  };
  const next = [newLead, ...currentList];
  writeLocal(KEYS.leads, next);
  return next;
}

export async function updateLead(
  lead: LeadRecord,
  currentList: LeadRecord[],
  adminToken?: string
): Promise<LeadRecord[]> {
  requireTokenWhenSupabase(adminToken);
  if (isSupabaseConfigured && supabase && adminToken && UUID_RE.test(lead.id)) {
    const { error } = await supabase.rpc('admin_update_lead', {
      p_token: adminToken,
      p_id: lead.id,
      p_status: lead.status,
      p_internal_notes: lead.internalNotes,
      p_assigned_advisor: lead.assignedAdvisor,
      p_advisor_id: lead.advisorId ?? null,
    });
    if (error) {
      throw formatSupabaseError(error, 'actualizar el prospecto');
    }
  }

  const next = currentList.map((item) => (item.id === lead.id ? lead : item));
  writeLocal(KEYS.leads, next);
  return next;
}

export async function removeLead(
  id: string,
  currentList: LeadRecord[],
  adminToken?: string
): Promise<LeadRecord[]> {
  requireTokenWhenSupabase(adminToken);
  if (isSupabaseConfigured && supabase && adminToken && UUID_RE.test(id)) {
    const { error } = await supabase.rpc('admin_delete_lead', {
      p_token: adminToken,
      p_id: id,
    });
    if (error) {
      throw formatSupabaseError(error, 'eliminar el prospecto');
    }
  }

  const next = currentList.filter((item) => item.id !== id);
  writeLocal(KEYS.leads, next);
  return next;
}

export async function saveSiteContent(
  content: SiteContent,
  adminToken?: string
): Promise<void> {
  requireTokenWhenSupabase(adminToken);
  if (isSupabaseConfigured && supabase && adminToken) {
    const { error } = await supabase.rpc('admin_save_site_content', {
      p_token: adminToken,
      p_content: content,
    });
    if (error) {
      throw formatSupabaseError(error, 'guardar los contenidos del portal');
    }
  }
  writeLocal(KEYS.siteContent, content);
}

export async function upsertAppointment(
  item: VisitAppointment,
  currentList: VisitAppointment[],
  adminToken?: string
): Promise<VisitAppointment[]> {
  requireTokenWhenSupabase(adminToken);
  if (isSupabaseConfigured && supabase && adminToken) {
    const { error } = await supabase.rpc('admin_upsert_appointment', {
      p_token: adminToken,
      p_item: toSupabaseAppointment(item),
    });
    if (error) {
      throw formatSupabaseError(error, 'guardar la cita en agenda');
    }
  }

  const exists = currentList.some((a) => a.id === item.id);
  const next = (exists
    ? currentList.map((a) => (a.id === item.id ? item : a))
    : [...currentList, item]
  ).sort((a, b) => `${a.date} ${a.startTime}`.localeCompare(`${b.date} ${b.startTime}`));
  writeLocal(KEYS.appointments, next);
  return next;
}

export async function removeAppointment(
  id: string,
  currentList: VisitAppointment[],
  adminToken?: string
): Promise<VisitAppointment[]> {
  requireTokenWhenSupabase(adminToken);
  if (isSupabaseConfigured && supabase && adminToken) {
    const { error } = await supabase.rpc('admin_delete_appointment', {
      p_token: adminToken,
      p_id: id,
    });
    if (error) {
      throw formatSupabaseError(error, 'eliminar la cita de agenda');
    }
  }

  const next = currentList.filter((a) => a.id !== id);
  writeLocal(KEYS.appointments, next);
  return next;
}

// ============================================================================
// Usuarios y Accesos (Solo administradora)
// ============================================================================
export async function listPortalUsers(adminToken: string): Promise<PortalUserRecord[]> {
  if (!isSupabaseConfigured || !supabase) return [];
  const { data, error } = await supabase.rpc('admin_list_portal_users', { p_token: adminToken });
  if (error) {
    throw formatSupabaseError(error, 'cargar las cuentas de usuario');
  }
  return Array.isArray(data) ? (data as PortalUserRecord[]) : [];
}

export async function upsertPortalUser(
  adminToken: string,
  payload: {
    id?: string;
    username: string;
    fullName: string;
    email: string;
    whatsapp: string;
    jobTitle: string;
    role: AdminRole | 'cliente';
    active: boolean;
    password?: string;
  }
): Promise<void> {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Supabase no está configurado.');
  }
  const { data, error } = await supabase.rpc('admin_upsert_portal_user', {
    p_token: adminToken,
    p_item: payload,
  });
  if (error) {
    throw formatSupabaseError(error, 'guardar la cuenta de usuario');
  }
  const res = data as { ok?: boolean; error?: string } | null;
  if (res && res.ok === false) {
    throw new Error(res.error ?? 'No se pudo guardar la cuenta.');
  }
}

export async function deletePortalUser(adminToken: string, id: string): Promise<void> {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Supabase no está configurado.');
  }
  const { data, error } = await supabase.rpc('admin_delete_portal_user', {
    p_token: adminToken,
    p_id: id,
  });
  if (error) {
    throw formatSupabaseError(error, 'eliminar la cuenta de usuario');
  }
  const res = data as { ok?: boolean; error?: string } | null;
  if (res && res.ok === false) {
    throw new Error(res.error ?? 'No se pudo eliminar la cuenta.');
  }
}

// ============================================================================
// Consignaciones públicas (Propietarios)
// ============================================================================
export async function createConsignment(
  item: Omit<ConsignmentRecord, 'id' | 'status' | 'internalNotes' | 'createdAt'>
): Promise<void> {
  if (!isSupabaseConfigured || !supabase) {
    return;
  }
  const { data, error } = await supabase.rpc('submit_public_consignment', {
    p_item: {
      type: item.type,
      owner_name: item.ownerName,
      email: item.email,
      phone: item.phone,
      state: item.state,
      zone: item.zone,
      title: item.title,
      category_or_giro: item.categoryOrGiro,
      expected_price_mxn: item.expectedPriceMxn,
      description: item.description,
    },
  });
  if (error) {
    throw formatSupabaseError(error, 'enviar tu solicitud de publicación');
  }
  const res = data as { ok?: boolean; error?: string } | null;
  if (!res?.ok) {
    throw new Error(res?.error ?? 'No se pudo registrar tu solicitud.');
  }
}

export async function updateConsignment(
  item: ConsignmentRecord,
  currentList: ConsignmentRecord[],
  adminToken?: string
): Promise<ConsignmentRecord[]> {
  requireTokenWhenSupabase(adminToken);
  if (isSupabaseConfigured && supabase && adminToken && UUID_RE.test(item.id)) {
    const { error } = await supabase.rpc('admin_update_consignment', {
      p_token: adminToken,
      p_id: item.id,
      p_status: item.status,
      p_internal_notes: item.internalNotes,
    });
    if (error) {
      throw formatSupabaseError(error, 'actualizar la consignación');
    }
  }
  return currentList.map((c) => (c.id === item.id ? item : c));
}

export async function removeConsignment(
  id: string,
  currentList: ConsignmentRecord[],
  adminToken?: string
): Promise<ConsignmentRecord[]> {
  requireTokenWhenSupabase(adminToken);
  if (isSupabaseConfigured && supabase && adminToken && UUID_RE.test(id)) {
    const { error } = await supabase.rpc('admin_delete_consignment', {
      p_token: adminToken,
      p_id: id,
    });
    if (error) {
      throw formatSupabaseError(error, 'eliminar la consignación');
    }
  }
  return currentList.filter((c) => c.id !== id);
}

// ============================================================================
// Expediente documental privado y NDA
// ============================================================================
export async function upsertListingDocument(
  doc: ListingDocument,
  currentList: ListingDocument[],
  adminToken?: string
): Promise<ListingDocument[]> {
  requireTokenWhenSupabase(adminToken);
  if (isSupabaseConfigured && supabase && adminToken) {
    const { error } = await supabase.rpc('admin_upsert_document', {
      p_token: adminToken,
      p_item: {
        id: doc.id,
        item_type: doc.itemType,
        item_id: doc.itemId,
        item_folio: doc.itemFolio,
        doc_type: doc.docType,
        file_name: doc.fileName,
        file_url: doc.fileUrl,
        is_confidential_nda: doc.isConfidentialNda,
        verified: doc.verified,
        uploaded_by: doc.uploadedBy,
      },
    });
    if (error) {
      throw formatSupabaseError(error, 'guardar el documento en el expediente');
    }
  }
  const exists = currentList.some((d) => d.id === doc.id);
  return exists ? currentList.map((d) => (d.id === doc.id ? doc : d)) : [doc, ...currentList];
}

export async function removeListingDocument(
  id: string,
  currentList: ListingDocument[],
  adminToken?: string
): Promise<ListingDocument[]> {
  requireTokenWhenSupabase(adminToken);
  if (isSupabaseConfigured && supabase && adminToken) {
    const { error } = await supabase.rpc('admin_delete_document', {
      p_token: adminToken,
      p_id: id,
    });
    if (error) {
      throw formatSupabaseError(error, 'eliminar el documento');
    }
  }
  return currentList.filter((d) => d.id !== id);
}

// ============================================================================
// Bitácora de auditoría
// ============================================================================
export async function listAuditLogs(adminToken: string): Promise<AuditLogRecord[]> {
  if (!isSupabaseConfigured || !supabase) return [];
  const { data, error } = await supabase.rpc('admin_list_audit_logs', { p_token: adminToken });
  if (error) {
    throw formatSupabaseError(error, 'consultar la bitácora de actividad');
  }
  return Array.isArray(data)
    ? data.map((row) => mapSupabaseAuditLog(row as Record<string, unknown>))
    : [];
}

export async function resetSiteContentDefaults(adminToken?: string): Promise<SiteContent> {
  await saveSiteContent(DEFAULT_SITE_CONTENT, adminToken);
  return DEFAULT_SITE_CONTENT;
}

export async function resetAllPortalData(): Promise<{
  properties: PropertyListing[];
  traspasos: TraspasoListing[];
  advisors: Advisor[];
  leads: LeadRecord[];
  siteContent: SiteContent;
  appointments: VisitAppointment[];
}> {
  writeLocal(KEYS.properties, DEFAULT_PROPERTIES);
  writeLocal(KEYS.traspasos, DEFAULT_TRASPASOS);
  writeLocal(KEYS.advisors, DEFAULT_ADVISORS);
  writeLocal(KEYS.leads, DEFAULT_LEADS);
  writeLocal(KEYS.siteContent, DEFAULT_SITE_CONTENT);
  writeLocal(KEYS.appointments, DEFAULT_APPOINTMENTS);

  return {
    properties: DEFAULT_PROPERTIES,
    traspasos: DEFAULT_TRASPASOS,
    advisors: DEFAULT_ADVISORS,
    leads: DEFAULT_LEADS,
    siteContent: DEFAULT_SITE_CONTENT,
    appointments: DEFAULT_APPOINTMENTS,
  };
}

