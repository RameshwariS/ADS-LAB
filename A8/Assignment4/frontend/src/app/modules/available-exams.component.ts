import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';

@Component({
  selector: 'app-available-exams',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="space-y-6">
      <div>
        <h1 class="text-2xl font-bold text-slate-800">Available Exams</h1>
        <p class="text-slate-500">Pick an exam to start or continue your session.</p>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div *ngFor="let ex of exams" 
             class="glass-card p-6 rounded-2xl border transition-all group"
             [ngClass]="getCardClass(ex)">
          
          <div class="flex items-center justify-between mb-4">
            <span class="px-3 py-1 bg-slate-100 text-slate-600 text-[10px] font-bold rounded-full uppercase tracking-widest">
              {{ex.course_name}}
            </span>
            <span class="text-slate-400 text-xs font-semibold">{{ex.duration_minutes}} MINS</span>
          </div>
          
          <h3 class="text-xl font-bold text-slate-800 mb-2 truncate">{{ex.title}}</h3>
          
          <div class="flex items-center justify-between mb-6">
            <p class="text-slate-500 text-sm font-medium">Total: {{ex.total_marks}} pts</p>
            <span *ngIf="ex.attempt" 
                  class="px-2 py-0.5 rounded text-[10px] font-bold uppercase"
                  [ngClass]="{
                    'bg-emerald-100 text-emerald-700': ex.attempt.status === 'completed',
                    'bg-amber-100 text-amber-700': ex.attempt.status === 'ongoing'
                  }">
              {{ex.attempt.status}}
            </span>
          </div>
          
          <a *ngIf="!ex.attempt || ex.attempt.status !== 'completed'"
             [routerLink]="['/exams/take', ex.exam_id]" 
             class="block w-full text-center py-3 rounded-xl font-bold transition-all shadow-lg active:scale-95 bg-primary-600 text-white hover:bg-primary-700 shadow-primary-100">
            {{ ex.attempt?.status === 'ongoing' ? 'Resume Exam' : 'Start Exam' }}
          </a>

          <div *ngIf="ex.attempt?.status === 'completed'" 
               class="w-full text-center py-3 rounded-xl font-bold bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200">
            Exam Completed
          </div>
        </div>
      </div>

      <div *ngIf="exams.length === 0" class="text-center py-20 bg-slate-50/50 rounded-3xl border-2 border-dashed border-slate-200">
        <p class="text-slate-400 font-medium">No exams are currently active.</p>
      </div>
    </div>
  `
})
export class AvailableExamsComponent implements OnInit {
  http = inject(HttpClient);
  exams: any[] = [];

  ngOnInit() {
    this.fetchData();
  }

  fetchData() {
    forkJoin({
      exams: this.http.get<any[]>('http://localhost:5000/api/exams/published'),
      attempts: this.http.get<any[]>('http://localhost:5000/api/student-exams/my-attempts')
    }).subscribe(({ exams, attempts }) => {
      this.exams = exams.map(e => {
        const attempt = attempts.find(a => a.exam_id === e.exam_id);
        return { ...e, attempt };
      });
    });
  }

  getCardClass(ex: any) {
    if (ex.attempt?.status === 'completed') return 'opacity-80 bg-slate-50 border-slate-200 grayscale-[0.2]';
    return 'bg-white border-slate-100 hover:border-primary-200 hover:shadow-xl hover:shadow-primary-500/5';
  }
}
