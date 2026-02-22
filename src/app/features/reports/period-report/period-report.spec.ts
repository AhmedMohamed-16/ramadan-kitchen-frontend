import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PeriodReport } from './period-report';

describe('PeriodReport Component', () => {
  let component: PeriodReport;
  let fixture: ComponentFixture<PeriodReport>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PeriodReport],
    }).compileComponents();

    fixture = TestBed.createComponent(PeriodReport);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have valid date range by default', () => {
    expect(component.isValidRange()).toBeTruthy();
  });

  it('should set this week correctly', () => {
    component.setThisWeek();
    const start = new Date(component.startDate()).getTime();
    const end = new Date(component.endDate()).getTime();
    expect(start).toBeLessThanOrEqual(end);
  });

  it('should set this month correctly', () => {
    component.setThisMonth();
    const start = new Date(component.startDate()).getTime();
    const end = new Date(component.endDate()).getTime();
    expect(start).toBeLessThanOrEqual(end);
  });

  it('should set last month correctly', () => {
    component.setLastMonth();
    const start = new Date(component.startDate()).getTime();
    const end = new Date(component.endDate()).getTime();
    expect(start).toBeLessThanOrEqual(end);
  });

  it('should validate invalid date range', () => {
    // Passing strings as requested by your component types
    component.endDate.set('2025-01-01');
    component.startDate.set('2025-02-01');
    expect(component.isValidRange()).toBeFalsy();
  });

  it('should format currency correctly', () => {
    const formatted = component.formatCurrency(1000);
    expect(formatted).toMatch(/1[,.]000/);
  });

  it('should format number correctly', () => {
    const formatted = component.formatNumber(1000);
    expect(formatted).toMatch(/1[,.]000/);
  });

  it('should sort beneficiaries by total meals', () => {
    const beneficiaries = component.getSortedBeneficiaries();
    if (beneficiaries && beneficiaries.length > 1) {
      for (let i = 0; i < beneficiaries.length - 1; i++) {
        expect(beneficiaries[i].totalMeals).toBeGreaterThanOrEqual(
          beneficiaries[i + 1].totalMeals
        );
      }
    }
  });
});
