import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { interval, Subscription } from 'rxjs';

@Component({
  selector: 'app-exam-view',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './exam-view.component.html'
})
export class ExamViewComponent implements OnInit, OnDestroy {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private apiService = inject(ApiService);

  exam: any;
  currentQuestionIndex = 0;
  selectedAnswers: { [key: string]: string } = {};
  timeLeft = '00:00';
  secondsRemaining = 0;
  timerSubscription?: Subscription;
  submitted = false;
  score = 0;

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.apiService.getExamById(id).subscribe(res => {
        this.exam = res;
        this.startTimer();
      });
    }
  }

  get currentQuestion() {
    return this.exam?.Questions?.[this.currentQuestionIndex];
  }

  startTimer() {
    this.secondsRemaining = (this.exam?.durationMinutes || 60) * 60;
    this.timerSubscription = interval(1000).subscribe(() => {
      this.secondsRemaining--;
      this.updateTimerDisplay();
      if (this.secondsRemaining <= 0) {
        this.submitExam();
      }
    });
  }

  updateTimerDisplay() {
    const mins = Math.floor(this.secondsRemaining / 60);
    const secs = this.secondsRemaining % 60;
    this.timeLeft = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }

  selectOption(opt: any) {
    this.selectedAnswers[this.currentQuestion.id] = opt.id;
  }

  nextQuestion() {
    if (this.currentQuestionIndex < this.exam.Questions.length - 1) {
      this.currentQuestionIndex++;
    }
  }

  prevQuestion() {
    if (this.currentQuestionIndex > 0) {
      this.currentQuestionIndex--;
    }
  }

  submitExam() {
    this.timerSubscription?.unsubscribe();
    this.calculateScore();
    this.submitted = true;
  }

  calculateScore() {
    let correctCount = 0;
    this.exam.Questions.forEach((q: any) => {
      const selectedOptId = this.selectedAnswers[q.id];
      const correctOpt = q.options.find((o: any) => o.isCorrect);
      if (selectedOptId === correctOpt?.id) {
        correctCount++;
      }
    });
    this.score = Math.round((correctCount / this.exam.Questions.length) * 100);
  }

  ngOnDestroy() {
    this.timerSubscription?.unsubscribe();
  }
}
