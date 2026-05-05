import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { AuthService } from '../../services/auth.service';
import { ReportViewComponent } from '../report-view/report-view.component';

@Component({
  selector: 'app-teacher-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, ReportViewComponent],
  templateUrl: './teacher-dashboard.component.html'
})
export class TeacherDashboardComponent implements OnInit {
  private apiService = inject(ApiService);
  private authService = inject(AuthService);

  activeTab = 'questions';
  questions: any[] = [];
  exams: any[] = [];

  newQuestion = {
    id: null,
    questionText: '',
    imageUrl: '',
    mathExpression: '',
    difficulty: 'Medium',
    options: [
      { optionText: '', isCorrect: false },
      { optionText: '', isCorrect: false },
      { optionText: '', isCorrect: false },
      { optionText: '', isCorrect: false }
    ]
  };

  newExam = {
    title: '',
    description: '',
    durationMinutes: 60,
    startTime: '',
    endTime: '',
    questionIds: [] as string[]
  };

  ngOnInit() {
    this.loadQuestions();
    this.loadExams();
  }

  loadQuestions() {
    this.apiService.getQuestions().subscribe(res => this.questions = res);
  }

  loadExams() {
    this.apiService.getExams().subscribe(res => this.exams = res);
  }

  saveQuestion() {
    if (this.newQuestion.id) {
      this.apiService.updateQuestion(this.newQuestion.id, this.newQuestion).subscribe(() => {
        this.resetForm();
        this.loadQuestions();
      });
    } else {
      this.apiService.createQuestion(this.newQuestion).subscribe(() => {
        this.resetForm();
        this.loadQuestions();
      });
    }
  }

  toggleQuestionForExam(qId: string) {
    const index = this.newExam.questionIds.indexOf(qId);
    if (index > -1) {
      this.newExam.questionIds.splice(index, 1);
    } else {
      this.newExam.questionIds.push(qId);
    }
  }

  saveExam() {
    if (!this.newExam.title || this.newExam.questionIds.length === 0) {
      alert('Please enter a title and select at least one question');
      return;
    }
    this.apiService.createExam(this.newExam).subscribe(() => {
      this.newExam = { title: '', description: '', durationMinutes: 60, startTime: '', endTime: '', questionIds: [] };
      this.loadExams();
      alert('Exam created successfully!');
    });
  }

  editQuestion(q: any) {
    this.newQuestion = JSON.parse(JSON.stringify(q));
    this.activeTab = 'questions';
  }

  resetForm() {
    this.newQuestion = {
      id: null,
      questionText: '',
      imageUrl: '',
      mathExpression: '',
      difficulty: 'Medium',
      options: [
        { optionText: '', isCorrect: false },
        { optionText: '', isCorrect: false },
        { optionText: '', isCorrect: false },
        { optionText: '', isCorrect: false }
      ]
    };
  }

  logout() {
    this.authService.logout();
  }
}
