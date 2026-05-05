import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Component({
    selector: 'app-sidebar',
    standalone: true,
    imports: [CommonModule, RouterModule],
    template: `
    <aside class="w-64 h-screen bg-white border-r border-slate-200 flex flex-col">
      <div class="p-6 flex items-center gap-3">
        <div class="w-10 h-10 bg-primary-600 rounded-xl flex items-center justify-center text-white font-bold text-xl">Q</div>
        <h1 class="font-bold text-xl tracking-tight text-slate-800">MCQ Exam</h1>
      </div>

      <nav class="flex-1 px-4 py-4 space-y-1">
        <a routerLink="/dashboard" routerLinkActive="active" class="sidebar-link">
          <i class="lucide-layout-dashboard w-5 h-5"></i> Dashboard
        </a>
        
        <ng-container *ngIf="auth.getRole() === 'Admin'">
          <a routerLink="/admin/users" routerLinkActive="active" class="sidebar-link">Users</a>
          <a routerLink="/admin/courses" routerLinkActive="active" class="sidebar-link">Courses</a>
          <a routerLink="/reports" routerLinkActive="active" class="sidebar-link">Reports</a>
        </ng-container>

        <ng-container *ngIf="auth.getRole() === 'Teacher' || auth.getRole() === 'TA'">
          <a routerLink="/questions" routerLinkActive="active" class="sidebar-link">Question Bank</a>
        </ng-container>

        <ng-container *ngIf="auth.getRole() === 'Teacher'">
          <a routerLink="/exams/manage" routerLinkActive="active" class="sidebar-link">Manage Exams</a>
        </ng-container>

        <ng-container *ngIf="auth.getRole() === 'Student'">
          <a routerLink="/exams" routerLinkActive="active" class="sidebar-link">Available Exams</a>
          <a routerLink="/results" routerLinkActive="active" class="sidebar-link">Result History</a>
        </ng-container>
      </nav>

      <div class="p-4 border-t border-slate-100">
        <button (click)="auth.logout()" class="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-rose-600 hover:bg-rose-50 transition-all">
          Logout
        </button>
      </div>
    </aside>
  `
})
export class SidebarComponent {
    auth = inject(AuthService);
}
