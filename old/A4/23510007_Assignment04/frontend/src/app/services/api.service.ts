import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:5000/api';

  private getHeaders() {
    const token = localStorage.getItem('token');
    return new HttpHeaders().set('x-auth-token', token || '');
  }

  // Questions
  getQuestions(): Observable<any> {
    return this.http.get(`${this.apiUrl}/questions`, { headers: this.getHeaders() });
  }

  createQuestion(questionData: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/questions`, questionData, { headers: this.getHeaders() });
  }

  updateQuestion(id: string, questionData: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/questions/${id}`, questionData, { headers: this.getHeaders() });
  }

  // Exams
  getExams(): Observable<any> {
    return this.http.get(`${this.apiUrl}/exams`, { headers: this.getHeaders() });
  }

  getExamById(id: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/exams/${id}`, { headers: this.getHeaders() });
  }

  createExam(examData: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/exams`, examData, { headers: this.getHeaders() });
  }
}
