import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { ActivatedRoute, RouterLink } from '@angular/router';

@Component({
    selector: 'app-student-results',
    standalone: true,
    imports: [CommonModule, RouterLink],
    template: `
    <div class="space-y-6">
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-bold text-slate-800">Student Results</h1>
          <p class="text-slate-500">Performance breakdown for this exam.</p>
        </div>
        <a routerLink="/exams/manage" class="text-primary-600 hover:underline font-medium">← Back to Exams</a>
      </div>

      <div class="glass-card rounded-2xl overflow-hidden animate-in fade-in duration-500">
        <table class="w-full text-left">
          <thead class="bg-slate-50 border-b border-slate-100">
            <tr>
              <th class="px-6 py-4 font-semibold text-slate-700">Student Name</th>
              <th class="px-6 py-4 font-semibold text-slate-700">Email</th>
              <th class="px-6 py-4 font-semibold text-slate-700">Date Attempted</th>
              <th class="px-6 py-4 font-semibold text-slate-700">Score</th>
              <th class="px-6 py-4 font-semibold text-slate-700">Status</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            <tr *ngFor="let res of results" class="hover:bg-slate-50/50 transition-colors">
              <td class="px-6 py-4 font-medium text-slate-800">{{res.student_name}}</td>
              <td class="px-6 py-4 text-slate-600">{{res.student_email}}</td>
              <td class="px-6 py-4 text-slate-500 text-sm">{{res.start_time | date:'medium'}}</td>
              <td class="px-6 py-4">
                <div class="flex items-center gap-2">
                  <span class="text-lg font-bold text-primary-600">{{res.score}}</span>
                  <span class="text-slate-400">pts</span>
                </div>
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
                No students have attempted this exam yet.
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `
})
export class StudentResultsComponent implements OnInit {
    http = inject(HttpClient);
    route = inject(ActivatedRoute);
    results: any[] = [];

    ngOnInit() {
        this.route.params.subscribe(params => {
            const examId = params['id'];
            if (examId) {
                this.http.get<any[]>(`http://localhost:5000/api/student-exams/exam/${examId}/results`).subscribe(res => {
                    this.results = res;
                });
            }
        });
    }
}
