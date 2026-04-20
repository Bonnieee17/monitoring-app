import { Component } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';

interface NavItem {
  path: string;
  label: string;
  icon: string;
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, CommonModule],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent {
  navItems: NavItem[] = [
    { path: '/dashboard', label: 'Dashboard',    icon: '◈' },
    { path: '/health',    label: 'Health',        icon: '⬡' },
    { path: '/logs',      label: 'Logs',          icon: '≡' },
    { path: '/errors',    label: 'Errors',        icon: '⚠' },
    { path: '/backup',    label: 'Backups',       icon: '⊙' }
  ];
}
