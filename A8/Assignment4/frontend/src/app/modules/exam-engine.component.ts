import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Router, ActivatedRoute } from '@angular/router';

declare var katex: any;

@Component({
  selector: 'app-exam-engine',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="max-w-4xl mx-auto space-y-6 py-8">
      <div *ngIf="loading" class="text-center py-20">
        <div class="animate-spin w-10 h-10 border-4 border-primary-600 border-t-transparent rounded-full mx-auto mb-4"></div>
        <p class="text-slate-500">Loading your exam...</p>
      </div>

      <div *ngIf="!loading && exam" class="space-y-6 animate-in fade-in duration-500">
        <div class="glass-card p-6 rounded-2xl flex items-center justify-between">
          <div>
            <h1 class="text-xl font-bold text-slate-800">{{exam.title}}</h1>
            <p class="text-slate-500">Course: {{exam.course_name || exam.course_id}}</p>
          </div>
          <div class="text-right">
            <div class="text-sm text-slate-500 uppercase font-semibold">Time Remaining</div>
            <div [class.text-rose-600]="timeLeft < 300" class="text-2xl font-bold transition-colors">{{formattedTime}}</div>
          </div>
        </div>

        <div *ngIf="currentQuestion" class="glass-card p-10 rounded-2xl space-y-8 min-h-[400px]">
          <div class="space-y-4">
            <span class="text-sm font-semibold text-primary-600 uppercase tracking-wider">Question {{currentIndex + 1}} of {{totalQuestions}}</span>
            <h2 class="text-2xl font-semibold text-slate-800 leading-tight" [innerHTML]="renderMath(currentQuestion.question_text)"></h2>
            <img *ngIf="currentQuestion.image_url" [src]="'http://localhost:5000' + currentQuestion.image_url" 
                 class="max-h-60 rounded-xl shadow-lg border-4 border-white mb-4 object-contain">
          </div>

          <div class="grid gap-4">
            <button *ngFor="let opt of currentQuestion.options; let i = index" 
                    (click)="selectOption(opt.option_id)"
                    [ngClass]="{'border-primary-600 bg-primary-50': selectedOptionId === opt.option_id, 'border-slate-200 hover:border-primary-300': selectedOptionId !== opt.option_id}"
                    class="flex items-center gap-4 p-5 rounded-2xl border-2 transition-all text-left group">
              <div [ngClass]="{'bg-primary-600 text-white': selectedOptionId === opt.option_id, 'bg-slate-100 text-slate-400 group-hover:bg-slate-200': selectedOptionId !== opt.option_id}"
                   class="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold shrink-0 transition-colors">
                {{getChar(i)}}
              </div>
              <span class="font-medium text-slate-700">{{opt.option_text}}</span>
            </button>
          </div>
        </div>

        <div class="flex items-center justify-between">
          <button [disabled]="currentIndex === 0" (click)="prev()" 
                  class="px-6 py-3 rounded-xl border border-slate-200 font-medium hover:bg-slate-50 disabled:opacity-50 transition-colors">
            Previous
          </button>
          <button *ngIf="currentIndex < totalQuestions - 1" (click)="next()" 
                  class="bg-primary-600 text-white px-8 py-3 rounded-xl font-semibold hover:bg-primary-700 shadow-lg shadow-primary-200 active:scale-95 transition-all">
            Next Question
          </button>
          <button *ngIf="currentIndex === totalQuestions - 1" (click)="submit()" 
                  class="bg-emerald-600 text-white px-10 py-3 rounded-xl font-bold hover:bg-emerald-700 shadow-lg shadow-emerald-200 active:scale-95 transition-all">
            Submit Exam
          </button>
        </div>
      </div>
    </div>
  `
})
export class ExamEngineComponent implements OnInit {
  http = inject(HttpClient);
  router = inject(Router);
  route = inject(ActivatedRoute);

  exam: any;
  questions: any[] = [];
  currentIndex = 0;
  totalQuestions = 0;
  selectedOptionId: number | null = null;
  attemptId: number | null = null;
  timeLeft = 0;
  timer: any;
  loading = true;

  get currentQuestion() { return this.questions[this.currentIndex]; }
  get formattedTime() {
    const m = Math.floor(this.timeLeft / 60);
    const s = this.timeLeft % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  }

  getChar(index: number) { return String.fromCharCode(65 + index); }

  renderMath(text: string): string {
    if (!text) return '';
    return text.replace(/\$(.*?)\$/g, (match, formula) => {
      try {
        return katex.renderToString(formula, { throwOnError: false });
      } catch (e) {
        return match;
      }
    });
  }

  ngOnInit() {
    this.route.params.subscribe(params => {
      const examId = params['id'];
      if (examId) {
        this.loadExam(examId);
      }
    });
  }

  loadExam(id: string) {
    this.loading = true;
    // Fetch specifically this exam details
    this.http.get(`http://localhost:5000/api/exams/published`).subscribe((exams: any) => {
      this.exam = exams.find((e: any) => e.exam_id == id);

      if (this.exam) {
        this.timeLeft = this.exam.duration_minutes * 60;
        this.startTimer();
        this.fetchQuestions(this.exam.course_id);

        this.http.post('http://localhost:5000/api/student-exams/start/' + this.exam.exam_id, {}).subscribe({
          next: (res: any) => {
            this.attemptId = res.attempt_id;
            this.loading = false;
          },
          error: (err) => {
            alert(err.error?.message || 'Failed to start exam');
            this.router.navigate(['/exams']);
          }
        });
      } else {
        alert('Exam not found or not published');
        this.router.navigate(['/exams']);
      }
    });
  }

  fetchQuestions(courseId: number) {
    this.http.get<any[]>('http://localhost:5000/api/questions/course/' + courseId).subscribe(res => {
      this.questions = res.filter(q => q.status === 'approved');
      this.totalQuestions = this.questions.length;
    });
  }

  startTimer() {
    if (this.timer) clearInterval(this.timer);
    this.timer = setInterval(() => {
      if (this.timeLeft > 0) this.timeLeft--;
      else this.submit();
    }, 1000);
  }

  selectOption(id: number) {
    this.selectedOptionId = id;
    if (this.attemptId && this.currentQuestion) {
      this.http.post('http://localhost:5000/api/student-exams/save-answer', {
        attempt_id: this.attemptId,
        question_id: this.currentQuestion.question_id,
        selected_option_id: id
      }).subscribe();
    }
  }

  next() {
    if (this.currentIndex < this.totalQuestions - 1) {
      this.currentIndex++;
      this.selectedOptionId = null;
    }
  }

  prev() {
    if (this.currentIndex > 0) {
      this.currentIndex--;
      this.selectedOptionId = null;
    }
  }

  submit() {
    if (confirm('Are you sure you want to submit the exam?')) {
      clearInterval(this.timer);
      this.http.post(`http://localhost:5000/api/student-exams/submit/${this.attemptId}`, {}).subscribe((res: any) => {
        alert(`Exam Submitted Successfully! Your Score: ${res.score}/${res.total_marks}`);
        this.router.navigate(['/dashboard']);
      });
    }
  }
}
