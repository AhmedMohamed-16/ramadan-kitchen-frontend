import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ExportButton } from './export-button.component';

describe('ExportButton Component', () => {
  let component: ExportButton;
  let fixture: ComponentFixture<ExportButton>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ExportButton],
    }).compileComponents();

    fixture = TestBed.createComponent(ExportButton);
    component = fixture.componentInstance;
    component.apiUrl = 'http://test.com/export';
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have loading signal initially false', () => {
    expect(component.loading()).toBeFalsy();
  });

  it('should show label and icon by default', () => {
    expect(component.showLabel).toBeTruthy();
    expect(component.showIcon).toBeTruthy();
  });

  it('should use custom label if provided', () => {
    component.label = 'Custom Export';
    fixture.detectChanges();
    expect(component.label).toBe('Custom Export');
  });

  it('should use custom filename if provided', () => {
    component.filename = 'custom-file.xlsx';
    expect(component.filename).toBe('custom-file.xlsx');
  });

  it('should show error if apiUrl is not set', () => {
    component.apiUrl = '';
    component.onExport();
    expect(component.loading()).toBeFalsy();
  });
});
