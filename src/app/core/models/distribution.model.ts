export type AllocationStatus = 'PENDING' | 'DELIVERED' | 'ABSENT' | 'PARTIAL';

export interface Allocation {
  id: string;
  distributionDayId: string;
  beneficiaryId: string;
  beneficiary: {
    id: string;
    fullName: string;
    nickName?: string | null;  // جديد
    phone: string;
    // needLevel محذوف
    location: {
      id: string;
      name: string;
    };
    maxMealsPerDay: number;
  };
  plannedMeals: number;
  mealsDelivered: number;
  received: boolean;
  status: AllocationStatus;
  notes?: string;
}

export interface DistributionDay {
  id: string;
  date: string;
  isInitialized: boolean;
  notes?: string;
  createdAt: string;
}

export interface DistributionDayResponse {
  distributionDay: DistributionDay | null;
  allocations: Allocation[];
}

// هيكل DistributionSummary الجديد من البيكاند
export interface DistributionSummary {
  date: string;
  kitchen: {
    plannedMeals: number;
    deliveredMeals: number;
    deliveredCount: number;
    absentCount: number;
    totalAllocations: number;
  };
  home: {
    deliveredMeals: number;
    deliveredCount: number;
  };
  extra: {
    mealsCount: number;
    distributionsCount: number;
  };
  grandTotal: {
    totalMealsServed: number;
  };
}

export interface AllocationUpdatePayload {
  received: boolean;
  mealsDelivered: number;
  notes?: string;
}

export interface DistributionFilters {
  search?: string;
  locationId?: string;
  status?: AllocationStatus | '';
}

// Home distribution
export interface HomeDelivery {
id: string;
received: boolean;
mealsDelivered: number;
notes?: string;
createdAt?: string;
beneficiaryId: string;
beneficiary: {
id: string;
fullName: string;
nickName?: string | null;
phone: string;
maxMealsPerDay: number;
mealType: 'HOME';
location: { id: string; name: string };
};
}
export interface HomeDeliveriesResponse {
date: string;
distributionDayId?: string;
totalDeliveries: number;
totalMeals: number;
deliveries: HomeDelivery[];
}
export interface HomeDeliveryPayload {
beneficiaryId: string;
mealsDelivered: number;
notes?: string;
}
