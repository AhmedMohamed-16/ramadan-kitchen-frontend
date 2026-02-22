import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HomeDistribution } from './home-distribution';

describe('HomeDistribution', () => {
  let component: HomeDistribution;
  let fixture: ComponentFixture<HomeDistribution>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HomeDistribution]
    })
    .compileComponents();

    fixture = TestBed.createComponent(HomeDistribution);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
