import { Routes } from '@angular/router';
import { authGuard, roleGuard } from './guards/auth.guard';
import { LoginComponent } from './components/login/login.component';
import { LayoutComponent } from './components/layout/layout.component';
import { AdminDashboardComponent } from './components/dashboard/admin-dashboard/admin-dashboard.component';
import { InstructorDashboardComponent } from './components/dashboard/instructor-dashboard/instructor-dashboard.component';
import { StudentDashboardComponent } from './components/dashboard/student-dashboard/student-dashboard.component';
import { EntityManagerComponent } from './components/entity-manager/entity-manager.component';
import { ReportGeneratorComponent } from './components/report-generator/report-generator.component';

export const routes: Routes = [
    { path: 'login', component: LoginComponent },
    {
        path: '',
        component: LayoutComponent,
        canActivate: [authGuard],
        children: [
            { path: 'admin-dashboard', component: AdminDashboardComponent, canActivate: [roleGuard(['Admin'])] },
            { path: 'instructor-dashboard', component: InstructorDashboardComponent, canActivate: [roleGuard(['Instructor'])] },
            { path: 'student-dashboard', component: StudentDashboardComponent, canActivate: [roleGuard(['Student'])] },
            { path: 'manage/:entity', component: EntityManagerComponent },
            { path: 'reports', component: ReportGeneratorComponent },
            { path: '', redirectTo: 'login', pathMatch: 'full' }
        ]
    },
    { path: '**', redirectTo: '' }
];
