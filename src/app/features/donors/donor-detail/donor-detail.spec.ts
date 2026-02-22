import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DonorDetail } from './donor-detail';

describe('DonorDetail', () => {
  let component: DonorDetail;
  let fixture: ComponentFixture<DonorDetail>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DonorDetail]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DonorDetail);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
