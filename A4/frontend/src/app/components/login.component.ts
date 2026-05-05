import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Component({
    selector: 'app-login',
    standalone: true,
    imports: [CommonModule, FormsModule],
    template: `
    <div class="min-h-screen flex items-center justify-center bg-slate-100 px-4">
      <div class="max-w-md w-full glass-card p-10 rounded-2xl">
        <div class="text-center mb-10">
          <div class="inline-flex items-center justify-center w-16 h-16 bg-primary-600 rounded-2xl text-white font-bold text-3xl mb-4">Q</div>
          <h1 class="text-3xl font-bold text-slate-900">Sign in</h1>
          <p class="text-slate-500 mt-2">Access the Online MCQ System</p>
        </div>

        <form (ngSubmit)="onLogin()" #loginForm="ngForm" class="space-y-6">
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1">Email address</label>
            <input type="email" name="email" [(ngModel)]="credentials.email" required 
                   class="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all">
          </div>
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1">Password</label>
            <input type="password" name="password" [(ngModel)]="credentials.password" required
                   class="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all">
          </div>
          <button type="submit" [disabled]="loading"
                  class="w-full bg-primary-600 text-white py-3 rounded-xl font-semibold hover:bg-primary-700 transition-all flex items-center justify-center gap-2">
            <span *ngIf="loading">Logging in...</span>
            <span *ngIf="!loading">Login</span>
          </button>
        </form>

        <div *ngIf="error" class="mt-4 p-3 bg-rose-50 text-rose-600 text-sm rounded-lg border border-rose-100 text-center">
          {{error}}
        </div>
      </div>
    </div>
  `
})
export class LoginComponent {
    credentials = { email: '', password: '' };
    loading = false;
    error = '';

    auth = inject(AuthService);
    router = inject(Router);

    onLogin() {
        this.loading = true;
        this.error = '';
        this.auth.login(this.credentials).subscribe({
            next: () => this.router.navigate(['/dashboard']),
            error: (err) => {
                this.error = err.error?.message || 'Login failed';
                this.loading = false;
            }
        });
    }
}
