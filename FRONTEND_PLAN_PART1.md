# Angular 20 Frontend Implementation Plan
## Ramadan Kitchen Management System

---

## 1️⃣ Frontend Architecture Plan

### Folder Structure
```
src/
├── app/
│   ├── core/
│   │   ├── guards/
│   │   │   ├── auth.guard.ts
│   │   │   └── role.guard.ts
│   │   ├── interceptors/
│   │   │   ├── auth.interceptor.ts
│   │   │   └── error.interceptor.ts
│   │   ├── services/
│   │   │   ├── auth.service.ts
│   │   │   ├── api.service.ts
│   │   │   └── storage.service.ts
│   │   └── models/
│   │       ├── user.model.ts
│   │       ├── api-response.model.ts
│   │       └── pagination.model.ts
│   ├── shared/
│   │   ├── components/
│   │   │   ├── table/
│   │   │   ├── search-bar/
│   │   │   ├── pagination/
│   │   │   ├── loading-spinner/
│   │   │   ├── confirm-dialog/
│   │   │   └── mobile-header/
│   │   ├── directives/
│   │   └── pipes/
│   ├── features/
│   │   ├── auth/
│   │   │   ├── login/
│   │   │   └── auth.routes.ts
│   │   ├── dashboard/
│   │   │   └── dashboard.routes.ts
│   │   ├── locations/
│   │   │   ├── location-list/
│   │   │   ├── location-form/
│   │   │   └── locations.routes.ts
│   │   ├── donors/
│   │   │   ├── donor-list/
│   │   │   ├── donor-form/
│   │   │   ├── donor-detail/
│   │   │   └── donors.routes.ts
│   │   └── donations/
│   │       ├── donation-list/
│   │       ├── donation-form/
│   │       └── donations.routes.ts
│   ├── layouts/
│   │   ├── main-layout/
│   │   ├── auth-layout/
│   │   └── mobile-nav/
│   ├── app.component.ts
│   ├── app.config.ts
│   └── app.routes.ts
├── assets/
├── environments/
│   ├── environment.ts
│   └── environment.prod.ts
└── styles/
    ├── _variables.scss
    ├── _mixins.scss
    └── styles.scss
```

### Core Modules Strategy
- **No NgModules**: Use standalone components
- **Core services**: Singleton services for auth, API client
- **Lazy loading**: Feature routes loaded on demand
- **Guards**: Route protection by auth + role

### Shared Components Strategy
- **Reusable UI**: Table, pagination, search bar
- **Mobile-first**: Components adapt to small screens
- **Signal-based**: Use signals for reactive state
- **Simple**: No complex state management

### API Service Strategy
- **Single ApiService**: Base HTTP client
- **Feature services**: Extend base for locations/donors/donations
- **Consistent error handling**: Global interceptor
- **Type-safe**: Interfaces for all API responses

### Auth Guard Strategy
- **AuthGuard**: Check if token exists
- **RoleGuard**: Check user role matches required roles
- **Redirect**: Send to login if unauthorized
- **Token storage**: localStorage for persistence

### Role Guard Strategy
```typescript
// Usage in routes
{
  path: 'locations',
  canActivate: [authGuard, roleGuard],
  data: { roles: ['ADMIN'] }
}
```

---

## 2️⃣ UI Layout Strategy

### Admin Layout
- **Sidebar**: Full navigation menu (desktop)
- **Bottom nav**: Tab bar (mobile)
- **Sections**: Dashboard, Locations, Donors, Donations, Users, Reports
- **Full access**: All CRUD operations

### Distributor Layout
- **Limited nav**: Only distribution-related (future phase)
- **Read-only**: For donors/donations in current phase
- **Mobile-optimized**: Primary interface

### Accountant Layout
- **Financial focus**: Donors, Donations, Reports
- **No locations management**: View only
- **Data entry**: Quick donation form

### Mobile Navigation Approach
- **Bottom tab bar**: 4-5 main sections
- **Hamburger menu**: Additional options
- **Floating action button**: Quick create
- **Swipe gestures**: Navigate lists
- **Search-first**: Prominent search bar

---

## 3️⃣ Angular Services Strategy

### API Client Structure
```typescript
// Base API Service
class ApiService {
  get<T>(url, params?)
  post<T>(url, body)
  put<T>(url, body)
  patch<T>(url, body)
  delete<T>(url)
}

// Feature Services extend base
class LocationService {
  getAll()
  getById(id)
  create(data)
  update(id, data)
  delete(id)
}
```

### Interceptor for JWT
```typescript
// AuthInterceptor
- Read token from storage
- Add to Authorization header: Bearer <token>
- Exclude login endpoint
```

### Error Handling Strategy
```typescript
// ErrorInterceptor
- Catch HTTP errors
- 401 → logout + redirect to login
- 403 → show "Access denied"
- 400 → show validation errors
- 500 → show generic error
- Display toast/snackbar
```

### Loading States
```typescript
// Component-level signals
loading = signal(false);

// Global loading (optional)
LoadingService with signal
Show spinner overlay
```

---

## 4️⃣ Step-by-Step Implementation Prompts

---

### **PROMPT 1: Angular Project Bootstrap**

**Goal**: Create Angular 20 project with core structure and dependencies.

**Tasks**:
1. Generate new Angular 20 standalone project
2. Install dependencies:
   - `@angular/material` or `primeng` (choose one simple UI library)
   - `@angular/common/http`
3. Setup folder structure:
   - `core/`, `shared/`, `features/`, `layouts/`
4. Create `environment.ts`:
   ```typescript
   export const environment = {
     production: false,
     apiUrl: 'http://localhost:3000/api'
   };
   ```
5. Setup global styles:
   - Mobile-first breakpoints
   - CSS variables for theming
   - Simple color palette (primary, accent, warn)

**Files to create**:
- `app.config.ts` (standalone app config)
- `app.routes.ts` (empty, will populate later)
- `environments/environment.ts`
- `styles/_variables.scss`

**What NOT to implement**:
- No components yet
- No services yet
- No routing yet

**Expected output**:
- Project runs with `ng serve`
- Blank page displays
- Console has no errors

---

### **PROMPT 2: Core Models & API Foundation**

**Goal**: Create TypeScript models and base API service.

**Tasks**:
1. Create models in `core/models/`:
   ```typescript
   // api-response.model.ts
   export interface ApiResponse<T> {
     success: boolean;
     data: T;
     meta?: PaginationMeta;
   }
   
   export interface PaginationMeta {
     page: number;
     limit: number;
     total: number;
     totalPages: number;
   }
   
   // user.model.ts
   export interface User {
     id: string;
     email: string;
     fullName: string;
     role: 'ADMIN' | 'DISTRIBUTOR' | 'ACCOUNTANT';
     isActive: boolean;
   }
   
   export interface LoginResponse {
     token: string;
     user: User;
   }
   
   // location.model.ts
   export interface Location {
     id: string;
     name: string;
     description?: string;
     createdAt: string;
     updatedAt: string;
   }
   
   // donor.model.ts
   export interface Donor {
     id: string;
     fullName: string;
     phone: string;
     locationId: string;
     location: {
       id: string;
       name: string;
     };
     notes?: string;
     createdAt: string;
   }
   
   // donation.model.ts
   export interface Donation {
     id: string;
     donorId: string;
     donor: {
       id: string;
       fullName: string;
       phone: string;
     };
     amount: number;
     date: string;
     paymentMethod?: 'CASH' | 'BANK_TRANSFER' | 'CHECK' | 'OTHER';
     notes?: string;
   }
   ```

2. Create `core/services/storage.service.ts`:
   ```typescript
   // Simple wrapper for localStorage
   setItem(key, value)
   getItem(key)
   removeItem(key)
   ```

3. Create `core/services/api.service.ts`:
   ```typescript
   // Base HTTP client
   - Inject HttpClient
   - Use environment.apiUrl
   - Generic methods: get, post, put, patch, delete
   - Return typed Observables
   ```

**API endpoints**: None yet

**Files to create**:
- All model files listed above
- `storage.service.ts`
- `api.service.ts`

**What NOT to implement**:
- No interceptors yet
- No actual API calls yet
- No auth logic yet

---

### **PROMPT 3: Authentication System**

**Goal**: Implement login, logout, token management, and auth guard.

**Tasks**:
1. Create `core/services/auth.service.ts`:
   ```typescript
   // Properties (signals)
   currentUser = signal<User | null>(null);
   isAuthenticated = computed(() => !!this.currentUser());
   
   // Methods
   login(email, password): Observable<LoginResponse>
   logout(): void
   getToken(): string | null
   setToken(token: string): void
   loadUserFromToken(): void (decode JWT, set user)
   hasRole(roles: string[]): boolean
   ```

2. Create `core/guards/auth.guard.ts`:
   ```typescript
   // Check if user is authenticated
   - If not, redirect to /login
   - Use authService.isAuthenticated()
   ```

3. Create `core/guards/role.guard.ts`:
   ```typescript
   // Check if user has required role
   - Read roles from route data
   - Use authService.hasRole()
   - If fails, show error + redirect to dashboard
   ```

4. Create `core/interceptors/auth.interceptor.ts`:
   ```typescript
   // Add JWT token to requests
   - Get token from authService
   - Add header: Authorization: Bearer <token>
   - Skip for /auth/login endpoint
   ```

5. Create `core/interceptors/error.interceptor.ts`:
   ```typescript
   // Handle HTTP errors
   - 401 → logout + redirect to login
   - 403 → show "Access denied"
   - Display error message
   ```

6. Register interceptors in `app.config.ts`:
   ```typescript
   provideHttpClient(
     withInterceptors([authInterceptor, errorInterceptor])
   )
   ```

**API endpoint to consume**:
```
POST /api/auth/login
Body: { email: string, password: string }
Response: { success: true, data: { token: string, user: User } }
```

**Files to create**:
- `auth.service.ts`
- `auth.guard.ts`
- `role.guard.ts`
- `auth.interceptor.ts`
- `error.interceptor.ts`

**What NOT to implement**:
- No login UI yet
- No navigation yet

---

### **PROMPT 4: Login Page & Auth Layout**

**Goal**: Create login page with form validation.

**Tasks**:
1. Create `features/auth/login/login.component.ts`:
   ```typescript
   // Standalone component
   // Reactive form with validators
   fields: email (required, email), password (required, min 6)
   
   // Submit handler
   onSubmit() {
     authService.login(email, password).subscribe({
       next: () => router.navigate(['/dashboard']),
       error: (err) => show error message
     })
   }
   
   // Loading state signal
   loading = signal(false);
   ```

2. Create `layouts/auth-layout/auth-layout.component.ts`:
   ```typescript
   // Simple centered card layout
   // Logo at top
   // <router-outlet> for login component
   ```

3. Create `features/auth/auth.routes.ts`:
   ```typescript
   export const authRoutes = [
     {
       path: '',
       component: AuthLayoutComponent,
       children: [
         { path: 'login', component: LoginComponent },
         { path: '', redirectTo: 'login', pathMatch: 'full' }
       ]
     }
   ];
   ```

4. Update `app.routes.ts`:
   ```typescript
   export const routes: Routes = [
     { path: 'auth', loadChildren: () => import('./features/auth/auth.routes') },
     { path: '', redirectTo: '/dashboard', pathMatch: 'full' },
     { path: '**', redirectTo: '/dashboard' }
   ];
   ```

**UI behavior**:
- Mobile-first design
- Full-width form on mobile
- Card centered on desktop
- Show loading spinner on submit
- Display error messages below form
- Enter key submits form

**Validation rules**:
- Email: required, valid email format
- Password: required, min 6 characters

**What NOT to implement**:
- No registration form
- No password reset
- No remember me checkbox

**Expected output**:
- Navigate to `/auth/login`
- Login form displays
- Successful login redirects to dashboard (empty page OK for now)
- Invalid credentials show error

---

### **PROMPT 5: Main Layout & Navigation**

**Goal**: Create responsive layout with role-based navigation.

**Tasks**:
1. Create `layouts/main-layout/main-layout.component.ts`:
   ```typescript
   // Desktop: Sidebar + main content
   // Mobile: Bottom tab bar + hamburger
   // <router-outlet> for feature modules
   
   // Signals
   currentUser = authService.currentUser;
   isMobileView = signal(window.innerWidth < 768);
   
   // Navigation items based on role
   navItems = computed(() => {
     const role = this.currentUser()?.role;
     if (role === 'ADMIN') return adminNavItems;
     if (role === 'ACCOUNTANT') return accountantNavItems;
     if (role === 'DISTRIBUTOR') return distributorNavItems;
     return [];
   });
   
   // Logout method
   logout() {
     authService.logout();
     router.navigate(['/auth/login']);
   }
   ```

2. Create `layouts/mobile-nav/mobile-nav.component.ts`:
   ```typescript
   // Bottom tab bar (mobile only)
   // 4 main tabs: Dashboard, Locations, Donors, Donations
   // Icons + labels
   // Active tab highlighted
   ```

3. Create `features/dashboard/dashboard.component.ts`:
   ```typescript
   // Simple welcome screen
   // Show user name and role
   // Quick stats placeholder (implement later)
   ```

4. Update `app.routes.ts`:
   ```typescript
   export const routes: Routes = [
     { path: 'auth', loadChildren: () => authRoutes },
     {
       path: '',
       component: MainLayoutComponent,
       canActivate: [authGuard],
       children: [
         { path: 'dashboard', component: DashboardComponent },
         { path: 'locations', loadChildren: () => locationRoutes, canActivate: [roleGuard], data: { roles: ['ADMIN'] } },
         { path: 'donors', loadChildren: () => donorRoutes },
         { path: 'donations', loadChildren: () => donationRoutes },
         { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
       ]
     }
   ];
   ```

**Navigation items**:
```typescript
// Admin
- Dashboard
- Locations
- Donors
- Donations
- Users (disable for now)

// Accountant
- Dashboard
- Donors
- Donations

// Distributor
- Dashboard
- Donors (read only)
- Donations (read only)
```

**UI behavior**:
- Desktop: Always show sidebar
- Mobile: Bottom tabs + hamburger for logout
- Active route highlighted
- User info in header/top
- Logout button prominent

**What NOT to implement**:
- No settings page
- No profile page
- No notifications

---

### **PROMPT 6: Shared Components (Table, Search, Pagination)**

**Goal**: Create reusable UI components for list pages.

**Tasks**:
1. Create `shared/components/table/table.component.ts`:
   ```typescript
   // Generic table component
   @Input() columns: TableColumn[] (label, key, type)
   @Input() data: any[]
   @Input() loading: boolean
   @Output() rowClick = new EventEmitter()
   @Output() actionClick = new EventEmitter()
   
   // Mobile: Card view
   // Desktop: Table view
   // Actions column with edit/delete icons
   ```

2. Create `shared/components/search-bar/search-bar.component.ts`:
   ```typescript
   @Input() placeholder: string
   @Output() searchChange = new EventEmitter<string>()
   
   // Debounced input (300ms)
   // Clear button
   // Search icon
   ```

3. Create `shared/components/pagination/pagination.component.ts`:
   ```typescript
   @Input() currentPage: number
   @Input() totalPages: number
   @Input() totalItems: number
   @Output() pageChange = new EventEmitter<number>()
   
   // Previous/Next buttons
   // Page number display
   // Mobile-friendly
   ```

4. Create `shared/components/loading-spinner/loading-spinner.component.ts`:
   ```typescript
   // Simple centered spinner
   // Used in table and forms
   ```

5. Create `shared/components/confirm-dialog/confirm-dialog.component.ts`:
   ```typescript
   // Material Dialog or custom modal
   @Input() title: string
   @Input() message: string
   @Output() confirmed = new EventEmitter<boolean>()
   
   // Yes/No buttons
   // Mobile-friendly
   ```

**UI behavior**:
- All components responsive
- Touch-friendly (44px min tap target)
- Clear visual feedback
- Loading states

**What NOT to implement**:
- No sorting (yet)
- No column filtering
- No export functionality

---

### **PROMPT 7: Locations Module (Full CRUD)**

**Goal**: Implement locations list and form with full CRUD operations.

**Tasks**:
1. Create `features/locations/services/location.service.ts`:
   ```typescript
   getAll(): Observable<ApiResponse<Location[]>>
   getById(id): Observable<ApiResponse<Location>>
   create(data): Observable<ApiResponse<Location>>
   update(id, data): Observable<ApiResponse<Location>>
   delete(id): Observable<ApiResponse<any>>
   ```

2. Create `features/locations/location-list/location-list.component.ts`:
   ```typescript
   // Signals
   locations = signal<Location[]>([]);
   loading = signal(false);
   
   // Load locations on init
   ngOnInit() {
     this.loadLocations();
   }
   
   // Actions
   onEdit(location) → navigate to form
   onDelete(location) → confirm + delete + reload
   onCreate() → navigate to form
   ```

3. Create `features/locations/location-form/location-form.component.ts`:
   ```typescript
   // Reactive form
   fields: name (required), description (optional)
   
   // Mode: create or edit (based on route param)
   isEditMode = signal(false);
   locationId = signal<string | null>(null);
   
   // Load location if edit mode
   ngOnInit() {
     const id = route.params.id;
     if (id) {
       this.isEditMode.set(true);
       this.loadLocation(id);
     }
   }
   
   // Submit
   onSubmit() {
     if (isEditMode) {
       locationService.update(id, form.value);
     } else {
       locationService.create(form.value);
     }
     // Navigate back to list on success
   }
   ```

4. Create `features/locations/locations.routes.ts`:
   ```typescript
   export const locationRoutes = [
     { path: '', component: LocationListComponent },
     { path: 'new', component: LocationFormComponent },
     { path: ':id/edit', component: LocationFormComponent }
   ];
   ```

**API endpoints to consume**:
```
GET    /api/locations
GET    /api/locations/:id
POST   /api/locations
PATCH  /api/locations/:id
DELETE /api/locations/:id
```

**UI behavior**:
- List page:
  - Show all locations in table/cards
  - FAB button to create new (mobile)
  - Edit/Delete actions per row
  - Confirm before delete
- Form page:
  - Show "Create Location" or "Edit Location" title
  - Name field (required)
  - Description field (optional, textarea)
  - Save + Cancel buttons
  - Show validation errors
  - Loading state on submit

**Validation rules**:
- Name: required, max 100 chars
- Description: optional

**Role requirements**:
- Admin only for all operations
- Protected by roleGuard

**What NOT to implement**:
- No search (locations list is small)
- No pagination (locations list is small)

---

### **PROMPT 8: Donors Module (List + Search + Form)**

**Goal**: Implement donors module with search and pagination.

**Tasks**:
1. Create `features/donors/services/donor.service.ts`:
   ```typescript
   getAll(params): Observable<ApiResponse<Donor[]>>
   // params: page, limit, search, locationId
   
   getById(id): Observable<ApiResponse<Donor>>
   create(data): Observable<ApiResponse<Donor>>
   update(id, data): Observable<ApiResponse<Donor>>
   delete(id): Observable<ApiResponse<any>>
   ```

2. Create `features/donors/donor-list/donor-list.component.ts`:
   ```typescript
   // Signals
   donors = signal<Donor[]>([]);
   loading = signal(false);
   currentPage = signal(1);
   totalPages = signal(1);
   searchQuery = signal('');
   
   // Load donors with pagination
   loadDonors() {
     const params = {
       page: this.currentPage(),
       limit: 20,
       search: this.searchQuery()
     };
     donorService.getAll(params).subscribe(...);
   }
   
   // Search handler
   onSearch(query: string) {
     this.searchQuery.set(query);
     this.currentPage.set(1);
     this.loadDonors();
   }
   
   // Pagination handler
   onPageChange(page: number) {
     this.currentPage.set(page);
     this.loadDonors();
   }
   
   // Actions
   onView(donor) → navigate to detail page
   onEdit(donor) → navigate to form
   onDelete(donor) → confirm + delete + reload
   ```

3. Create `features/donors/donor-form/donor-form.component.ts`:
   ```typescript
   // Reactive form
   fields: fullName, phone, locationId, notes
   
   // Load locations for dropdown
   locations = signal<Location[]>([]);
   
   ngOnInit() {
     this.loadLocations();
     if (editMode) this.loadDonor(id);
   }
   
   // Submit handler
   onSubmit() {
     if (isEditMode) {
       donorService.update(id, form.value);
     } else {
       donorService.create(form.value);
     }
   }
   ```

4. Create `features/donors/donor-detail/donor-detail.component.ts`:
   ```typescript
   // Show donor info + last 10 donations
   donor = signal<Donor | null>(null);
   
   ngOnInit() {
     donorService.getById(id).subscribe(...);
   }
   
   // Actions
   onEdit() → navigate to form
   onDelete() → confirm + delete + navigate back
   ```

5. Create `features/donors/donors.routes.ts`:
   ```typescript
   export const donorRoutes = [
     { path: '', component: DonorListComponent },
     { path: 'new', component: DonorFormComponent, canActivate: [roleGuard], data: { roles: ['ADMIN', 'ACCOUNTANT'] } },
     { path: ':id', component: DonorDetailComponent },
     { path: ':id/edit', component: DonorFormComponent, canActivate: [roleGuard], data: { roles: ['ADMIN', 'ACCOUNTANT'] } }
   ];
   ```

**API endpoints to consume**:
```
GET    /api/donors?page=1&limit=20&search=ahmed
GET    /api/donors/:id
POST   /api/donors
PATCH  /api/donors/:id
DELETE /api/donors/:id
```

**UI behavior**:
- List page:
  - Search bar at top
  - Table/cards with: name, phone, location
  - Pagination at bottom
  - View/Edit/Delete actions
  - FAB to create (if allowed)
- Form page:
  - Full name (required)
  - Phone (required)
  - Location dropdown (required)
  - Notes (optional, textarea)
  - Save + Cancel buttons
- Detail page:
  - Show all donor info
  - Show last 10 donations in list
  - Edit/Delete buttons (if allowed)

**Validation rules**:
- Full name: required, max 100 chars
- Phone: required, max 20 chars
- Location: required
- Notes: optional

**Role requirements**:
- Read: All roles
- Create/Edit: Admin + Accountant
- Delete: Admin only

**What NOT to implement**:
- No donation creation from donor detail (yet)
- No export functionality

---

### **PROMPT 9: Donations Module (List + Filter + Form)**

**Goal**: Implement donations with date range filtering.

**Tasks**:
1. Create `features/donations/services/donation.service.ts`:
   ```typescript
   getAll(params): Observable<ApiResponse<Donation[]>>
   // params: page, limit, donorId, startDate, endDate
   
   getById(id): Observable<ApiResponse<Donation>>
   create(data): Observable<ApiResponse<Donation>>
   delete(id): Observable<ApiResponse<any>>
   ```

2. Create `features/donations/donation-list/donation-list.component.ts`:
   ```typescript
   // Signals
   donations = signal<Donation[]>([]);
   loading = signal(false);
   currentPage = signal(1);
   totalPages = signal(1);
   
   // Filters
   startDate = signal<string | null>(null);
   endDate = signal<string | null>(null);
   selectedDonorId = signal<string | null>(null);
   
   // Load donations
   loadDonations() {
     const params = {
       page: this.currentPage(),
       limit: 20,
       startDate: this.startDate(),
       endDate: this.endDate(),
       donorId: this.selectedDonorId()
     };
     donationService.getAll(params).subscribe(...);
   }
   
   // Filter handlers
   onDateRangeChange(start, end) {
     this.startDate.set(start);
     this.endDate.set(end);
     this.currentPage.set(1);
     this.loadDonations();
   }
   
   // Actions
   onDelete(donation) → confirm + delete + reload
   ```

3. Create `features/donations/donation-form/donation-form.component.ts`:
   ```typescript
   // Reactive form
   fields: donorId, amount, date, paymentMethod, notes
   
   // Load donors for dropdown/search
   donors = signal<Donor[]>([]);
   
   // Donor search/autocomplete
   searchDonors(query: string) {
     donorService.getAll({ search: query, limit: 10 }).subscribe(...);
   }
   
   ngOnInit() {
     this.loadDonors();
   }
   
   // Submit handler
   onSubmit() {
     donationService.create(form.value).subscribe(() => {
       router.navigate(['/donations']);
     });
   }
   ```

4. Create `features/donations/donations.routes.ts`:
   ```typescript
   export const donationRoutes = [
     { path: '', component: DonationListComponent },
     { path: 'new', component: DonationFormComponent, canActivate: [roleGuard], data: { roles: ['ADMIN', 'ACCOUNTANT'] } }
   ];
   ```

**API endpoints to consume**:
```
GET    /api/donations?page=1&limit=20&startDate=2025-02-01&endDate=2025-02-28
GET    /api/donations/:id
POST   /api/donations
DELETE /api/donations/:id
GET    /api/donors?search=ahmed (for donor search)
```

**UI behavior**:
- List page:
  - Date range filter at top (from/to)
  - Table/cards: donor name, amount, date, payment method
  - Pagination at bottom
  - Delete action (if allowed)
  - FAB to create (if allowed)
  - Show total amount for current filters (optional)
- Form page:
  - Donor search/dropdown (required)
  - Amount input (required, number)
  - Date picker (required)
  - Payment method dropdown (optional)
  - Notes textarea (optional)
  - Save + Cancel buttons

**Validation rules**:
- Donor: required
- Amount: required, must be > 0
- Date: required, format YYYY-MM-DD
- Payment method: optional (CASH, BANK_TRANSFER, CHECK, OTHER)
- Notes: optional

**Role requirements**:
- Read: All roles
- Create: Admin + Accountant
- Delete: Admin only

**What NOT to implement**:
- No donation editing (intentional - financial record)
- No totals calculation endpoint (will be in reports module)
- No export yet

---

### **PROMPT 10: Polish & Mobile Optimization**

**Goal**: Final polish, mobile optimization, error handling improvements.

**Tasks**:
1. Improve mobile responsiveness:
   - Test all pages on mobile viewport
   - Ensure touch targets are 44px minimum
   - Fix any overflow issues
   - Optimize table → card view transitions

2. Add global error handling:
   - Create `shared/components/error-message/error-message.component.ts`
   - Display user-friendly error messages
   - Add retry logic for failed requests

3. Add empty states:
   - "No data" messages for empty lists
   - Icons + helpful text
   - Call-to-action buttons

4. Add loading states:
   - Skeleton loaders for lists
   - Spinner for forms
   - Disabled state for buttons during submit

5. Improve form UX:
   - Focus first input on load
   - Enter key submits
   - Escape key cancels
   - Show success toast after save

6. Add confirmation dialogs:
   - Before delete operations
   - Before logout
   - Clear messages: "Delete X?" with Yes/No

7. Optimize performance:
   - Use `OnPush` change detection where appropriate
   - Lazy load feature modules (already done)
   - Optimize images/assets

**UI behavior**:
- Smooth transitions
- Clear loading indicators
- Helpful error messages
- No UI freezes

**What NOT to implement**:
- No offline mode
- No PWA features (yet)
- No advanced animations

---

## 5️⃣ Summary of Prompts

| # | Prompt | Scope |
|---|--------|-------|
| 1 | Project Bootstrap | Setup Angular 20, structure, styles |
| 2 | Core Models | TypeScript interfaces, base API service |
| 3 | Auth System | Login service, guards, interceptors |
| 4 | Login Page | Login form, auth layout |
| 5 | Main Layout | Responsive nav, role-based menu |
| 6 | Shared Components | Table, search, pagination, dialogs |
| 7 | Locations Module | CRUD operations |
| 8 | Donors Module | CRUD + search + pagination |
| 9 | Donations Module | Create + list + filters |
| 10 | Polish & Mobile | Responsive, errors, empty states |

---

## 6️⃣ Critical Implementation Rules

### For Each Prompt Execution:
1. **Read backend API contracts** - Match exactly
2. **Use signals** - Reactive state management
3. **Mobile-first** - Design for small screens
4. **Simple code** - Junior developers should understand
5. **No over-engineering** - Avoid complex patterns
6. **Test after each prompt** - Ensure it works before moving forward

### Architecture Principles:
- ✅ Standalone components
- ✅ Signal-based state
- ✅ Feature-based routing
- ✅ Service-layer API calls
- ✅ Guard-based protection
- ❌ NO NgRx or state libraries
- ❌ NO unnecessary abstractions
- ❌ NO premature optimization

### Code Quality:
- Type-safe: Use interfaces
- Error handling: Try-catch + interceptors
- Loading states: Always show feedback
- Validation: Client + server-side
- Comments: Explain WHY, not WHAT

---

## 7️⃣ Stopping Point

**Implementation stops after Prompt 10.**

**What we have**:
- ✅ Full authentication system
- ✅ Role-based access control
- ✅ Locations CRUD
- ✅ Donors CRUD with search
- ✅ Donations CRUD with filters
- ✅ Mobile-responsive UI
- ✅ Reusable components

**What we DON'T have** (future phases):
- ❌ Beneficiaries module
- ❌ Distribution workflow
- ❌ Reports module
- ❌ Excel export
- ❌ Dashboard statistics

**Next phase**: Beneficiaries & Distribution (separate prompt plan)

---

**END OF FRONTEND IMPLEMENTATION PLAN**