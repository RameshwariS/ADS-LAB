import { Component, OnInit, inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from './services/auth.service';

@Component({
  selector: 'app-home',
  standalone: true,
  template: ''
})
export class HomeComponent implements OnInit {
  private authService = inject(AuthService);
  private router = inject(Router);

  ngOnInit() {
    this.authService.user$.subscribe(user => {
      if (user) {
        if (user.role === 'Teacher' || user.role === 'Admin') {
          this.router.navigate(['/teacher']);
        } else {
          this.router.navigate(['/student']);
        }
      } else {
        this.router.navigate(['/login']);
      }
    });
  }
}
