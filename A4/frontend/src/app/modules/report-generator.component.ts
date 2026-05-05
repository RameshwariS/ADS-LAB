import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-report-generator',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="space-y-6">
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-bold text-slate-800">Generic Report Generator</h1>
          <p class="text-slate-500">List and filter data from any table in the system.</p>
        </div>
      </div>

      <div class="glass-card p-6 rounded-2xl">
        <form (ngSubmit)="generateReport()" class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label class="block text-sm font-medium mb-1">Select Table</label>
            <select name="table" [(ngModel)]="config.table" class="w-full px-4 py-2 border rounded-lg">
              <option value="users">Users</option>
              <option value="courses">Courses</option>
              <option value="questions">Questions</option>
              <option value="exams">Exams</option>
              <option value="student_exam">Student Attempts</option>
            </select>
          </div>
          <div class="md:col-span-2">
            <label class="block text-sm font-medium mb-1">Columns (comma separated)</label>
            <input type="text" name="columns" [(ngModel)]="columnsInput" 
                   placeholder="e.g. name, email, role" class="w-full px-4 py-2 border rounded-lg">
          </div>
          <button type="submit" class="bg-primary-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-primary-700 transition-all">
            Generate Data
          </button>
        </form>
      </div>

      <div *ngIf="data.length > 0" class="glass-card rounded-2xl overflow-hidden animate-in fade-in slide-in-from-bottom-5 duration-500">
        <div class="overflow-x-auto">
          <table class="w-full text-left">
            <thead class="bg-slate-50 border-b border-slate-100">
              <tr>
                <th *ngFor="let col of getColumns()" class="px-6 py-4 font-semibold text-slate-700 capitalize">{{col}}</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              <tr *ngFor="let row of data">
                <td *ngFor="let col of getColumns()" class="px-6 py-4 text-slate-600">{{row[col]}}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `
})
export class ReportGeneratorComponent {
  http = inject(HttpClient);
  config = {
    table: 'users',
    columns: ['name', 'email', 'role'],
    filters: []
  };
  columnsInput = 'name, email, role';
  data: any[] = [];

  generateReport() {
    this.config.columns = this.columnsInput.split(',').map(s => s.trim()).filter(s => s !== '');
    this.http.post<any[]>('http://localhost:5000/api/reports/generate', this.config).subscribe({
      next: (res) => this.data = res,
      error: (err) => alert('Error: ' + err.error?.message)
    });
  }

  getColumns() {
    return this.data.length > 0 ? Object.keys(this.data[0]) : [];
  }
}
