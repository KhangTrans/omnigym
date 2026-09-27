export interface CertificateItem {
  id: string;
  certificate_name: string;
  issuingOrg: string;
  certificate_url: string;
  issueDate: string;
  expiryDate: string;
  isUploading?: boolean;
}
