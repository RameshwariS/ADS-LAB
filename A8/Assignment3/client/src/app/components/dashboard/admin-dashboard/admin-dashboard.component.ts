import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';

@Component({
    selector: 'app-admin-dashboard',
    standalone: true,
    imports: [CommonModule],
    template: `
    <h2>Admin Dashboard</h2>
    <div class="card" *ngIf="stats">
      <h3>Overview</h3>
      <div class="stats-grid">
        <div class="stat-item">
          <strong>Total Students:</strong> {{ stats.totalStudents }}
        </div>
        <div class="stat-item">
          <strong>Total Instructors:</strong> {{ stats.totalInstructors }}
        </div>
        <div class="stat-item">
          <strong>Total Courses:</strong> {{ stats.totalCourses }}
        </div>
      </div>
    </div>

    <div class="card" *ngIf="stats">
      <h3>Department-wise Students</h3>
      <table>
        <thead>
          <tr><th>Department</th><th>Students</th></tr>
        </thead>
        <tbody>
          <tr *ngFor="let dept of stats.departmentStudentCount">
            <td>{{ dept.dept_name }}</td>
            <td>{{ dept.count }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  `,
    styles: [`
    .stats-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; }
    .stat-item { background: #f8f9fa; padding: 15px; border-radius: 4px; border: 1px solid #dee2e6; }
  `]
})
export class AdminDashboardComponent implements OnInit {
    stats: any;
    constructor(private http: HttpClient) { }

    ngOnInit() {
        this.http.get('http://localhost:3000/api/dashboard/admin').subscribe(res => {
            this.stats = res;
        });
    }
}
