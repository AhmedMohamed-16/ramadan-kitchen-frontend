<!-- EXPORT FUNCTIONALITY INTEGRATION GUIDE -->

# Export Actions Integration Guide

This document describes how to integrate Excel export functionality across the Ramadan Kitchen Management System frontend.

## Architecture Overview

### Components
- **ExportService**: Core service handling HTTP download requests and file triggers
- **ExportButton**: Reusable UI component for exporting data

### Services
- **ReportService**: Contains report-specific export methods
- **DonationService**: Contains donation export methods
- **ExpenseService**: Contains expense export methods

---

## Using the ExportButton Component

### Basic Usage

```typescript
// In your component
import { ExportButton } from '@shared/components/export-button/export-button.component';

@Component({
  standalone: true,
  imports: [ExportButton],
  template: `
    <app-export-button
      [apiUrl]="exportUrl"
      [filename]="'my-export.xlsx'"
      label="تصدير Excel"
    ></app-export-button>
  `
})
export class MyComponent {
  exportUrl = 'http://localhost:3000/api/exports/donations?startDate=2025-03-01&endDate=2025-03-31';
}
```

### ExportButton Inputs

```typescript
@Input() apiUrl!: string;                    // Required: API endpoint returning Blob
@Input() filename: string = 'export.xlsx';   // Optional: Download filename
@Input() label: string = 'تصدير Excel';     // Optional: Button label
@Input() tooltip: string = '...';            // Optional: Hover tooltip
@Input() showLabel: boolean = true;          // Optional: Show text label
@Input() showIcon: boolean = true;           // Optional: Show emoji icon
```

---

## Using ExportService Directly

For advanced scenarios where you need more control:

```typescript
import { ExportService } from '@core/services/export.service';

export class MyComponent {
  private exportService = inject(ExportService);
  loading = signal(false);

  downloadReport(): void {
    this.loading.set(true);
    
    this.exportService.downloadFile(
      '/api/exports/daily-report',
      'daily-report.xlsx'
    ).subscribe({
      next: (blob) => {
        this.exportService.triggerDownload(blob, 'daily-report.xlsx');
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
      }
    });
  }
}
```

---

## Integration Points

### 1. Beneficiaries Module

**List Component** (`beneficiary-list.component.ts`):
```typescript
export class BeneficiaryList implements OnInit {
  // ... existing code ...
  
  // Computed property for export URL
  exportUrl = computed(() => {
    const params = new URLSearchParams();
    if (this.searchTerm()) params.append('search', this.searchTerm());
    if (this.locationId()) params.append('locationId', this.locationId());
    return `${environment.apiUrl}/exports/beneficiaries?${params.toString()}`;
  });

  exportFilename = computed(() => `beneficiaries-${this.todayDate()}.xlsx`);
}
```

**Template**:
```html
<app-export-button
  [apiUrl]="exportUrl()"
  [filename]="exportFilename()"
  label="تصدير المستفيدين"
></app-export-button>
```

### 2. Donations Module

**List Component** (`donation-list.component.ts`):
```typescript
export class DonationList implements OnInit {
  startDate = signal<string>('');
  endDate = signal<string>('');
  
  exportUrl = computed(() => {
    return `${environment.apiUrl}/exports/donations?` +
      `startDate=${this.startDate()}&endDate=${this.endDate()}`;
  });

  exportFilename = computed(() => 
    `donations-${this.startDate()}-${this.endDate()}.xlsx`
  );
}
```

**Template**:
```html
<app-export-button
  [apiUrl]="exportUrl()"
  [filename]="exportFilename()"
  label="تصدير التبرعات"
></app-export-button>
```

### 3. Expenses Module

**List Component** (`expense-list.component.ts`):
```typescript
export class ExpenseList implements OnInit {
  startDate = signal<string>('');
  endDate = signal<string>('');
  categoryFilter = signal<string>('');
  
  exportUrl = computed(() => {
    const params = new URLSearchParams({
      startDate: this.startDate(),
      endDate: this.endDate(),
    });
    if (this.categoryFilter()) {
      params.append('category', this.categoryFilter());
    }
    return `${environment.apiUrl}/exports/expenses?${params.toString()}`;
  });

  exportFilename = computed(() =>
    `expenses-${this.startDate()}-${this.endDate()}.xlsx`
  );
}
```

### 4. Distribution Module

**Distribution Day Component** (`distribution-day.component.ts`):
```typescript
export class DistributionDay implements OnInit {
  selectedDate = signal<string>(this.todayDate());
  
  exportUrl = computed(() =>
    `${environment.apiUrl}/exports/distribution/${this.selectedDate()}`
  );

  exportFilename = computed(() =>
    `distribution-${this.selectedDate()}.xlsx`
  );
}
```

### 5. Daily Report

**Daily Report Component** (`daily-report.component.ts`):
```typescript
export class DailyReport implements OnInit {
  selectedDate = signal<string>(this.todayDate());
  
  exportUrl = computed(() =>
    `${environment.apiUrl}/exports/reports/daily/${this.selectedDate()}`
  );

  exportFilename = computed(() =>
    `daily-report-${this.selectedDate()}.xlsx`
  );
}
```

### 6. Period Report

Already implemented. See `period-report.component.ts` for reference.

---

## Backend API Contract

### Export Endpoints

```
GET /api/exports/beneficiaries?search=name&locationId=x
GET /api/exports/donations?startDate=2025-03-01&endDate=2025-03-31
GET /api/exports/expenses?startDate=2025-03-01&endDate=2025-03-31&category=FOOD
GET /api/exports/distribution/:date
GET /api/exports/reports/daily/:date
GET /api/exports/reports/period?startDate=2025-03-01&endDate=2025-03-31
```

All endpoints:
- Return: `Content-Type: application/vnd.openxmlformats-officedocument.spreadsheetml.sheet`
- Return: Blob (binary Excel file)
- Status: 200 OK on success
- Status: 400 Bad Request on invalid parameters
- Status: 500 Internal Server Error on server error

---

## Error Handling

The ExportButton component handles errors automatically:

```typescript
// When download fails:
// 1. Toast notification: "فشل التصدير. حاول مرة أخرى."
// 2. Console error logged
// 3. Button reverts to normal state
// 4. User can retry
```

For custom error handling:

```typescript
this.exportService.downloadFile(url, filename).subscribe({
  next: (blob) => {
    this.exportService.triggerDownload(blob, filename);
  },
  error: (error) => {
    // Custom error handling
    if (error.status === 400) {
      this.toastService.error('Invalid parameters');
    } else if (error.status === 500) {
      this.toastService.error('Server error');
    }
  }
});
```

---

## Best Practices

1. **Always validate date ranges** before triggering export
2. **Compute export URLs** with `computed()` to avoid stale URLs
3. **Use meaningful filenames** that include dates or filters
4. **Show loading states** during large exports
5. **Handle network errors** gracefully
6. **Test export with various filters** to ensure correct data
7. **Display success feedback** to user after export
8. **Disable export button** when parameters are invalid

---

## Testing

### Unit Test Example

```typescript
describe('MyComponent with Export', () => {
  let component: MyComponent;
  let fixture: ComponentFixture<MyComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MyComponent, ExportButton],
    }).compileComponents();

    fixture = TestBed.createComponent(MyComponent);
    component = fixture.componentInstance;
  });

  it('should have valid export URL', () => {
    component.startDate.set('2025-03-01');
    component.endDate.set('2025-03-31');
    
    expect(component.exportUrl()).toContain('/api/exports');
    expect(component.exportUrl()).toContain('startDate=2025-03-01');
  });

  it('should generate correct filename', () => {
    component.startDate.set('2025-03-01');
    component.endDate.set('2025-03-31');
    
    expect(component.exportFilename()).toBe('report-2025-03-01-2025-03-31.xlsx');
  });
});
```

---

## Troubleshooting

### Export button is disabled
- Check if `apiUrl` is defined
- Verify date range is valid
- Ensure filters are correct

### Download doesn't work
- Check browser console for errors
- Verify CORS is enabled on backend
- Confirm endpoint returns correct Content-Type

### File is corrupted
- Verify backend is returning valid Excel format
- Check Content-Type header
- Ensure blob is not being processed incorrectly

### Export takes too long
- Add pagination to limit data size
- Show progress indicator
- Consider server-side streaming for large files

---

## Future Enhancements

1. CSV export format
2. PDF export format
3. Progress indication for large exports
4. Email export functionality
5. Scheduled export reports
6. Custom template-based exports

---

**Last Updated**: February 17, 2026
