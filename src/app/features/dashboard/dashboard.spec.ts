import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { Dashboard } from './dashboard';
import { ReportService } from '../../core/services/report.service';
import { BeneficiaryService } from '../../core/services/beneficiary.service';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';
import { of, throwError } from 'rxjs';
import { DailyReport } from '../../core/models/report.model';

describe('Dashboard', () => {
  let component: Dashboard;
  let fixture: ComponentFixture<Dashboard>;
  let reportService: jasmine.SpyObj<ReportService>;
  let beneficiaryService: jasmine.SpyObj<BeneficiaryService>;
  let authService: jasmine.SpyObj<AuthService>;
  let toastService: jasmine.SpyObj<ToastService>;
  let router: jasmine.SpyObj<Router>;

 const mockDailyReport: DailyReport = {
  date: '2024-01-15',

  financial: {
    totalDonations: 5000,
    totalExpenses: 1200,
    netBalance: 3800,
    donationCount: 5,
    expenseCount: 2
  },

  kitchen: {
    plannedMeals: 150,
    deliveredMeals: 145,
    deliveredCount: 120,
    absentCount: 5,
    totalAllocations: 150,
    extraMealsCount: 10,
    extraDistributionsCount: 3,
    totalMealsServed: 155
  },

  home: {
    deliveredMeals: 20,
    deliveredCount: 10
  },

  grandTotal: {
    totalBeneficiariesServed: 130,
    totalMealsServed: 175
  },

  beneficiariesServed: {
    kitchen: [],
    extra: [],
    home: [],
    totalCount: 130
  }
};

  const mockUser = {
    id: '123',
    name: 'المسؤول',
    email: 'admin@test.com',
    role: 'admin'
  };

  beforeEach(async () => {
    const reportServiceSpy = jasmine.createSpyObj('ReportService', ['getDailyReport']);
    const beneficiaryServiceSpy = jasmine.createSpyObj('BeneficiaryService', ['getAll']);
    const authServiceSpy = jasmine.createSpyObj('AuthService', [], { currentUser: of(mockUser) });
    const toastServiceSpy = jasmine.createSpyObj('ToastService', ['success', 'error']);
    const routerSpy = jasmine.createSpyObj('Router', ['navigate']);

    await TestBed.configureTestingModule({
      imports: [Dashboard],
      providers: [
        { provide: ReportService, useValue: reportServiceSpy },
        { provide: BeneficiaryService, useValue: beneficiaryServiceSpy },
        { provide: AuthService, useValue: authServiceSpy },
        { provide: ToastService, useValue: toastServiceSpy },
        { provide: Router, useValue: routerSpy }
      ]
    }).compileComponents();

    reportService = TestBed.inject(ReportService) as jasmine.SpyObj<ReportService>;
    beneficiaryService = TestBed.inject(BeneficiaryService) as jasmine.SpyObj<BeneficiaryService>;
    authService = TestBed.inject(AuthService) as jasmine.SpyObj<AuthService>;
    toastService = TestBed.inject(ToastService) as jasmine.SpyObj<ToastService>;
    router = TestBed.inject(Router) as jasmine.SpyObj<Router>;

   reportService.getDailyReport.and.returnValue(
  of({
    success: true,
    data: mockDailyReport
  })
);
beneficiaryService.getAll.and.returnValue(
  of({
    success: true,
    data: [
      {
        id: '1',
        fullName: 'محمد أحمد',
        nickName: null,
        phone: '123456789',
        numberOfChildren: 3,
        mealType: 'REGULAR' as any, // أو القيمة الفعلية من enum MealType
        maxMealsPerDay: 5,
        isActive: true,
        locationId: 'loc1',
        location: {
          id: 'loc1',
          name: 'المنطقة الأولى'
        },
        notes: '',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
    ]
  })
);
    fixture = TestBed.createComponent(Dashboard);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

 it('should initialize with today\'s date', () => {
  const today = new Date();
  const componentDate = new Date(component.selectedDate());

  expect(componentDate.getFullYear()).toBe(today.getFullYear());
  expect(componentDate.getMonth()).toBe(today.getMonth());
  expect(componentDate.getDate()).toBe(today.getDate());
});

  it('should load dashboard data on init', (done) => {
    fixture.detectChanges();
    setTimeout(() => {
      expect(reportService.getDailyReport).toHaveBeenCalled();
      expect(beneficiaryService.getAll).toHaveBeenCalledWith({ isActive: true, limit: 1 });
      done();
    }, 100);
  });

it('should update date when onDateChange is called', () => {
  component.onDateChange({ target: { value: '2024-02-15' } } as any);

  const selectedDate = new Date(component.selectedDate());

  expect(selectedDate.getFullYear()).toBe(2024);
  expect(selectedDate.getMonth()).toBe(1);
  expect(selectedDate.getDate()).toBe(15);
});

  it('should compute totalDonations from report', (done) => {
    fixture.detectChanges();
    setTimeout(() => {
      expect(component.totalDonations())
  .toBe(mockDailyReport.financial.totalDonations);
      done();
    }, 100);
  });

  it('should compute totalExpenses from report', (done) => {
    fixture.detectChanges();
    setTimeout(() => {
      expect(component.totalExpenses()).toBe(mockDailyReport.financial.totalExpenses);
      done();
    }, 100);
  });

  it('should compute netBalance correctly', (done) => {
    fixture.detectChanges();
    setTimeout(() => {
      const expected = mockDailyReport.financial.totalDonations - mockDailyReport.financial.totalExpenses;
      expect(component.netBalance()).toBe(expected);
      done();
    }, 100);
  });

  it('should compute mealsServed from report', (done) => {
    fixture.detectChanges();
    setTimeout(() => {
      expect(component.mealsServed()).toBe(mockDailyReport.grandTotal.totalMealsServed);
      done();
    }, 100);
  });

it('should compute distributionInitialized from report', (done) => {
  fixture.detectChanges();

  setTimeout(() => {
    expect(component.distributionInitialized())
      .toBe(mockDailyReport.kitchen.totalAllocations > 0);
    done();
  }, 100);
});

  it('should set loading to false after data loads', (done) => {
    fixture.detectChanges();
    setTimeout(() => {
      expect(component.loading()).toBe(false);
      done();
    }, 100);
  });

  it('should handle error when loading report fails', (done) => {
    reportService.getDailyReport.and.returnValue(
      throwError(() => new Error('API Error'))
    );
    fixture.detectChanges();
    setTimeout(() => {
      expect(toastService.error).toHaveBeenCalled();
      expect(component.loading()).toBe(false);
      done();
    }, 100);
  });

  it('should navigate to distribution when goToDistribution is called', () => {
    component.goToDistribution();
    expect(router.navigate).toHaveBeenCalledWith(['/distribution']);
  });

  it('should navigate to daily report when goToDailyReport is called', () => {
    const today = component.selectedDate();
    const dateStr = today.toString().split('T')[0];
    component.goToDailyReport();
    expect(router.navigate).toHaveBeenCalledWith(['/reports/daily', dateStr]);
  });

  it('should navigate to add expense when goToAddExpense is called', () => {
    component.goToAddExpense();
    expect(router.navigate).toHaveBeenCalledWith(['/expenses/new']);
  });

  it('should format currency correctly', () => {
    const formatted = component.formatCurrency(1234.56);
    expect(formatted).toContain('1,234.56');
  });

  it('should format number correctly', () => {
    const formatted = component.formatNumber(1000);
    expect(formatted).toContain('1,000');
  });

  it('should format date correctly', () => {
   const date = '2024-01-15';
const formatted = component.formatDate(date);
    expect(formatted).toBeTruthy();
    expect(typeof formatted).toBe('string');
  });

  it('should have isAdmin computed based on user role', (done) => {
    fixture.detectChanges();
    setTimeout(() => {
      expect(component.isAdmin()).toBe(true);
      done();
    }, 100);
  });
});
