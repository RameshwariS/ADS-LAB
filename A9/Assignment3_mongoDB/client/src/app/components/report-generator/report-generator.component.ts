import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ReportService } from '../../services/report.service';

@Component({
    selector: 'app-report-generator',
    standalone: true,
    imports: [CommonModule, FormsModule],
    template: `
    <h2>Report Generator</h2>
    <div class="card">
      <div class="filter-row">
        <select [(ngModel)]="selectedEntity">
          <option *ngFor="let ent of entities" [value]="ent">{{ ent | titlecase }}</option>
        </select>
        <input type="text" [(ngModel)]="columns" placeholder="Columns (comma separated)">
        <button class="btn btn-primary" (click)="generate()">Generate Report</button>
        <button class="btn btn-secondary" (click)="export()">Export CSV</button>
      </div>
    </div>

    <div class="card" *ngIf="reportData">
      <h3>Results ({{ reportData.total }} total)</h3>
      <table>
        <thead>
          <tr><th *ngFor="let col of getKeys(reportData.data)">{{ col }}</th></tr>
        </thead>
        <tbody>
          <tr *ngFor="let row of reportData.data">
            <td *ngFor="let col of getKeys(reportData.data)">{{ row[col] }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  `,
    styles: [`
    .filter-row { display: flex; gap: 10px; align-items: center; }
    select, input { padding: 8px; border-radius: 4px; border: 1px solid #ccc; flex: 1; }
  `]
})
export class ReportGeneratorComponent {
    entities = ['classroom', 'department', 'course', 'instructor', 'section', 'student', 'takes'];
    selectedEntity = 'student';
    columns = '';
    reportData: any;

    constructor(private reportService: ReportService) { }

    generate() {
        this.reportService.getReport(this.selectedEntity, { columns: this.columns }).subscribe(res => {
            this.reportData = res;
        });
    }

    export() {
        this.reportService.exportCsv(this.selectedEntity);
    }

    getKeys(data: any[]) {
        return data.length > 0 ? Object.keys(data[0]) : [];
    }
}
