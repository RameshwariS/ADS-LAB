import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './register.component.html'
})
export class RegisterComponent {
  private authService = inject(AuthService);
  private router = inject(Router);

  formData = {
    name: '',
    email: '',
    password: '',
    role: 'Student'
  };

  onSubmit() {
    this.authService.register(this.formData).subscribe({
      next: (res) => {
        const role = res.user.role;
        if (role === 'Teacher' || role === 'Admin') {
          this.router.navigate(['/teacher']);
        } else {
          this.router.navigate(['/student']);
        }
      },
      error: (err) => {
        console.error('Registration failed', err);
        alert(err.error?.msg || 'Registration failed');
      }
    });
  }
}
