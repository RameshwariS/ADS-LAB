import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
    selector: 'app-layout',
    standalone: true,
    imports: [CommonModule, RouterModule],
    template: `
    <div class="container">
      <div class="sidebar">
        <div class="sidebar-header">University MIS</div>
        <ul class="sidebar-menu">
          <li *ngIf="user?.role === 'Admin'" routerLink="/admin-dashboard" routerLinkActive="active">Dashboard</li>
          <li *ngIf="user?.role === 'Instructor'" routerLink="/instructor-dashboard" routerLinkActive="active">Dashboard</li>
          <li *ngIf="user?.role === 'Student'" routerLink="/student-dashboard" routerLinkActive="active">Dashboard</li>
          
          <ng-container *ngIf="user?.role === 'Admin'">
             <li routerLink="/manage/classroom">Classrooms</li>
             <li routerLink="/manage/department">Departments</li>
             <li routerLink="/manage/course">Courses</li>
             <li routerLink="/manage/instructor">Instructors</li>
             <li routerLink="/manage/student">Students</li>
          </ng-container>

          <li routerLink="/reports">Reports</li>
          <li (click)="logout()">Logout</li>
        </ul>
      </div>
      <div class="content">
        <router-outlet></router-outlet>
      </div>
    </div>
  `
})
export class LayoutComponent {
    user: any;
    constructor(private authService: AuthService, private router: Router) {
        this.user = this.authService.currentUserValue;
    }

    logout() {
        this.authService.logout();
    }
}
