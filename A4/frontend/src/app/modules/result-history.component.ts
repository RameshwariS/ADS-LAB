import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-result-history',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="space-y-6">
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-bold text-slate-800">Result History</h1>
          <p class="text-slate-500">View your performance across all attempted exams.</p>
        </div>
      </div>

      <div class="glass-card rounded-2xl overflow-hidden animate-in fade-in duration-500">
        <table class="w-full text-left">
          <thead class="bg-slate-50 border-b border-slate-100">
            <tr>
              <th class="px-6 py-4 font-semibold text-slate-700">Exam Title</th>
              <th class="px-6 py-4 font-semibold text-slate-700">Course</th>
              <th class="px-6 py-4 font-semibold text-slate-700">Date Attempted</th>
              <th class="px-6 py-4 font-semibold text-slate-700">Score</th>
              <th class="px-6 py-4 font-semibold text-slate-700">Status</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            <tr *ngFor="let res of results" class="hover:bg-slate-50/50 transition-colors">
              <td class="px-6 py-4 font-medium text-slate-800">{{res.title}}</td>
              <td class="px-6 py-4 text-slate-600">{{res.course_name}}</td>
              <td class="px-6 py-4 text-slate-500 text-sm">{{res.start_time | date:'medium'}}</td>
              <td class="px-6 py-4">
                <div *ngIf="res.status === 'completed'" class="flex items-center gap-2">
                  <span class="text-lg font-bold text-primary-600">{{res.score}}</span>
                  <span class="text-slate-400">/ {{res.total_marks}}</span>
                  <div class="h-2 w-20 bg-slate-100 rounded-full overflow-hidden">
                    <div class="h-full bg-primary-500" [style.width.%]="(res.score / res.total_marks) * 100"></div>
                  </div>
                </div>
                <span *ngIf="res.status !== 'completed'" class="text-slate-400 font-medium italic">Pending</span>
              </td>
              <td class="px-6 py-4">
                <span class="px-2 py-1 rounded-md text-xs font-bold uppercase tracking-wider"
                      [ngClass]="{
                        'bg-emerald-50 text-emerald-600': res.status === 'completed',
                        'bg-amber-50 text-amber-600': res.status === 'ongoing',
                        'bg-rose-50 text-rose-600': res.status === 'terminated'
                      }">
                  {{res.status}}
                </span>
              </td>
            </tr>
            <tr *ngIf="results.length === 0">
              <td colspan="5" class="px-6 py-10 text-center text-slate-500">
                You haven't attempted any exams yet.
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `
})
export class ResultHistoryComponent implements OnInit {
  http = inject(HttpClient);
  results: any[] = [];

  ngOnInit() {
    this.http.get<any[]>('http://localhost:5000/api/student-exams/my-attempts').subscribe(res => {
      this.results = res;
    });
  }
}
