export interface CertificateItem {
  id: string;
  name: string;
  issuer: string;
  certificateUrl?: string | null;
  issueDate: string;
  expiryDate?: string | null;
  status: string;
  reviewedBy?: string | null;
}

export interface PackageItem {
  id: string;
  name: string;
  price: number;
  durationDays: number;
  totalSessions?: number | null;
}

export interface TrainerProfileData {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  avatarUrl?: string | null;
  identityNumber?: string | null;
  identityCardFront?: string | null;
  identityCardBack?: string | null;
  specialization?: string | null;
  experienceYears: number;
  trainerTier?: string | null;
  bio?: string | null;
  approvalStatus: string;
  ratingAvg: number;
  completedSessions: number;
  activeClients: number;
  joinedDate: string;
  certificates: CertificateItem[];
  packages: PackageItem[];
}

export interface LightboxImageData {
  url: string;
  title: string;
}

export interface UploadCertificateFormData {
  name: string;
  issuer: string;
  issueDate: string;
  expiryDate: string;
}
