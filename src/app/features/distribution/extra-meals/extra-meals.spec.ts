import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ExtraMeals } from './extra-meals';

describe('ExtraMeals', () => {
  let component: ExtraMeals;
  let fixture: ComponentFixture<ExtraMeals>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ExtraMeals]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ExtraMeals);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
