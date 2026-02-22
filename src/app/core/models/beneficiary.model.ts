// mealType replaces needLevel — backend update
export type MealType = 'KITCHEN' | 'HOME';

export interface Beneficiary {
  id: string;
  fullName: string;
  nickName?: string | null;   // جديد
  phone: string;
  numberOfChildren: number;
  mealType: MealType;         // بدل needLevel
  maxMealsPerDay: number;
  isActive: boolean;
  locationId: string;
  location: {
    id: string;
    name: string;
  };
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface BeneficiarySchedule {
  beneficiaryId: string;
  days: number[]; // 0=Sunday ... 6=Saturday
}

export interface BeneficiaryFilters {
  search?: string;
  locationId?: string;
  mealType?: MealType | '';   // بدل needLevel
  isActive?: boolean | null;
  page?: number;
  limit?: number;
}
