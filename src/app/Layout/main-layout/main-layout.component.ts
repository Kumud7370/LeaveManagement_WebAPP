import { Component, OnInit, OnDestroy, inject, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, Router, ActivatedRoute, NavigationEnd } from '@angular/router';
import { SidebarComponent } from 'src/app/shared/sidebar/sidebar.component';
import { SidebarService } from '../../shared/sidebar/sidebar.service';
import { ThemeService } from '../../shared/services/theme.service';
import { LanguageSwitcherComponent } from '../../shared/language-switcher.component';
import { filter, map, takeUntil } from 'rxjs/operators';
import { Subject } from 'rxjs';
import { OffcanvasModule } from '@coreui/angular';
import { ProfileModalComponent } from '../../modules/profile/profile-modal.component';
import { NotificationBellComponent } from '../../modules/notification/notification-bell-component';
import { LanguageService } from '../../core/services/api/language.api';


@Component({
  selector: 'app-main-layout',
  templateUrl: './main-layout.component.html',
  styleUrls: ['./main-layout.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    SidebarComponent,
    LanguageSwitcherComponent,
    OffcanvasModule,
    NotificationBellComponent,  
    ProfileModalComponent,
  ],
})
export class MainLayoutComponent implements OnInit, OnDestroy {
  private sidebarService = inject(SidebarService);
  private router = inject(Router);
  private activatedRoute = inject(ActivatedRoute);
  private themeService = inject(ThemeService);
  langService = inject(LanguageService);

  private destroy$ = new Subject<void>();

  isSidebarExpanded = true;
  currentPageTitle = 'Dashboard';
  isOffcanvasVisible = false;
  showSettingsMenu = false;
  get currentTheme() { return this.themeService.currentTheme; }
  showProfileModal = false;

  filterData = {
    fromDate: '',
    toDate: '',
    weighbridge: '',
    ward: '',
    agency: '',
    vehicleNumber: '',
    weightFrom: null,
    weightTo: null,
    wasteType: ''
  };



  ngOnInit(): void {
    this.sidebarService.sidebarState$.subscribe((state) => {
      this.isSidebarExpanded = state;
    });

    this.currentPageTitle =
      this.getDeepestChild(this.activatedRoute).snapshot.data['breadcrumb'] ?? 'Dashboard';

    this.router.events
      .pipe(
        takeUntil(this.destroy$),
        filter((e): e is NavigationEnd => e instanceof NavigationEnd),
        map(() => this.getDeepestChild(this.activatedRoute).snapshot.data['breadcrumb'])
      )
      .subscribe(title => {
        this.currentPageTitle = title ?? 'Dashboard';
      });

    this.initializeDefaultDates();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

 toggleSidebar(): void { this.sidebarService.toggle(); }

@HostListener('document:click')
onDocClick() { this.showSettingsMenu = false; }

toggleSettingsMenu(e: Event): void {
  e.stopPropagation();
  this.showSettingsMenu = !this.showSettingsMenu;
}

goToSettings(): void {
  this.showSettingsMenu = false;
  this.router.navigate(['/settings']);
}

goToProfile(): void {
  this.showSettingsMenu = false;
  this.showProfileModal = true;
}

toggleTheme(): void {
  this.themeService.toggleTheme();
  this.showSettingsMenu = false;
}

logout(): void {
  this.showSettingsMenu = false;
  ['UserId','EmployeeId','SiteName','RoleName','token','refreshToken',
   'deviceId','username','Email','FirstName','LastName'].forEach(k => sessionStorage.removeItem(k));
  localStorage.removeItem('accessToken');
  localStorage.removeItem('refreshToken');
  this.router.navigate(['/login']);
}

  toggleOffcanvas(): void { this.isOffcanvasVisible = !this.isOffcanvasVisible; }
  closeOffcanvas(): void { this.isOffcanvasVisible = false; }

  onOffcanvasVisibilityChange(visible: boolean): void {
    this.isOffcanvasVisible = visible;
  }

  resetFilters(): void {
    this.filterData = {
      fromDate: '', toDate: '', weighbridge: '', ward: '',
      agency: '', vehicleNumber: '', weightFrom: null, weightTo: null, wasteType: ''
    };
    this.initializeDefaultDates();
  }

  applyFilters(): void { this.closeOffcanvas(); }

  private initializeDefaultDates(): void {
    const today = new Date();
    const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    this.filterData.fromDate = this.formatDateForInput(firstDayOfMonth);
    this.filterData.toDate = this.formatDateForInput(today);
  }

  private formatDateForInput(date: Date): string {
    return date.toISOString().split('T')[0];
  }

  private getDeepestChild(route: ActivatedRoute): ActivatedRoute {
    while (route.firstChild) route = route.firstChild;
    return route;
  }
}

