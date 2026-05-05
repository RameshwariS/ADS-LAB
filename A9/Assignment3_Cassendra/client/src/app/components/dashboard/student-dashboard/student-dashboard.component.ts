import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';

@Component({
    selector: 'app-student-dashboard',
    standalone: true,
    imports: [CommonModule],
    template: `
    <h2>Student Dashboard</h2>
    <div class="card" *ngIf="data">
      <h3>Academic Record</h3>
      <p><strong>Total Credits:</strong> {{ data.totalCredits }}</p>
      <table>
        <thead>
          <tr><th>Course ID</th><th>Title</th><th>Grade</th><th>Semester</th><th>Year</th></tr>
        </thead>
        <tbody>
          <tr *ngFor="let c of data.enrolledCourses">
            <td>{{ c.course_id }}</td>
            <td>{{ c.title }}</td>
            <td>{{ c.grade || 'N/A' }}</td>
            <td>{{ c.semester }}</td>
            <td>{{ c.year }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  `
})
export class StudentDashboardComponent implements OnInit {
    data: any;
    constructor(private http: HttpClient) { }
    ngOnInit() {
        this.http.get('http://localhost:3000/api/dashboard/student').subscribe(res => this.data = res);
    }
}
