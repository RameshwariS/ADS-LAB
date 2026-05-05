import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-report-view',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './report-view.component.html'
})
export class ReportViewComponent {
  @Input() reportData: any[] = [
    { studentName: 'Nandini Patil', examTitle: 'Midterm ADS', status: 'Completed', score: 85, date: '2026-02-10' },
    { studentName: 'Aditya Shinde', examTitle: 'Midterm ADS', status: 'Ongoing', score: 0, date: '2026-02-14' },
    { studentName: 'Rahul More', examTitle: 'Mock Test 1', status: 'Terminated', score: 10, date: '2026-02-11' },
    { studentName: 'Snehal Deshmukh', examTitle: 'Mock Test 1', status: 'Completed', score: 45, date: '2026-02-12' }
  ];
}
