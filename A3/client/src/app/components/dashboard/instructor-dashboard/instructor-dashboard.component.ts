import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-instructor-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <h2>Instructor Dashboard</h2>
    <div class="dashboard-grid">
      <div class="card" *ngIf="data">
        <h3>Assigned Courses</h3>
        <table>
          <thead>
            <tr><th>Course ID</th><th>Title</th><th>Section</th><th>Action</th></tr>
          </thead>
          <tbody>
            <tr *ngFor="let c of data.assignedCourses" [class.active]="selectedSection === c">
              <td>{{ c.course_id }}</td>
              <td>{{ c.title }}</td>
              <td>{{ c.sec_id }}</td>
              <td>
                <button class="btn btn-sm btn-secondary" (click)="selectSection(c)">View Students</button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="card" *ngIf="selectedSection">
        <h3>Students for {{ selectedSection.course_id }} (Sec {{ selectedSection.sec_id }})</h3>
        <table *ngIf="students">
          <thead>
            <tr><th>ID</th><th>Name</th><th>Grade</th><th>Actions</th></tr>
          </thead>
          <tbody>
            <tr *ngFor="let s of students">
              <td>{{ s.id }}</td>
              <td>{{ s.name }}</td>
              <td>
                <input type="text" [(ngModel)]="s.grade" style="width: 50px;">
              </td>
              <td>
                <button class="btn btn-sm btn-primary" (click)="updateGrade(s)">Update</button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `,
  styles: [`
    .dashboard-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
    .active { background-color: #f0f7ff; }
    .btn-sm { padding: 4px 8px; font-size: 12px; }
  `]
})
export class InstructorDashboardComponent implements OnInit {
  data: any;
  selectedSection: any;
  students: any[] = [];

  constructor(private http: HttpClient) { }

  ngOnInit() {
    this.loadDashboard();
  }

  loadDashboard() {
    this.http.get('http://localhost:3000/api/dashboard/instructor').subscribe(res => this.data = res);
  }

  selectSection(section: any) {
    this.selectedSection = section;
    const params = {
      course_id: section.course_id,
      sec_id: section.sec_id,
      semester: section.semester,
      year: section.year
    };
    this.http.get<any[]>('http://localhost:3000/api/dashboard/instructor/students', { params })
      .subscribe(res => this.students = res);
  }

  updateGrade(student: any) {
    const body = {
      student_id: student.id,
      course_id: this.selectedSection.course_id,
      sec_id: this.selectedSection.sec_id,
      semester: this.selectedSection.semester,
      year: this.selectedSection.year,
      grade: student.grade
    };
    this.http.post('http://localhost:3000/api/dashboard/instructor/update-grade', body)
      .subscribe(() => alert('Grade updated!'));
  }
}
