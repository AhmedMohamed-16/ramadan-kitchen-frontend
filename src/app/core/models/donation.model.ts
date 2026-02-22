export interface Donation {
  id: string;
  donorId: string;
  donor: {
    id: string;
    fullName: string;
    phone: string;
  };
  amount: number;
  date: string;
  paymentMethod?: 'CASH' | 'BANK_TRANSFER' | 'CHECK' | 'OTHER';
  notes?: string;
}
