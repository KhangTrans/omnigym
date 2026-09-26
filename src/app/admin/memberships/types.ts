export interface MembershipPackage {
  id: string;
  name: string;
  type: 'MEMBERSHIP' | string;
  price: string | number;
  durationDays: number;
  totalSessions: number;
  isActive: boolean;
  description?: string | null;
  benefits?: string[] | any;
  facilityPrivileges?: string[] | any;
  soldCount?: number;
  activeCount?: number;
  createdAt?: string;
  updatedAt?: string;
}
