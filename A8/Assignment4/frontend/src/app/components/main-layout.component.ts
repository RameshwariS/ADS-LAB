import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { SidebarComponent } from '../components/sidebar.component';

@Component({
    selector: 'app-main-layout',
    standalone: true,
    imports: [CommonModule, RouterModule, SidebarComponent],
    template: `
    <div class="flex h-screen bg-slate-50 overflow-hidden">
      <app-sidebar></app-sidebar>
      <main class="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header class="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 shrink-0">
          <div class="flex items-center gap-4">
            <h2 class="text-lg font-medium text-slate-700">Exam Management System</h2>
          </div>
          <div class="flex items-center gap-4">
            <div class="w-8 h-8 rounded-full bg-slate-200"></div>
          </div>
        </header>
        <div class="flex-1 overflow-y-auto p-8">
          <router-outlet></router-outlet>
        </div>
      </main>
    </div>
  `
})
export class MainLayoutComponent { }
