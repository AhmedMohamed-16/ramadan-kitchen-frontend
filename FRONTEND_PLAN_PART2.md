# 🎯 Complete Angular 20 Frontend Implementation Plan
## Ramadan Kitchen Management System

---

## 📋 Table of Contents

1. [Operational UI Architecture](#operational-ui-architecture)
2. [Technology Stack & Standards](#technology-stack--standards)
3. [Step-by-Step Implementation Prompts](#step-by-step-implementation-prompts)
4. [What NOT to Build](#what-not-to-build)

---

## 🏗️ Operational UI Architecture

### Screen Overview

```
┌─────────────────────────────────────────────┐
│ Shell (Side Navigation)                     │
├─────────────────────────────────────────────┤
│                                             │
│  1. Dashboard (Simple Stats)                │
│  2. Beneficiaries (CRUD + Search)           │
│  3. Distribution (★ MAIN SCREEN)            │
│  4. Expenses                                │
│  5. Reports                                 │
│  6. Settings                                │
│                                             │
└─────────────────────────────────────────────┘
```

### Screen Priority Order

1. **🔥 Distribution Day Screen** (80% of daily usage)
2. Beneficiaries Management (20% setup/maintenance)
3. Expenses (10% daily)
4. Reports (5% weekly)
5. Dashboard (5% quick glance)

### Mobile-First Design Principles

```
✅ Single column layouts
✅ Large touch targets (min 44px)
✅ Bottom action buttons
✅ Search-first navigation
✅ Minimal form fields per screen
✅ Inline editing where possible
✅ Swipe actions for quick tasks
✅ Loading states on buttons
✅ Toast notifications (not dialogs)
```

---

## 🛠️ Technology Stack & Standards

### Core Dependencies

```json
{
  "angular": "^20.0.0",
  "@angular/material": "^20.0.0",
  "tailwindcss": "^4.0.0",
  "date-fns": "^4.0.0",
  "rxjs": "^7.8.0"
}
```

### Architecture Rules

```
✅ Standalone components (no NgModules)
✅ Signals for local state
✅ Services for shared state
✅ RxJS for async operations
✅ TypeScript strict mode
✅ Mobile-first responsive design
✅ Angular Material for UI components
✅ TailwindCSS for custom styling

❌ No NgRx
❌ No complex state machines
❌ No class components
❌ No heavy animations
❌ No unnecessary abstractions
```

### Project Structure

```
src/
  app/
    core/
      guards/
      interceptors/
      services/
        auth.service.ts
        api.service.ts
    shared/
      components/
        loading-button/
        search-bar/
        status-badge/
      models/
      pipes/
      validators/
    features/
      beneficiaries/
      distribution/    ← MOST IMPORTANT
      expenses/
      reports/
      auth/
    app.component.ts
    app.routes.ts
```

---

## 📝 Step-by-Step Implementation Prompts

---

### **PROMPT 1: Project Setup & Core Infrastructure**

```markdown
You are building an Angular 20 frontend for a Ramadan Kitchen Management System.

BACKEND API BASE: http://localhost:3000/api

REQUIREMENTS:
1. Create Angular 20 standalone project with:
   - Strict TypeScript
   - Angular Material 20
   - TailwindCSS 4
   - date-fns for date handling

2. Setup core services:
   - AuthService (JWT storage, login, logout)
   - ApiService (HTTP interceptor for auth tokens)
   - ToastService (simple notification system)

3. Create authentication:
   - Login screen (email + password)
   - JWT token storage (localStorage)
   - HTTP interceptor to add Authorization header
   - Auth guard for protected routes

4. Create shell layout:
   - Side navigation (collapsible on mobile)
   - Top bar with user info
   - Responsive (mobile-first)
   - Navigation items:
     * Dashboard
     * Beneficiaries
     * Distribution
     * Expenses
     * Reports

5. Setup routing structure:
   - Lazy-loaded feature modules
   - Auth guard on protected routes
   - Default redirect to /distribution

API ENDPOINTS TO INTEGRATE:
POST /api/auth/login
  Body: { email, password }
  Returns: { token, user: { id, fullName, role } }

DESIGN RULES:
- Mobile-first (320px min width)
- Large touch targets (44px min)
- Bottom navigation on mobile
- Material Design 3 principles

OUTPUT:
- Full project structure
- Working authentication flow
- Protected shell layout
- Routing configuration
```

---

### **PROMPT 2: Beneficiaries List & Search**

```markdown
You are implementing the Beneficiaries management screen.

CONTEXT:
This screen is used by admins and distributors to manage beneficiary records.
Users need to quickly search by name or phone.

REQUIREMENTS:

1. Create beneficiaries list component:
   - Search bar at top (sticky)
   - Debounced search (300ms)
   - Filter chips: Location, Need Level, Active/Inactive
   - Pagination (20 per page)
   - Card-based layout on mobile
   - Table layout on desktop

2. Search functionality:
   - Real-time search by name OR phone
   - Case-insensitive
   - Clear button in search field

3. Display fields:
   - Full name
   - Phone (clickable to call)
   - Location badge
   - Need level badge (color-coded: URGENT=red, HIGH=orange, MEDIUM=yellow, LOW=green)
   - Number of children
   - Active status toggle

4. Actions per beneficiary:
   - View/Edit button
   - Quick toggle active/inactive
   - View schedule (shows eligibility days)

5. Floating action button (FAB):
   - Bottom right
   - Opens "Add Beneficiary" modal

API ENDPOINTS:
GET /api/beneficiaries?page=1&limit=20&search=ahmed&locationId=x&needLevel=HIGH&isActive=true
GET /api/beneficiaries/:id

DESIGN:
- Mobile: Card layout, 1 column
- Desktop: Table with 3-4 columns
- Search bar always visible (sticky)
- Loading skeleton on search
- Empty state with illustration

STATE MANAGEMENT:
- Use signals for:
  * searchTerm
  * filters (location, needLevel, isActive)
  * currentPage
  * beneficiaries list
  * loading state

PERFORMANCE:
- Debounce search input (300ms)
- Cancel previous search requests
- Show loading state in button
- Optimistic toggle for active/inactive

OUTPUT:
- List component with search
- Filter chips
- Pagination
- Responsive design
```

---

### **PROMPT 3: Beneficiary Form (Create/Edit)**

```markdown
You are implementing the Add/Edit Beneficiary form.

CONTEXT:
This modal/dialog is used to create new beneficiaries or edit existing ones.
Form should be simple and fast to fill out.

REQUIREMENTS:

1. Create beneficiary form component:
   - Modal/Dialog on desktop
   - Full screen on mobile
   - Reactive form with validation

2. Form fields:
   - Full Name (required, max 100 chars)
   - Phone (required, format validation)
   - Location (dropdown, required)
   - Number of Children (number input, min 0)
   - Need Level (dropdown: LOW, MEDIUM, HIGH, URGENT)
   - Max Meals Per Day (number input, 1-10)

3. Validation:
   - Show errors on blur or submit
   - Disable submit until valid
   - Phone format: +20XXXXXXXXXX or similar

4. Actions:
   - Save button (shows loading state)
   - Cancel button
   - On save: POST or PATCH, then close modal

API ENDPOINTS:
POST /api/beneficiaries
  Body: { fullName, phone, numberOfChildren, needLevel, maxMealsPerDay, locationId }

PATCH /api/beneficiaries/:id
  Body: same as POST

GET /api/locations (for dropdown)

DESIGN:
- Single column layout
- Large input fields (56px height)
- Bottom action bar (Save/Cancel)
- Auto-focus first field
- Show validation errors inline

STATE:
- Use signals for form state
- loading signal for submit button

PERFORMANCE:
- Optimistic update on save
- Show toast on success/error
- Close modal automatically on success

OUTPUT:
- Form component with validation
- Create and Edit modes
- Error handling
- Success feedback
```

---

### **PROMPT 4: Eligibility Schedule Editor**

```markdown
You are implementing the Schedule Editor for beneficiaries.

CONTEXT:
Admins/distributors need to set which days a beneficiary can receive meals.
This should be a simple day-of-week selector.

REQUIREMENTS:

1. Create schedule editor component:
   - Accessed from beneficiary details
   - Shows current schedule
   - Toggle days of week

2. Day selector:
   - 7 buttons/chips (Sun, Mon, Tue, Wed, Thu, Fri, Sat)
   - Toggle on/off (active state)
   - Visual indication of selected days
   - Mobile: Stack vertically or 2 columns
   - Desktop: Horizontal row

3. Display:
   - Large touch targets (min 56px)
   - Clear selected vs unselected state
   - Color coding (selected = primary color)

4. Actions:
   - Save button (bottom)
   - Shows loading state
   - Optimistic update

API ENDPOINTS:
GET /api/beneficiaries/:id/schedule
  Returns: { beneficiaryId, days: [0, 2, 4] }

PUT /api/beneficiaries/:id/schedule
  Body: { days: [0, 2, 4] }

DESIGN:
- Day buttons: Large, rounded
- Selected: Primary color background
- Unselected: Gray outline
- Mobile-first layout
- Bottom save button (sticky)

STATE:
- selectedDays signal (array of numbers 0-6)
- loading signal

VALIDATION:
- Must select at least 1 day
- Disable save if no days selected

OUTPUT:
- Schedule editor component
- Day toggle buttons
- Save functionality
- Visual feedback
```

---

### **PROMPT 5: Distribution Day Screen (CRITICAL - MAIN SCREEN)**

```markdown
You are implementing the MOST IMPORTANT screen in the system: Distribution Day.

CONTEXT:
This screen is used by distributors in the field during meal distribution.
It must be:
- EXTREMELY fast to use
- Search-first design
- Minimal clicks to mark delivery
- Mobile-optimized (phone usage)

REQUIREMENTS:

1. Screen layout:
   - Date selector at top (default: today)
   - "Initialize Distribution" button (if not initialized)
   - Search bar (always visible, large, prominent)
   - Filter chips: Location, Need Level, Status
   - List of allocations (infinite scroll or pagination)
   - Summary stats at bottom (sticky)

2. Initialize flow:
   - Check if distribution exists for date
   - If not: Show "Initialize" button (large, prominent)
   - On click: POST /api/distribution/:date/init
   - Shows loading state
   - Auto-loads allocations after init

3. Search functionality:
   - Large search bar at top
   - Placeholder: "Search by name or phone..."
   - Debounced (300ms)
   - Clear button
   - Auto-focus on page load

4. Allocation card design (MOBILE-FIRST):
   - Large card (min 80px height)
   - Touch-optimized
   - Shows:
     * Beneficiary name (large text)
     * Phone number (clickable)
     * Need level badge
     * Location badge
     * Meals planned (e.g., "3 meals")
     * Status indicator (pending/delivered/absent)
   - Actions:
     * Quick "Mark Delivered" button (large, green)
     * "Mark Absent" button (gray)
     * Tap card → open details modal

5. Quick update modal:
   - Opens when card tapped
   - Shows beneficiary info
   - Toggle: Received (Yes/No)
   - Number input: Meals delivered (0-10)
   - Text area: Notes (optional)
   - Bottom buttons: Save / Cancel
   - On save: PATCH /api/distribution/allocation/:id

6. Status indicators:
   - Pending: Gray border
   - Delivered: Green border + checkmark
   - Absent: Red border + X icon

7. Summary bar (sticky bottom):
   - Total allocations
   - Delivered count
   - Pending count
   - Absent count

8. Extra meals button:
   - FAB (bottom right)
   - Opens extra meals workflow
   - Icon: "+"

API ENDPOINTS:
POST /api/distribution/:date/init
  Body: { notes?: string }
  Returns: distribution day with allocations

GET /api/distribution/:date?search=ahmed&locationId=x
  Returns: { distributionDay, allocations: [...] }

PATCH /api/distribution/allocation/:id
  Body: { received: true, mealsDelivered: 3, notes?: string }

GET /api/distribution/:date/summary
  Returns: { plannedMeals, deliveredMeals, deliveredCount, absentCount, ... }

DESIGN PRIORITIES:
1. Search bar: Large (56px), prominent, always visible
2. Cards: Large touch targets (min 80px height)
3. Quick actions: One tap to mark delivered
4. Minimal navigation: Everything on one screen
5. Bottom summary: Always visible (sticky)
6. Loading states: On buttons, not full screen
7. Optimistic updates: Update UI immediately

STATE MANAGEMENT:
- date signal (default: today)
- allocations signal (array)
- searchTerm signal
- filters signal (location, needLevel)
- summary signal
- loading signal
- Use service to share state if needed

PERFORMANCE:
- Debounce search (300ms)
- Optimistic UI updates
- Show loading on buttons only
- Virtual scrolling if >100 allocations

MOBILE UX:
- Large text (16px min)
- High contrast colors
- Touch targets 44px min
- Bottom action buttons
- Swipe gestures (optional: swipe right = delivered, left = absent)

OUTPUT:
- Complete distribution screen
- Search functionality
- Quick update modal
- Summary bar
- Initialization flow
- Mobile-optimized design
```

---

### **PROMPT 6: Extra Meals Workflow**

```markdown
You are implementing the Extra Meals workflow.

CONTEXT:
During distribution, extra meals may remain.
Distributors need to quickly assign these to existing beneficiaries or new families.

REQUIREMENTS:

1. Entry point:
   - FAB (floating action button) on distribution screen
   - Opens extra meals modal

2. Extra meals modal:
   - Two tabs:
     * "Existing Beneficiary"
     * "New Family"

3. Tab 1: Existing Beneficiary
   - Search bar (autocomplete)
   - Search by name or phone
   - Shows matching beneficiaries
   - Select beneficiary
   - Number input: Meals given
   - Text area: Notes (optional)
   - Save button

4. Tab 2: New Family
   - Quick form:
     * Full name (required)
     * Phone (optional)
     * Location (dropdown, required)
     * Number of children (default: 0)
     * Need level (default: MEDIUM)
     * Max meals per day (default: 1)
     * Meals given TODAY (required)
     * Notes (optional)
   - Save button (creates beneficiary + extra distribution)

5. Actions:
   - Save: POST to API
   - Shows loading state
   - Close modal on success
   - Show toast notification
   - Refresh distribution summary

API ENDPOINTS:
POST /api/distribution/:date/extra
  Body: { beneficiaryId, mealsGiven, notes? }

POST /api/distribution/:date/extra/new-beneficiary
  Body: {
    beneficiary: { fullName, phone?, numberOfChildren, needLevel, maxMealsPerDay, locationId },
    mealsGiven,
    notes?
  }

GET /api/beneficiaries?search=ahmed (for autocomplete)

DESIGN:
- Modal: Full screen on mobile
- Tabs: Large, easy to switch
- Form fields: Large (56px)
- Bottom save button (sticky)
- Auto-focus first field

STATE:
- activeTab signal (0 or 1)
- selectedBeneficiary signal
- formData signal
- loading signal

PERFORMANCE:
- Debounced search (300ms)
- Optimistic update
- Close modal on success

OUTPUT:
- Extra meals modal
- Two-tab interface
- Existing beneficiary flow
- New family flow
- Success feedback
```

---

### **PROMPT 7: Expenses Management**

```markdown
You are implementing the Expenses management screen.

CONTEXT:
Accountants and admins record daily expenses.
Simple CRUD with filtering by date and category.

REQUIREMENTS:

1. Expenses list:
   - Date range picker at top
   - Category filter (chips)
   - Table/card layout (responsive)
   - Pagination (20 per page)

2. Display fields:
   - Date
   - Name
   - Category (badge with color)
   - Amount (large, formatted)
   - Description (truncated)

3. Actions:
   - Add Expense button (top right)
   - Edit button per expense
   - Delete button per expense (admin only)
   - Export button (top right)

4. Add/Edit form:
   - Modal/dialog
   - Fields:
     * Date (date picker)
     * Name (required)
     * Category (dropdown: FOOD, TRANSPORT, UTILITIES, SUPPLIES, MAINTENANCE, OTHER)
     * Amount (number, required, min 0)
     * Description (textarea, optional)
   - Save/Cancel buttons

5. Export action:
   - Export button triggers download
   - Respects current filters (date range, category)
   - Downloads Excel file

API ENDPOINTS:
GET /api/expenses?page=1&limit=20&category=FOOD&startDate=2025-03-01&endDate=2025-03-31

POST /api/expenses
  Body: { name, description?, amount, category, date }

PATCH /api/expenses/:id
  Body: same as POST

DELETE /api/expenses/:id

GET /api/exports/expenses?startDate=2025-03-01&endDate=2025-03-31
  Returns: Excel file download

DESIGN:
- Mobile: Card layout
- Desktop: Table
- Date range: Easy to select common ranges (Today, This Week, This Month)
- Category chips: Color-coded
- Amount: Large, bold

STATE:
- expenses signal
- dateRange signal
- categoryFilter signal
- currentPage signal
- loading signal

OUTPUT:
- Expenses list with filters
- Add/Edit form modal
- Delete confirmation
- Export functionality
```

---

### **PROMPT 8: Daily Report View**

```markdown
You are implementing the Daily Report screen.

CONTEXT:
Users view daily report for any date showing financial and distribution stats.

REQUIREMENTS:

1. Screen layout:
   - Date picker at top (default: today)
   - Load report button (or auto-load on date change)
   - Report sections (cards):
     * Financial Summary
     * Distribution Summary
     * Beneficiaries Served (list)

2. Financial Summary card:
   - Total Donations (large number, green)
   - Total Expenses (large number, red)
   - Net Balance (large number, blue/green if positive, red if negative)
   - Donation count
   - Expense count

3. Distribution Summary card:
   - Planned Meals
   - Delivered Meals
   - Extra Meals
   - Total Meals Served (large, bold)
   - Delivered count
   - Absent count

4. Beneficiaries Served section:
   - Two tabs: "Scheduled" and "Extra"
   - List of beneficiaries with:
     * Name
     * Phone
     * Meals delivered/given
     * Location
   - Simple list (read-only)

5. Actions:
   - Export button (top right)
   - Downloads daily report Excel
   - Trigger manual report generation (admin only)

API ENDPOINTS:
GET /api/reports/daily/:date
  Returns: {
    date,
    financial: { totalDonations, totalExpenses, netBalance, donationCount, expenseCount },
    distribution: { plannedMeals, deliveredMeals, extraMealsCount, totalMealsServed, ... },
    beneficiariesServed: { scheduled: [...], extra: [...], totalCount }
  }

GET /api/exports/reports/daily/:date
  Returns: Excel file download

POST /api/reports/daily/:date/run (admin only)
  Triggers manual report generation

DESIGN:
- Cards with clear sections
- Large numbers (24px+)
- Color-coded stats (green = positive, red = negative)
- Mobile: Stack vertically
- Desktop: 2-column grid

STATE:
- selectedDate signal
- reportData signal
- loading signal

OUTPUT:
- Daily report view
- Date selector
- Summary cards
- Beneficiaries list
- Export action
```

---

### **PROMPT 9: Period Report View**

```markdown
You are implementing the Period Report screen.

CONTEXT:
Admins and accountants view summary for a date range (weekly/monthly).

REQUIREMENTS:

1. Screen layout:
   - Date range picker (start/end dates)
   - Quick range buttons: This Week, This Month, Last Month, Custom
   - Load report button
   - Report sections (cards):
     * Financial Summary
     * Distribution Statistics
     * Top Beneficiaries

2. Financial Summary card:
   - Total Donations
   - Total Expenses
   - Remaining Balance (large, color-coded)
   - Donation count
   - Expense count

3. Distribution Statistics card:
   - Total Distribution Days
   - Total Planned Meals
   - Total Delivered Meals
   - Total Extra Meals
   - Total Meals Served (large, bold)
   - Unique beneficiaries served

4. Top Beneficiaries table:
   - Shows top 10 beneficiaries by total meals
   - Columns: Name, Phone, Times Served, Total Meals
   - Sortable

5. Actions:
   - Export button (downloads Excel)
   - Date range must be validated (start <= end)

API ENDPOINTS:
GET /api/reports/period?startDate=2025-03-01&endDate=2025-03-31
  Returns: {
    period: { startDate, endDate },
    financialSummary: { totalDonations, totalExpenses, remainingBalance, ... },
    distributionStatistics: { totalDistributionDays, totalPlannedMeals, ... },
    beneficiaryActivity: { uniqueBeneficiariesServed, topBeneficiaries: [...] }
  }

GET /api/exports/reports/period?startDate=2025-03-01&endDate=2025-03-31
  Returns: Excel file download

DESIGN:
- Date range: Prominent at top
- Quick range buttons: Large, easy to tap
- Cards: Clear sections
- Large numbers (24px+)
- Top beneficiaries: Table or cards (responsive)

STATE:
- dateRange signal (start, end)
- reportData signal
- loading signal

VALIDATION:
- Start date <= End date
- Show error if invalid range

OUTPUT:
- Period report view
- Date range selector
- Summary cards
- Top beneficiaries table
- Export action
```

---

### **PROMPT 10: Export Actions Integration**

```markdown
You are implementing Excel export functionality across the app.

CONTEXT:
Users can export data to Excel from various screens.
This should be a simple download action.

REQUIREMENTS:

1. Export button component:
   - Reusable button
   - Shows "Export to Excel" or just icon
   - Shows loading state during download
   - Triggers file download

2. Integration points:
   - Beneficiaries list → Export filtered beneficiaries
   - Expenses list → Export filtered expenses
   - Distribution screen → Export daily distribution
   - Daily report → Export daily report Excel
   - Period report → Export period report Excel

3. Download handling:
   - Use HttpClient to get file
   - responseType: 'blob'
   - Create download link dynamically
   - Trigger download
   - Clean up blob URL

4. Loading states:
   - Show spinner on button
   - Disable button during download
   - Show toast on success/error

5. Error handling:
   - Network error → show toast
   - Server error → show toast
   - Download blocked → show instructions

API ENDPOINTS:
All return Excel file (blob):

GET /api/exports/donations?startDate=x&endDate=y
GET /api/exports/expenses?startDate=x&endDate=y
GET /api/exports/distribution/:date
GET /api/exports/reports/daily/:date
GET /api/exports/reports/period?startDate=x&endDate=y

IMPLEMENTATION:
```typescript
// Example service method
exportToExcel(url: string): Observable<Blob> {
  return this.http.get(url, { responseType: 'blob' });
}

// Example component usage
downloadExcel() {
  this.loading.set(true);
  this.exportService.exportToExcel(this.apiUrl).subscribe({
    next: (blob) => {
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = this.filename;
      a.click();
      window.URL.revokeObjectURL(url);
      this.loading.set(false);
      this.toast.success('Export downloaded');
    },
    error: () => {
      this.loading.set(false);
      this.toast.error('Export failed');
    }
  });
}
```

OUTPUT:
- Reusable export button component
- Export service
- Integration in all screens
- Loading states
- Error handling
```

---

### **PROMPT 11: Dashboard (Simple Stats)**

```markdown
You are implementing a simple dashboard screen.

CONTEXT:
Landing page showing quick stats. NOT a complex analytics dashboard.

REQUIREMENTS:

1. Screen layout:
   - Date selector (default: today)
   - 4-6 stat cards
   - Quick action buttons
   - Recent activity feed (optional)

2. Stat cards:
   - Today's Donations (amount + count)
   - Today's Expenses (amount + count)
   - Net Balance
   - Distribution Status (initialized or not)
   - Meals Served Today
   - Active Beneficiaries Count

3. Quick actions:
   - Go to Distribution (large button)
   - View Today's Report
   - Add Expense

4. Design:
   - Large numbers (32px+)
   - Color-coded (green/red/blue)
   - Mobile: 1 column
   - Desktop: 2-3 columns
   - Minimal text

API ENDPOINTS:
GET /api/reports/daily/:date (reuse for stats)
GET /api/beneficiaries?isActive=true (for count)

DESIGN:
- Card-based layout
- Large, clear numbers
- Icons for each stat
- Minimal text
- Quick action buttons prominent

STATE:
- selectedDate signal
- stats signal
- loading signal

OUTPUT:
- Simple dashboard
- Stat cards
- Quick actions
- Loading states
```

---

### **PROMPT 12: Shared Components Library**

```markdown
You are creating reusable shared components for the app.

CONTEXT:
Create a library of common UI components used across screens.

REQUIREMENTS:

1. LoadingButton component:
   - Input: loading (boolean)
   - Shows spinner when loading
   - Disables button when loading
   - Keeps button size consistent

2. SearchBar component:
   - Input: placeholder, debounceTime (default 300ms)
   - Output: searchTerm (EventEmitter)
   - Large input (56px height)
   - Clear button (X icon)
   - Magnifying glass icon
   - Debounced output

3. StatusBadge component:
   - Input: status (string), type (needLevel, paymentMethod, etc.)
   - Color-coded based on type
   - Rounded badge
   - Examples:
     * needLevel: URGENT=red, HIGH=orange, MEDIUM=yellow, LOW=green
     * status: delivered=green, pending=gray, absent=red

4. FilterChips component:
   - Input: options (array), selected (array)
   - Output: selectionChange (EventEmitter)
   - Chip-based multi-select
   - Clear all button

5. ConfirmDialog component:
   - Input: title, message
   - Output: confirmed (EventEmitter)
   - Simple yes/no dialog
   - Material Dialog

6. DateRangePicker component:
   - Input: startDate, endDate
   - Output: rangeChange (EventEmitter)
   - Quick range buttons (Today, This Week, This Month)
   - Custom date picker

7. EmptyState component:
   - Input: message, icon
   - Shows illustration + message
   - Action button (optional)

8. Pagination component:
   - Input: currentPage, totalPages
   - Output: pageChange (EventEmitter)
   - Previous/Next buttons
   - Page numbers (responsive)

OUTPUT:
- All shared components
- Consistent styling
- Mobile-optimized
- Reusable across app
```

---

### **PROMPT 13: Services & State Management**

```markdown
You are implementing core services for the app.

CONTEXT:
Services handle API calls and shared state.
NO NgRx. Use simple service-based state with signals where needed.

REQUIREMENTS:

1. ApiService:
   - Base HTTP service
   - Handles all API calls
   - Methods: get, post, patch, delete
   - Error handling
   - Loading states

2. AuthService:
   - Login/logout
   - Token storage (localStorage)
   - Current user state (signal)
   - Role-based checks (isAdmin, isAccountant, isDistributor)

3. BeneficiaryService:
   - CRUD operations
   - Search/filter
   - Schedule management
   - Cache recent searches (optional)

4. DistributionService:
   - Initialize distribution
   - Get allocations
   - Update allocation
   - Get summary
   - Current date state (signal)
   - Current allocations state (signal)

5. ExpenseService:
   - CRUD operations
   - Filter by date/category
   - Export

6. ReportService:
   - Get daily report
   - Get period report
   - Trigger manual generation

7. ExportService:
   - Download Excel files
   - Handle blob responses

8. ToastService:
   - Success/error/info notifications
   - Queue notifications
   - Auto-dismiss

STATE MANAGEMENT RULES:
- Use signals for local component state
- Use services for shared state (if needed)
- Keep it simple: no complex state machines
- Use RxJS for async operations
- BehaviorSubject for shared streams (if needed)

ERROR HANDLING:
- Catch HTTP errors in interceptor
- Show toast notifications
- Log errors to console (dev mode)
- User-friendly error messages

OUTPUT:
- All core services
- Type-safe API calls
- Error handling
- Loading states
```

---

### **PROMPT 14: Responsive Design & Mobile Optimization**

```markdown
You are ensuring the app is fully responsive and mobile-optimized.

CONTEXT:
Distribution screen will be used on phones in the field.
All screens must work well on mobile.

REQUIREMENTS:

1. Breakpoints (TailwindCSS):
   - sm: 640px
   - md: 768px
   - lg: 1024px
   - xl: 1280px

2. Mobile-first approach:
   - Design for 320px width first
   - Progressive enhancement for larger screens

3. Touch optimization:
   - Minimum touch target: 44x44px
   - Spacing between touch targets: 8px min
   - Large buttons (56px height)
   - Large form inputs (56px height)

4. Layout patterns:
   - Mobile: Single column, stack vertically
   - Tablet: 2 columns where appropriate
   - Desktop: 3+ columns, sidebar navigation

5. Navigation:
   - Mobile: Bottom navigation or hamburger menu
   - Desktop: Side navigation always visible

6. Modals/Dialogs:
   - Mobile: Full-screen takeover
   - Desktop: Centered dialog (max-width 600px)

7. Tables:
   - Mobile: Card layout (stack vertically)
   - Desktop: Table layout

8. Forms:
   - Mobile: Full width, stack vertically
   - Desktop: 2-column layout (if appropriate)

9. Typography:
   - Mobile: 16px base (avoid zoom on focus)
   - Headings: Scale appropriately
   - Large touch targets for links

10. Performance:
    - Lazy load images
    - Infinite scroll or pagination
    - Debounce search inputs
    - Optimize bundle size

TESTING:
- Test on real devices (Android/iOS)
- Test on Chrome DevTools mobile emulation
- Test with touch events
- Test with slow 3G network

OUTPUT:
- Fully responsive layouts
- Mobile-optimized components
- Touch-friendly interactions
- Fast performance on mobile
```

---

### **PROMPT 15: Error Handling & User Feedback**

```markdown
You are implementing comprehensive error handling and user feedback.

CONTEXT:
Users need clear feedback on actions and errors.

REQUIREMENTS:

1. Toast notifications:
   - Success: Green, checkmark icon, 3s duration
   - Error: Red, X icon, 5s duration
   - Info: Blue, info icon, 3s duration
   - Position: Top right on desktop, top center on mobile

2. Loading states:
   - Button loading: Spinner in button, keep size
   - Page loading: Skeleton loaders (not full-page spinner)
   - Search loading: Inline spinner in search bar

3. Error messages:
   - User-friendly messages (not technical)
   - Examples:
     * "Failed to load beneficiaries. Please try again."
     * "Network error. Check your connection."
     * "Invalid phone number format."

4. Validation feedback:
   - Show on blur or submit
   - Inline error messages (below field)
   - Red border on invalid fields
   - Clear on valid input

5. Confirmation dialogs:
   - For destructive actions (delete)
   - Simple yes/no
   - Clear consequences

6. Empty states:
   - Show when no data
   - Helpful message + illustration
   - Call-to-action button

7. Network error handling:
   - Retry button
   - Offline indicator
   - Queue actions (if offline sync)

8. Optimistic updates:
   - Update UI immediately
   - Revert on error
   - Show error toast on failure

OUTPUT:
- Toast service
- Error handling utilities
- Loading components
- Validation feedback
- Confirmation dialogs
- Empty states
```

---

## 🚫 What NOT to Build

### ❌ Avoid These Features

```
1. Complex Dashboards
   ❌ No charts/graphs
   ❌ No analytics dashboards
   ❌ No data visualizations
   ✅ Simple stat cards only

2. Heavy State Management
   ❌ No NgRx
   ❌ No Akita
   ❌ No complex state machines
   ✅ Simple service-based state with signals

3. Offline Functionality (unless basic)
   ❌ No service workers (initially)
   ❌ No IndexedDB caching
   ❌ No complex offline sync
   ✅ Basic network error handling

4. Heavy Animations
   ❌ No complex page transitions
   ❌ No heavy animations
   ✅ Simple CSS transitions only

5. Advanced Features
   ❌ No real-time updates (websockets)
   ❌ No push notifications
   ❌ No PWA features (initially)
   ❌ No camera integration
   ❌ No geolocation

6. Over-Engineering
   ❌ No unnecessary abstractions
   ❌ No complex design patterns
   ❌ No premature optimization
   ✅ Simple, clear, maintainable code
```

---

## 🎯 Implementation Order

### Phase 1: Foundation (Prompts 1, 12, 13)
- Setup project
- Core services
- Shared components

### Phase 2: Distribution (Prompts 5, 6)
- Distribution screen ← PRIORITY
- Extra meals workflow

### Phase 3: Data Management (Prompts 2, 3, 4, 7)
- Beneficiaries
- Schedule editor
- Expenses

### Phase 4: Reports (Prompts 8, 9, 10, 11)
- Daily report
- Period report
- Exports
- Dashboard

### Phase 5: Polish (Prompts 14, 15)
- Responsive design
- Error handling
- User feedback

---

## 📊 Success Metrics

### Performance
- First load: < 3s
- Search response: < 300ms
- Page transitions: < 100ms

### Usability
- Mark delivery: 1 tap (from search)
- Search beneficiary: < 5s
- Add expense: < 30s

### Mobile
- Works on 320px width
- Touch targets ≥ 44px
- Readable on phone

---

## 🎨 Design System Quick Reference

### Colors
```css
Primary: #2563eb (blue)
Success: #10b981 (green)
Warning: #f59e0b (orange)
Danger: #ef4444 (red)
Gray: #6b7280
```

### Typography
```css
Display: 32px, bold
Heading: 24px, semi-bold
Body: 16px, regular
Small: 14px, regular
```

### Spacing
```css
xs: 4px
sm: 8px
md: 16px
lg: 24px
xl: 32px
```

### Touch Targets
```css
Minimum: 44x44px
Button height: 56px
Input height: 56px
```

---

## ✅ Final Checklist

Before considering the frontend complete:

- [ ] Authentication working
- [ ] Distribution screen fully functional
- [ ] Search is fast (< 300ms)
- [ ] Mobile responsive (320px+)
- [ ] Touch targets ≥ 44px
- [ ] Loading states on all actions
- [ ] Error handling with user-friendly messages
- [ ] Toast notifications working
- [ ] All CRUD operations functional
- [ ] Exports downloading correctly
- [ ] Beneficiary schedule editor working
- [ ] Extra meals workflow complete
- [ ] Reports displaying correctly
- [ ] No console errors
- [ ] Tested on real mobile device

---

**END OF PROMPT PLAN**

This plan provides 15 step-by-step prompts that can be used sequentially to build the complete Angular 20 frontend. Each prompt is self-contained with clear requirements, API endpoints, design rules, and expected outputs.