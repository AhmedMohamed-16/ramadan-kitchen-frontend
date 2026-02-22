import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DistributionDay } from './distribution-day';

describe('DistributionDay', () => {
  let component: DistributionDay;
  let fixture: ComponentFixture<DistributionDay>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DistributionDay]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DistributionDay);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
