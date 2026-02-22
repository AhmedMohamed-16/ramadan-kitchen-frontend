export interface Donor {
  id: string;
  fullName: string;
  phone: string;
  locationId: string;
  location: {
    id: string;
    name: string;
  };
  notes?: string;
  createdAt: string;
}
