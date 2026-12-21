export type OperationType = 'Venta' | 'Renta' | 'Terreno';
export type PropertyCategory = 'Residencial' | 'Villa' | 'Terreno' | 'Corporativo';
export type RegionState = string;
export type PropertyStatus = 'Disponible' | 'Apartada' | 'Vendida' | 'Rentada' | 'Oculta';

export type TraspasoStatus = 'Disponible' | 'Apartado' | 'Traspasado' | 'Oculto';
export type TraspasoOperatingStatus = 'En operación activa' | 'Cerrado / listo para abrir';

export type NosotrasTabId = 'mision' | 'vision' | 'valores' | 'alianzas';

export type LeadStatus =
  | 'Nuevo'
  | 'Contactado'
  | 'Visita agendada'
  | 'En negociación'
  | 'Cerrado'
  | 'Archivado';

export type AdminRole = 'administradora' | 'asesora';

export type AppointmentStatus = 'Programada' | 'Confirmada' | 'Completada' | 'Cancelada';

export interface VisitAppointment {
  id: string;
  title: string;
  clientName: string;
  clientPhone: string;
  clientEmail: string;
  propertyId?: string;
  propertyTitle?: string;
  propertyFolio?: string;
  itemType?: 'property' | 'traspaso' | 'general';
  advisorId?: string;
  advisorName: string;
  date: string;
  startTime: string;
  durationMinutes: number;
  location: string;
  notes: string;
  status: AppointmentStatus;
  reminderMinutes: number;
  leadId?: string;
  createdAt: string;
}

export interface Advisor {
  id: string;
  name: string;
  role: string;
  license: string;
  email: string;
  phone: string;
  zone?: string;
  bio?: string;
  avatarUrl?: string;
  active: boolean;
}

export interface PropertyListing {
  id: string;
  folio: string;
  title: string;
  operation: OperationType;
  category: PropertyCategory;
  state: RegionState;
  zone: string;
  priceMxn: number;
  priceSuffix?: string;
  areaLandM2: number;
  areaConstM2: number;
  bedrooms: number;
  bathrooms: number;
  parking: number;
  image: string;
  gallery: string[];
  status: PropertyStatus;
  featured: boolean;
  legalStatus: string;
  advisorId: string;
  advisor: {
    name: string;
    role: string;
    license: string;
  };
  highlights: string[];
  description: string;
  updatedAt: string;
}

export interface TraspasoListing {
  id: string;
  folio: string;
  title: string;
  giro: string;
  state: string;
  zone: string;
  confidentialLocation: boolean;
  status: TraspasoStatus;
  featured: boolean;
  verified: boolean;
  urgent: boolean;
  documentVerified: boolean;
  priceMxn: number;
  monthlyRentMxn: number;
  monthlySalesMxn: number;
  monthlyNetProfitMxn: number;
  areaM2: number;
  paybackMonths: number;
  includesInventorySummary: string;
  employeesCount: number;
  businessAgeYears: number;
  operatingStatus: TraspasoOperatingStatus;
  leaseRemainingYears: number;
  leaseRenewalGuaranteed: boolean;
  securityDepositMonths: number;
  guaranteeRequirement: string;
  alcoholLicense: string;
  trademarkImpi: string;
  companyRfcClean: string;
  sanitaryNotice: string;
  description: string;
  transferReason: string;
  inventoryItems: string[];
  image: string;
  gallery: string[];
  advisorId: string;
  advisor: {
    name: string;
    role: string;
    license: string;
  };
  sellerLabel: string;
  viewsCount: number;
  publishedAt: string;
  updatedAt: string;
}

export interface LeadRecord {
  id: string;
  name: string;
  email: string;
  phone: string;
  intent: string;
  source: 'Contacto general' | 'Ficha de propiedad' | 'Ficha de traspaso';
  propertyId?: string;
  propertyTitle?: string;
  propertyFolio?: string;
  preferredDate?: string;
  notes: string;
  internalNotes: string;
  advisorId?: string;
  assignedAdvisor: string;
  status: LeadStatus;
  createdAt: string;
}

export interface NosotrasPillar {
  id: NosotrasTabId;
  label: string;
  kicker: string;
  title: string;
  body: string;
  highlights: string[];
}

export interface ValorItem {
  number: string;
  name: string;
  detail: string;
}

export interface ServiceItem {
  number: string;
  title: string;
  summary: string;
  deliverables: string[];
  contactIntent: string;
}

export interface CapabilityItem {
  number: string;
  title: string;
  description: string;
}

export interface SectionVisibility {
  capabilities: boolean;
  nosotras: boolean;
  servicios: boolean;
  inmuebles: boolean;
  traspasos: boolean;
  equipo?: boolean;
  contacto: boolean;
}

export interface SiteContent {
  sectionsEnabled: SectionVisibility;
  heroEyebrow: string;
  heroWelcomeMessage: string;
  heroTitle: string;
  heroSubtitle: string;
  heroImage: string;
  heroGallery: string[];
  heroImageCaptionZone: string;
  heroImageCaptionTitle: string;
  headerCtaLabel: string;
  heroPrimaryCtaLabel: string;
  heroSecondaryCtaLabel: string;
  capabilities: CapabilityItem[];
  nosotrasKicker: string;
  nosotrasHeading: string;
  nosotrasPillars: NosotrasPillar[];
  valoresList: ValorItem[];
  servicesKicker: string;
  servicesHeading: string;
  servicesSubheading: string;
  serviceCtaLabel: string;
  servicesList: ServiceItem[];
  inmueblesKicker: string;
  inmueblesHeading: string;
  traspasosKicker: string;
  traspasosHeading: string;
  traspasosSubtitle: string;
  contactKicker: string;
  contactHeading: string;
  contactSubtitle: string;
  contactPrivacyNote: string;
  contactSubmitLabel: string;
  officeTitle: string;
  officeAddress: string;
  officePhone: string;
  officeSecondaryPhone: string;
  officeEmail: string;
  officeSecondaryEmail: string;
  whatsappEnabled: boolean;
  whatsappNumber: string;
  whatsappLabel: string;
  whatsappMessage: string;
  footerText: string;
  teamKicker?: string;
  teamHeading?: string;
  teamSubtitle?: string;
  traspasoGiros?: string[];
  privacyNoticeText?: string;
}

export interface AdminSession {
  id: string;
  username: string;
  email: string;
  name: string;
  whatsapp?: string;
  jobTitle?: string;
  bio?: string;
  avatarUrl?: string;
  role: AdminRole;
  token: string;
}

export interface ClientSession {
  id: string;
  username: string;
  fullName: string;
  email: string;
  whatsapp: string;
  token: string;
}

export interface PortalUserRecord {
  id: string;
  username: string;
  fullName: string;
  email: string;
  whatsapp: string;
  jobTitle: string;
  bio: string;
  avatarUrl: string;
  role: AdminRole | 'cliente';
  active: boolean;
  createdAt: string;
}

export type ConsignmentStatus = 'Nueva' | 'En revisión' | 'Aprobada' | 'Descartada';

export interface ConsignmentRecord {
  id: string;
  type: 'inmueble' | 'traspaso';
  ownerName: string;
  email: string;
  phone: string;
  state: string;
  zone: string;
  title: string;
  categoryOrGiro: string;
  expectedPriceMxn: number;
  description: string;
  status: ConsignmentStatus;
  internalNotes: string;
  createdAt: string;
}

export interface ListingDocument {
  id: string;
  itemType: 'property' | 'traspaso';
  itemId: string;
  itemFolio: string;
  docType: string;
  fileName: string;
  fileUrl: string;
  isConfidentialNda: boolean;
  verified: boolean;
  uploadedBy: string;
  createdAt: string;
}

export interface AuditLogRecord {
  id: string;
  actorName: string;
  actorRole: string;
  action: string;
  entityType: string;
  entityLabel: string;
  createdAt: string;
}


