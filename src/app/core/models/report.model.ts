// هيكل DailyReport الجديد من البيكاند
export interface DailyReport {
  date: string;
  financial: {
    totalDonations: number;
    totalExpenses: number;
    netBalance: number;
    donationCount: number;
    expenseCount: number;
  };
  // kitchen بدل distribution
  kitchen: {
    plannedMeals: number;
    deliveredMeals: number;
    deliveredCount: number;
    absentCount: number;
    totalAllocations: number;
    extraMealsCount: number;
    extraDistributionsCount: number;
    totalMealsServed: number;
  };
  // قسم جديد
  home: {
    deliveredMeals: number;
    deliveredCount: number;
  };
  grandTotal: {
    totalBeneficiariesServed: number;
    totalMealsServed: number;
  };
  beneficiariesServed: {
    kitchen: BeneficiaryServed[];   // كان scheduled
    extra: BeneficiaryServed[];

    home: BeneficiaryServed[];
    totalCount: number;
  };
}

export interface BeneficiaryServed {
  id: string;
  fullName: string;
  nickName?: string | null;
  phone: string;
  mealsDelivered?: number;
  mealsGiven?: number;
  location: {
    id: string;
    name: string;
  };
}

// Period Report (لم يتغير)
export interface PeriodReport {
  period: {
    startDate: string;
    endDate: string;
  };
  financialSummary: {
    totalDonations: number;
    totalExpenses: number;
    remainingBalance: number;
    donationCount: number;
    expenseCount: number;
  };
  distributionStatistics: {
    totalDistributionDays: number;
    totalPlannedMeals: number;
    totalDeliveredMeals: number;
    totalExtraMeals: number;
    totalMealsServed: number;
  };
  beneficiaryActivity: {
    uniqueBeneficiariesServed: number;
    topBeneficiaries: TopBeneficiary[];
  };
}

export interface TopBeneficiary {
  id: string;
  fullName: string;
  nickName?: string | null;
  phone: string;
  timesServed: number;
  totalMeals: number;
}
