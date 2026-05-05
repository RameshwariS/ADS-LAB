import { Routes } from '@angular/router';
import { LoginComponent } from './components/login.component';
import { MainLayoutComponent } from './components/main-layout.component';

import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
    { path: 'login', component: LoginComponent },
    {
        path: '',
        component: MainLayoutComponent,
        canActivate: [authGuard],
        children: [
            { path: 'dashboard', loadComponent: () => import('./modules/dashboard.component').then(m => m.DashboardComponent) },
            { path: 'questions', loadComponent: () => import('./modules/question-bank.component').then(m => m.QuestionBankComponent) },
            { path: 'admin/users', loadComponent: () => import('./modules/user-management.component').then(m => m.UserManagementComponent) },
            { path: 'admin/courses', loadComponent: () => import('./modules/course-management.component').then(m => m.CourseManagementComponent) },
            { path: 'reports', loadComponent: () => import('./modules/report-generator.component').then(m => m.ReportGeneratorComponent) },
            { path: 'exams', loadComponent: () => import('./modules/available-exams.component').then(m => m.AvailableExamsComponent) },
            { path: 'exams/take/:id', loadComponent: () => import('./modules/exam-engine.component').then(m => m.ExamEngineComponent) },
            { path: 'exams/manage', loadComponent: () => import('./modules/exam-management.component').then(m => m.ExamManagementComponent) },
            { path: 'exams/results/:id', loadComponent: () => import('./modules/student-results.component').then(m => m.StudentResultsComponent) },
            { path: 'results', loadComponent: () => import('./modules/result-history.component').then(m => m.ResultHistoryComponent) },
            { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
        ]
    },
    { path: '**', redirectTo: 'login' }
];
