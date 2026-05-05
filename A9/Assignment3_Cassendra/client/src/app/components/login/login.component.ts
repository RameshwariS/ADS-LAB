import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="login-container">
      <div class="card login-card">
        <h2>University MIS Portal</h2>
        <form (ngSubmit)="onSubmit()">
          <div class="form-group">
            <label>Username</label>
            <input type="text" [(ngModel)]="credentials.username" name="username" required>
          </div>
          <div class="form-group">
            <label>Password</label>
            <input type="password" [(ngModel)]="credentials.password" name="password" required>
          </div>
          <button type="submit" class="btn btn-primary" [disabled]="loading">Login</button>
          <p *ngIf="error" class="error-msg">{{ error }}</p>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .login-container { display: flex; justify-content: center; align-items: center; height: 100vh; background-color: #ecf0f1; }
    .login-card { width: 350px; text-align: center; }
    .form-group { margin-bottom: 15px; text-align: left; }
    input { width: 100%; padding: 8px; border: 1px solid #ccc; border-radius: 4px; box-sizing: border-box; }
    .error-msg { color: #e74c3c; margin-top: 10px; }
  `]
})
export class LoginComponent {
  credentials = { username: '', password: '' };
  loading = false;
  error = '';

  constructor(private authService: AuthService, private router: Router) { }

  onSubmit() {
    this.loading = true;
    this.authService.login(this.credentials).subscribe({
      next: (response) => {
        if (response.user && response.user.role) {
          const dashboard = response.user.role.toLowerCase() + '-dashboard';
          this.router.navigate([`/${dashboard}`]);
        } else {
          this.error = 'Login successful but user role missing';
          this.loading = false;
        }
      },
      error: (err) => {
        this.error = 'Invalid credentials';
        this.loading = false;
      }
    });
  }
}
