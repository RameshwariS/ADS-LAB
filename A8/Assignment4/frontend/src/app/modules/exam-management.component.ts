import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../services/auth.service';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-exam-management',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="space-y-6">
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-bold text-slate-800">Exam Management</h1>
          <p class="text-slate-500">Create and manage exams for your courses.</p>
        </div>
        <button (click)="toggleForm()" 
                class="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition-all font-medium">
          {{showForm ? 'Cancel' : 'Create New Exam'}}
        </button>
      </div>

      <!-- Create Exam Form -->
      <div *ngIf="showForm" class="glass-card p-6 rounded-2xl animate-in fade-in duration-300">
        <h2 class="text-xl font-bold mb-6">Create New Exam</h2>
        <form (ngSubmit)="saveExam()" class="space-y-4">
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium mb-1">Course ID</label>
              <input type="number" name="course_id" [(ngModel)]="newExam.course_id" (change)="loadQuestions()" required class="w-full px-4 py-2 border rounded-lg">
            </div>
            <div>
              <label class="block text-sm font-medium mb-1">Title</label>
              <input type="text" name="title" [(ngModel)]="newExam.title" required class="w-full px-4 py-2 border rounded-lg">
            </div>
          </div>
          <div class="grid grid-cols-3 gap-4">
            <div>
              <label class="block text-sm font-medium mb-1">Total Marks</label>
              <input type="number" name="marks" [(ngModel)]="newExam.total_marks" required class="w-full px-4 py-2 border rounded-lg">
            </div>
            <div>
              <label class="block text-sm font-medium mb-1">Duration (Mins)</label>
              <input type="number" name="duration" [(ngModel)]="newExam.duration_minutes" required class="w-full px-4 py-2 border rounded-lg">
            </div>
            <div>
              <label class="block text-sm font-medium mb-1">Mode</label>
              <select name="mode" [(ngModel)]="newExam.exam_mode" class="w-full px-4 py-2 border rounded-lg">
                <option value="fixed_time">Fixed Time</option>
                <option value="flexible">Flexible</option>
              </select>
            </div>
          </div>

          <div class="space-y-2">
            <label class="block text-sm font-medium text-slate-700">Select Approved Questions</label>
            <div class="border rounded-lg max-h-48 overflow-y-auto p-4 space-y-2 bg-slate-50">
               <div *ngFor="let q of availableQuestions" class="flex items-start gap-3 p-2 hover:bg-white rounded transition-colors">
                  <input type="checkbox" [id]="'q'+q.question_id" 
                         [checked]="selectedQuestions.includes(q.question_id)"
                         (change)="toggleQuestion(q.question_id)"
                         class="mt-1 w-4 h-4 text-primary-600">
                  <label [for]="'q'+q.question_id" class="text-sm text-slate-700 cursor-pointer">
                    <span class="font-semibold">#{{q.question_id}}</span>: {{q.question_text}}
                  </label>
               </div>
               <p *ngIf="availableQuestions.length === 0" class="text-slate-400 text-sm italic">No approved questions found for this course.</p>
            </div>
          </div>

          <button type="submit" [disabled]="selectedQuestions.length === 0" 
                  class="bg-primary-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-primary-700 disabled:opacity-50">
            Save Exam ({{selectedQuestions.length}} questions)
          </button>
        </form>
      </div>

      <!-- Exams List -->
      <div class="glass-card rounded-2xl overflow-hidden">
        <table class="w-full text-left">
          <thead class="bg-slate-50 border-b border-slate-100">
            <tr>
              <th class="px-6 py-4 font-semibold text-slate-700">Exam Title</th>
              <th class="px-6 py-4 font-semibold text-slate-700">Course</th>
              <th class="px-6 py-4 font-semibold text-slate-700">Duration</th>
              <th class="px-6 py-4 font-semibold text-slate-700">Status</th>
              <th class="px-6 py-4 font-semibold text-slate-700">Actions</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            <tr *ngFor="let ex of exams">
              <td class="px-6 py-4 font-medium">{{ex.title}}</td>
              <td class="px-6 py-4">{{ex.course_id}}</td>
              <td class="px-6 py-4">{{ex.duration_minutes}} mins</td>
              <td class="px-6 py-4">
                <span class="px-2 py-1 rounded-md text-xs font-bold uppercase tracking-wider"
                      [ngClass]="{
                        'bg-slate-100 text-slate-600': ex.status === 'draft', 
                        'bg-emerald-50 text-emerald-600': ex.status === 'published',
                        'bg-rose-50 text-rose-600': ex.status === 'completed'
                      }">
                  {{ex.status}}
                </span>
              </td>
              <td class="px-6 py-4 space-x-3">
                 <button *ngIf="ex.status === 'draft'" 
                         (click)="publishExam(ex.exam_id)"
                         class="text-emerald-600 font-bold hover:underline">Publish</button>
                 <button *ngIf="ex.status === 'published'" 
                         (click)="stopExam(ex.exam_id)"
                         class="text-rose-600 font-bold hover:underline">Stop Exam</button>
                 <a [routerLink]="['/exams/results', ex.exam_id]" 
                    class="bg-slate-100 text-slate-700 px-3 py-1 rounded-lg text-sm font-bold hover:bg-slate-200 transition-all">
                    View Results
                 </a>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `
})
export class ExamManagementComponent implements OnInit {
  http = inject(HttpClient);
  auth = inject(AuthService);
  exams: any[] = [];
  availableQuestions: any[] = [];
  selectedQuestions: number[] = [];
  showForm = false;

  newExam = {
    course_id: 1,
    title: '',
    total_marks: 100,
    duration_minutes: 60,
    exam_mode: 'flexible',
    question_ids: [] as number[]
  };

  ngOnInit() {
    this.fetchExams();
  }

  fetchExams() {
    this.http.get<any[]>('http://localhost:5000/api/exams/course/1').subscribe(res => this.exams = res);
  }

  toggleForm() {
    this.showForm = !this.showForm;
    if (this.showForm) {
      this.loadQuestions();
    }
  }

  loadQuestions() {
    this.http.get<any[]>('http://localhost:5000/api/questions/course/' + this.newExam.course_id).subscribe(res => {
      this.availableQuestions = res.filter(q => q.status === 'approved');
      this.selectedQuestions = [];
    });
  }

  toggleQuestion(id: number) {
    const idx = this.selectedQuestions.indexOf(id);
    if (idx > -1) this.selectedQuestions.splice(idx, 1);
    else this.selectedQuestions.push(id);
  }

  saveExam() {
    this.newExam.question_ids = this.selectedQuestions;
    this.http.post('http://localhost:5000/api/exams', this.newExam).subscribe({
      next: () => {
        this.showForm = false;
        this.fetchExams();
        this.newExam.title = '';
        this.selectedQuestions = [];
      },
      error: (err) => {
        alert('Error creating exam: ' + (err.error?.message || err.message));
      }
    });
  }

  publishExam(id: number) {
    if (confirm('Are you sure you want to publish this exam? Students will be able to see it.')) {
      this.http.patch(`http://localhost:5000/api/exams/${id}/status`, { status: 'published' }).subscribe(() => {
        this.fetchExams();
      });
    }
  }

  stopExam(id: number) {
    if (confirm('Are you sure you want to STOP this exam? Students will no longer be able to take it, and all ongoing attempts will be finalized.')) {
      this.http.patch(`http://localhost:5000/api/exams/${id}/status`, { status: 'completed' }).subscribe(() => {
        this.fetchExams();
      });
    }
  }
}
