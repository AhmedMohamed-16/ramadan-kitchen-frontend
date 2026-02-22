import { Component, signal, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, RouterLink, RouterLinkActive, Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';
import { AuthService } from '../../core/services/auth.service';

interface NavItem {
  path: string;
  label: string;
  icon: string;
  roles?: string[];
}

@Component({
  selector: 'app-main-layout',
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './main-layout.html',
  styleUrls: ['./main-layout.scss']
})
export class MainLayout {
  currentUser = this.authService.currentUser;

  // Separate signals for mobile and desktop sidebar state
  // Desktop: starts open. Mobile: always starts closed.
  private isDesktop = signal(window.innerWidth >= 768);
  private mobileSidebarOpen = signal(false);   // mobile drawer state
  private desktopSidebarOpen = signal(true);   // desktop sidebar state

  // Unified signal used by the template
  sidebarOpen = computed(() =>
    this.isDesktop() ? this.desktopSidebarOpen() : this.mobileSidebarOpen()
  );

private allNavItems: NavItem[] = [
  { path: '/dashboard',           label: 'لوحة التحكم',     icon: 'dashboard' },
  { path: '/locations',           label: 'الاماكن',          icon: 'location_on', roles: ['ADMIN'] },
  { path: '/donors',              label: 'المتبرعين',        icon: 'people' },
  { path: '/donations',           label: 'التبرعات',         icon: 'attach_money' },
  { path: '/beneficiaries',       label: 'المستفيدون',       icon: 'groups' },
  { path: '/distribution',        label:'توزيع للمطبخ' ,         icon: 'local_shipping' },
  { path: '/distribution/home',   label: 'وجبات البيوت',    icon: 'home' },   // ← جديد
  { path: '/expenses',            label: 'المصاريف',         icon: 'receipt_long' },
  { path: '/reports',             label: 'التقارير اليوميه', icon: 'bar_chart' },
  { path: '/reports/period',      label: 'التقارير لفتره',   icon: 'insert_chart' },
];

  navItems = computed(() => {
    const user = this.currentUser();
    if (!user) return [];
    return this.allNavItems.filter(item =>
      !item.roles?.length || item.roles.includes(user.role)
    );
  });

  constructor(
    public authService: AuthService,
    private router: Router
  ) {
    // Close mobile sidebar automatically on every navigation
    this.router.events
      .pipe(filter(e => e instanceof NavigationEnd))
      .subscribe(() => {
        this.mobileSidebarOpen.set(false);
      });

    // Handle resize: update isDesktop, ensure mobile drawer closes
    if (typeof window !== 'undefined') {
      window.addEventListener('resize', () => {
        const desktop = window.innerWidth >= 768;
        this.isDesktop.set(desktop);
        if (desktop) {
          // Restore desktop sidebar; ensure mobile drawer is reset
          this.mobileSidebarOpen.set(false);
          this.desktopSidebarOpen.set(true);
        } else {
          // Shrunk to mobile — close the drawer
          this.mobileSidebarOpen.set(false);
        }
      });
    }
  }

  toggleSidebar(): void {
    if (this.isDesktop()) {
      this.desktopSidebarOpen.set(!this.desktopSidebarOpen());
    } else {
      this.mobileSidebarOpen.set(!this.mobileSidebarOpen());
    }
  }

  closeMobileSidebar(): void {
    this.mobileSidebarOpen.set(false);
  }

  logout(): void {
    this.authService.logout();
  }
}
