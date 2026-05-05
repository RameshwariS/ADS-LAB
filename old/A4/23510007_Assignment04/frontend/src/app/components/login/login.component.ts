import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './login.component.html'
})
export class LoginComponent {
  private authService = inject(AuthService);
  private router = inject(Router);

  formData = {
    email: '',
    password: ''
  };

  onSubmit() {
    this.authService.login(this.formData).subscribe({
      next: (res) => {
        const role = res.user.role;
        if (role === 'Teacher' || role === 'Admin') {
          this.router.navigate(['/teacher']);
        } else {
          this.router.navigate(['/student']);
        }
      },
      error: (err) => {
        console.error('Login failed', err);
        alert(err.error?.msg || 'Login failed');
      }
    });
  }
}
