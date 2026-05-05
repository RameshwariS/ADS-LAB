import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-course-management',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="space-y-6">
      <div class="flex justify-between items-center">
        <h1 class="text-2xl font-bold">Course Management</h1>
        <button (click)="openForm()" class="btn-primary">Add Course</button>
      </div>

      <div *ngIf="errorMessage" class="bg-red-50 text-red-600 p-4 rounded-xl mb-6">
        {{ errorMessage }}
      </div>

      <div *ngIf="isFormOpen" class="glass-card p-6 rounded-2xl mb-6">
        <h3 class="font-bold text-lg mb-4">{{ editingCourse ? 'Edit Course' : 'Create New Course' }}</h3>
        <form (ngSubmit)="saveCourse()" class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1">Course Name</label>
            <input type="text" [(ngModel)]="formData.course_name" name="course_name" class="input-field" required>
          </div>
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1">Instructor</label>
            <select [(ngModel)]="formData.instructor_id" name="instructor_id" class="input-field" required>
              <option [ngValue]="null">Select Instructor</option>
              <option *ngFor="let t of teachers" [ngValue]="t.id">{{t.name}}</option>
            </select>
          </div>
          <div class="flex gap-4">
            <button type="submit" class="btn-primary">Save Course</button>
            <button type="button" (click)="closeForm()" class="px-4 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors">Cancel</button>
          </div>
        </form>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div *ngFor="let course of courses" class="glass-card p-6 rounded-2xl flex flex-col">
          <div class="flex-grow">
            <h3 class="font-bold text-lg text-indigo-900 mb-1">{{course.course_name}}</h3>
            <p class="text-sm text-slate-500 mb-1">Course ID: {{course.course_id}}</p>
            <p class="text-sm text-slate-600">
              Instructor: <span class="font-medium text-slate-800">{{course.instructor_name || 'Unassigned'}}</span>
            </p>
          </div>
          <div class="flex gap-2 mt-4 pt-4 border-t border-indigo-100">
            <button (click)="editCourse(course)" class="flex-1 py-1.5 px-3 bg-indigo-50 text-indigo-600 rounded-lg hover:bg-indigo-100 transition-colors text-sm font-medium">Edit</button>
            <button (click)="deleteCourse(course.course_id)" class="flex-1 py-1.5 px-3 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors text-sm font-medium">Delete</button>
          </div>
        </div>
      </div>
    </div>
  `
})
export class CourseManagementComponent implements OnInit {
  http = inject(HttpClient);
  authService = inject(AuthService);
  courses: any[] = [];
  teachers: any[] = [];

  isFormOpen = false;
  editingCourse: any = null;
  formData = {
    course_name: '',
    instructor_id: null as number | null
  };
  errorMessage = '';

  get headers() {
    return { Authorization: `Bearer ${this.authService.getToken()}` };
  }

  ngOnInit() {
    this.loadCourses();
    this.loadTeachers();
  }

  loadCourses() {
    this.http.get<any[]>('http://localhost:5000/api/courses', { headers: this.headers }).subscribe({
      next: (res) => this.courses = res,
      error: (err) => this.errorMessage = 'Failed to load courses.'
    });
  }

  loadTeachers() {
    this.http.get<any[]>('http://localhost:5000/api/auth/users', { headers: this.headers }).subscribe({
      next: (res) => {
        this.teachers = res.filter(u => u.role === 'Teacher');
      },
      error: (err) => console.error('Failed to load teachers', err)
    });
  }

  openForm() {
    this.isFormOpen = true;
    this.editingCourse = null;
    this.formData = { course_name: '', instructor_id: null };
    this.errorMessage = '';
  }

  closeForm() {
    this.isFormOpen = false;
    this.editingCourse = null;
    this.errorMessage = '';
  }

  editCourse(course: any) {
    this.isFormOpen = true;
    this.editingCourse = course;
    this.formData = {
      course_name: course.course_name,
      instructor_id: course.instructor_id
    };
    this.errorMessage = '';
  }

  saveCourse() {
    if (!this.formData.course_name) {
      this.errorMessage = 'Course name is required.';
      return;
    }

    if (this.editingCourse) {
      this.http.put(`http://localhost:5000/api/courses/${this.editingCourse.course_id}`, this.formData, { headers: this.headers }).subscribe({
        next: () => {
          this.loadCourses();
          this.closeForm();
        },
        error: (err) => this.errorMessage = err.error?.message || 'Failed to update course'
      });
    } else {
      this.http.post('http://localhost:5000/api/courses', this.formData, { headers: this.headers }).subscribe({
        next: () => {
          this.loadCourses();
          this.closeForm();
        },
        error: (err) => this.errorMessage = err.error?.message || 'Failed to add course'
      });
    }
  }

  deleteCourse(id: number) {
    if (confirm('Are you sure you want to delete this course? This will also delete all associated exams and questions.')) {
      this.http.delete(`http://localhost:5000/api/courses/${id}`, { headers: this.headers }).subscribe({
        next: () => {
          this.loadCourses();
        },
        error: (err) => this.errorMessage = err.error?.message || 'Failed to delete course'
      });
    }
  }
}
