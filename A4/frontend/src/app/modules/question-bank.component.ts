import { Component, inject, OnInit, AfterViewChecked } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../services/auth.service';

declare var katex: any;

@Component({
  selector: 'app-question-bank',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="space-y-6">
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-bold text-slate-800">Question Bank</h1>
          <p class="text-slate-500">Manage and contribute questions for courses.</p>
        </div>
        <button (click)="showForm = !showForm" 
                class="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition-all font-medium">
          {{showForm ? 'Cancel' : 'Add New Question'}}
        </button>
      </div>

      <!-- Add Question Form -->
      <div *ngIf="showForm" class="glass-card p-6 rounded-2xl animate-in fade-in duration-300">
        <h2 class="text-xl font-bold mb-6">Create New Question</h2>
        <form (ngSubmit)="saveQuestion()" class="space-y-4">
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium mb-1">Course ID</label>
              <input type="number" name="course_id" [(ngModel)]="newQuestion.course_id" required class="w-full px-4 py-2 border rounded-lg">
            </div>
            <div>
              <label class="block text-sm font-medium mb-1">Difficulty</label>
              <select name="difficulty" [(ngModel)]="newQuestion.difficulty_level" class="w-full px-4 py-2 border rounded-lg">
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
              </select>
            </div>
          </div>
          <div>
            <label class="block text-sm font-medium mb-1 line-clamp-1">Question Text (Use $...$ for math, e.g. $E=mc^2$)</label>
            <textarea name="text" [(ngModel)]="newQuestion.question_text" required class="w-full px-4 py-2 border rounded-lg h-24"></textarea>
            <div class="mt-2 p-3 bg-slate-50 rounded-lg border border-dashed border-slate-200">
              <p class="text-xs text-slate-400 mb-1 uppercase tracking-wider font-bold">Math Preview:</p>
              <div class="math-preview" [innerHTML]="renderMath(newQuestion.question_text)"></div>
            </div>
          </div>

          <div>
            <label class="block text-sm font-medium mb-1">Upload Image (Optional)</label>
            <input type="file" (change)="onFileSelected($event)" accept="image/*" class="w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-primary-50 file:text-primary-700 hover:file:bg-primary-100">
          </div>
          
          <div class="space-y-4">
            <div class="flex items-center justify-between">
              <label class="block text-sm font-medium">Options (Check the correct one)</label>
              <button type="button" (click)="addOption()" class="text-xs bg-slate-100 px-2 py-1 rounded hover:bg-slate-200">+ Add Option</button>
            </div>
            <div *ngFor="let opt of newQuestion.options; let i = index; trackBy: trackByFn" class="flex items-center gap-3">
              <input type="checkbox" [(ngModel)]="opt.isCorrect" [ngModelOptions]="{standalone: true}" class="w-4 h-4 text-primary-600">
              <input type="text" [(ngModel)]="opt.text" [ngModelOptions]="{standalone: true}" placeholder="Option text" class="flex-1 px-4 py-2 border rounded-lg">
              <button type="button" (click)="removeOption(i)" class="text-rose-500 hover:text-rose-700" [disabled]="newQuestion.options.length <= 2">✕</button>
            </div>
          </div>

          <div class="pt-4">
            <button type="submit" class="bg-primary-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-primary-700 w-full md:w-auto transition-all">
              Save Question
            </button>
          </div>
        </form>
      </div>

      <!-- Question List -->
      <div class="glass-card rounded-2xl overflow-hidden">
        <table class="w-full text-left">
          <thead class="bg-slate-50 border-b border-slate-100">
            <tr>
              <th class="px-6 py-4 font-semibold text-slate-700">Question</th>
              <th class="px-6 py-4 font-semibold text-slate-700">Course</th>
              <th class="px-6 py-4 font-semibold text-slate-700">Difficulty</th>
              <th class="px-6 py-4 font-semibold text-slate-700">Status</th>
              <th class="px-6 py-4 font-semibold text-slate-700">Actions</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            <tr *ngFor="let q of questions">
              <td class="px-6 py-4">
                <div [innerHTML]="renderMath(q.question_text)" class="math-content"></div>
                <img *ngIf="q.image_url" [src]="'http://localhost:5000' + q.image_url" class="mt-2 h-20 rounded shadow-sm border">
              </td>
              <td class="px-6 py-4">{{q.course_id}}</td>
              <td class="px-6 py-4">
                <span class="px-2 py-1 rounded-md text-xs font-medium" 
                      [ngClass]="{'bg-green-50 text-green-600': q.difficulty_level === 'Easy', 'bg-amber-50 text-amber-600': q.difficulty_level === 'Medium', 'bg-rose-50 text-rose-600': q.difficulty_level === 'Hard'}">
                  {{q.difficulty_level}}
                </span>
              </td>
              <td class="px-6 py-4">
                <span class="px-2 py-1 rounded-md text-xs font-medium"
                      [ngClass]="{'bg-slate-100 text-slate-600': q.status === 'draft', 'bg-emerald-50 text-emerald-600': q.status === 'approved'}">
                  {{q.status}}
                </span>
              </td>
              <td class="px-6 py-4 space-x-3">
                 <button *ngIf="auth.getRole() === 'Teacher' && q.status === 'draft'" 
                         (click)="approve(q.question_id)" class="text-emerald-600 font-medium hover:underline">Approve</button>
                 <button *ngIf="['TA', 'Teacher'].includes(auth.getRole() || '')"
                         (click)="deleteQuestion(q.question_id)" class="text-rose-600 font-medium hover:underline">Delete</button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `
})
export class QuestionBankComponent implements OnInit {
  http = inject(HttpClient);
  auth = inject(AuthService);
  questions: any[] = [];
  showForm = false;
  selectedFile: File | null = null;
  newQuestion = {
    course_id: 1,
    question_text: '',
    difficulty_level: 'Medium',
    options: [
      { text: '', isCorrect: false },
      { text: '', isCorrect: false }
    ],
    status: 'draft'
  };

  get headers() {
    return { Authorization: `Bearer ${this.auth.getToken()}` };
  }

  trackByFn(index: number, item: any) {
    return index;
  }

  addOption() {
    this.newQuestion.options.push({ text: '', isCorrect: false });
  }

  removeOption(index: number) {
    if (this.newQuestion.options.length > 2) {
      this.newQuestion.options.splice(index, 1);
    }
  }

  onFileSelected(event: any) {
    this.selectedFile = event.target.files[0];
  }

  renderMath(text: string): string {
    if (!text) return '';
    // Simple math extraction using $...$
    return text.replace(/\$(.*?)\$/g, (match, formula) => {
      try {
        return katex.renderToString(formula, { throwOnError: false });
      } catch (e) {
        return match;
      }
    });
  }

  ngOnInit() {
    this.fetchQuestions();
  }

  fetchQuestions() {
    this.http.get<any[]>('http://localhost:5000/api/questions/course/1', { headers: this.headers }).subscribe(res => this.questions = res);
  }

  saveQuestion() {
    const formData = new FormData();
    formData.append('course_id', this.newQuestion.course_id.toString());
    formData.append('question_text', this.newQuestion.question_text);
    formData.append('difficulty_level', this.newQuestion.difficulty_level);
    formData.append('options', JSON.stringify(this.newQuestion.options));
    formData.append('status', this.newQuestion.status);
    if (this.selectedFile) {
      formData.append('image', this.selectedFile);
    }

    this.http.post('http://localhost:5000/api/questions', formData, { headers: this.headers }).subscribe(() => {
      this.showForm = false;
      this.fetchQuestions();
      this.newQuestion.question_text = '';
      this.selectedFile = null;
    });
  }

  approve(id: number) {
    this.http.patch(`http://localhost:5000/api/questions/${id}/status`, { status: 'approved' }, { headers: this.headers }).subscribe(() => this.fetchQuestions());
  }

  deleteQuestion(id: number) {
    if (confirm('Are you sure you want to delete this question? This action cannot be undone.')) {
      this.http.delete(`http://localhost:5000/api/questions/${id}`, { headers: this.headers }).subscribe({
        next: () => this.fetchQuestions(),
        error: (err) => alert('Failed to delete question: ' + (err.error?.message || err.message))
      });
    }
  }
}
