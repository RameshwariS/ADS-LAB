import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="space-y-8">
      <div>
        <h1 class="text-2xl font-bold text-slate-800">Welcome back, {{auth.currentUser()?.name}}!</h1>
        <p class="text-slate-500">Role: {{auth.getRole()}}</p>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <!-- Generic Stats -->
        <div class="glass-card p-6 rounded-2xl bg-white/50 border border-white/20">
          <h3 class="text-slate-500 font-medium mb-1">Total Exams</h3>
          <div class="text-3xl font-bold text-slate-800">{{stats.totalExams || stats.examsCreated || 0}}</div>
        </div>

        <div *ngIf="auth.getRole() === 'Admin'" class="glass-card p-6 rounded-2xl bg-white/50 border border-white/20">
          <h3 class="text-slate-500 font-medium mb-1">Total Students</h3>
          <div class="text-3xl font-bold text-slate-800">{{stats.totalStudents || 0}}</div>
        </div>

        <div *ngIf="auth.getRole() === 'Teacher' || auth.getRole() === 'TA'" class="glass-card p-6 rounded-2xl bg-white/50 border border-white/20">
          <h3 class="text-slate-500 font-medium mb-1">Questions Created</h3>
          <div class="text-3xl font-bold text-slate-800">{{stats.questionsCreated || 0}}</div>
        </div>
      </div>

      <!-- Live student Status Indicators -->
      <div class="space-y-4">
        <h2 class="text-xl font-bold text-slate-800">Exam Live Status Indicators</h2>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div class="glass-card p-6 rounded-2xl border-l-4 border-emerald-500 bg-emerald-50/30">
            <h3 class="text-emerald-700 font-semibold mb-1">Completed</h3>
            <div class="text-3xl font-bold text-emerald-900">{{studentStats.completed}}</div>
            <p class="text-xs text-emerald-600 mt-1">Successfully submitted exams</p>
          </div>

          <div class="glass-card p-6 rounded-2xl border-l-4 border-amber-500 bg-amber-50/30">
            <h3 class="text-amber-700 font-semibold mb-1">Ongoing</h3>
            <div class="text-3xl font-bold text-amber-900">{{studentStats.ongoing}}</div>
            <p class="text-xs text-amber-600 mt-1">Students currently attempting</p>
          </div>

          <div class="glass-card p-6 rounded-2xl border-l-4 border-rose-500 bg-rose-50/30">
            <h3 class="text-rose-700 font-semibold mb-1">Terminated</h3>
            <div class="text-3xl font-bold text-rose-900">{{studentStats.terminated}}</div>
            <p class="text-xs text-rose-600 mt-1">Interrupted or timed out</p>
          </div>
        </div>
      </div>
    </div>
  `
})
export class DashboardComponent implements OnInit {
  http = inject(HttpClient);
  auth = inject(AuthService);
  stats: any = {};
  studentStats: any = { ongoing: 0, completed: 0, terminated: 0 };

  ngOnInit() {
    this.loadStats();
  }

  loadStats() {
    const role = this.auth.getRole();
    const endpoint = role === 'Admin' ? 'admin' : (role === 'Teacher' ? 'teacher' : 'admin');
    this.http.get('http://localhost:5000/api/dashboards/' + endpoint).subscribe((res: any) => {
      this.stats = res;
      if (role === 'Admin') {
        this.studentStats = {
          ongoing: res.ongoing || 0,
          completed: res.completed || 0,
          terminated: res.terminated || 0
        };
      } else if (role === 'Teacher') {
        this.studentStats = res.studentStats || this.studentStats;
      }
    });
  }
}
