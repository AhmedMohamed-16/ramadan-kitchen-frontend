import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BeneficiarySchedule } from './beneficiary-schedule';

describe('BeneficiarySchedule', () => {
  let component: BeneficiarySchedule;
  let fixture: ComponentFixture<BeneficiarySchedule>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BeneficiarySchedule]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BeneficiarySchedule);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
