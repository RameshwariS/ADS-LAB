import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-user-management',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="space-y-6">
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-bold text-slate-800">User Management</h1>
          <p class="text-slate-500">Manage all users and their roles in the system.</p>
        </div>
        <button (click)="showForm = !showForm" class="bg-primary-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-primary-700 transition-all">
          {{showForm ? 'Cancel' : 'Add New User'}}
        </button>
      </div>

      <!-- Add User Form -->
      <div *ngIf="showForm" class="glass-card p-6 rounded-2xl animate-in fade-in duration-300">
        <h2 class="text-xl font-bold mb-6 text-slate-800">Add New User</h2>
        <form (ngSubmit)="addUser()" class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium mb-1">Name</label>
            <input type="text" name="name" [(ngModel)]="newUser.name" required class="w-full px-4 py-2 border rounded-lg">
          </div>
          <div>
            <label class="block text-sm font-medium mb-1">Email</label>
            <input type="email" name="email" [(ngModel)]="newUser.email" required class="w-full px-4 py-2 border rounded-lg">
          </div>
          <div>
            <label class="block text-sm font-medium mb-1">Password</label>
            <input type="password" name="password" [(ngModel)]="newUser.password" required class="w-full px-4 py-2 border rounded-lg">
          </div>
          <div>
            <label class="block text-sm font-medium mb-1">Role</label>
            <select name="role" [(ngModel)]="newUser.role" class="w-full px-4 py-2 border rounded-lg">
              <option value="Admin">Admin</option>
              <option value="Teacher">Teacher</option>
              <option value="TA">TA</option>
              <option value="Student">Student</option>
            </select>
          </div>
          <div class="md:col-span-2 pt-2">
            <button type="submit" class="bg-primary-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-primary-700 transition-all">
              Save User
            </button>
          </div>
        </form>
      </div>

      <div class="glass-card rounded-2xl overflow-hidden shadow-sm">
        <table class="w-full text-left">
          <thead class="bg-slate-50 border-b border-slate-100">
            <tr>
              <th class="px-6 py-4 font-semibold text-slate-700">Name</th>
              <th class="px-6 py-4 font-semibold text-slate-700">Email</th>
              <th class="px-6 py-4 font-semibold text-slate-700">Role</th>
              <th class="px-6 py-4 font-semibold text-slate-700">Actions</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100 text-slate-600">
            <tr *ngFor="let user of users" class="hover:bg-slate-50/50 transition-colors">
              <td class="px-6 py-4 font-medium text-slate-800">{{user.name}}</td>
              <td class="px-6 py-4">{{user.email}}</td>
              <td class="px-6 py-4">
                <span class="px-2 py-1 rounded-md text-xs font-bold uppercase tracking-wider"
                      [ngClass]="{
                        'bg-blue-50 text-blue-600': user.role === 'Admin',
                        'bg-emerald-50 text-emerald-600': user.role === 'Teacher',
                        'bg-amber-50 text-amber-600': user.role === 'TA',
                        'bg-purple-50 text-purple-600': user.role === 'Student'
                      }">
                  {{user.role}}
                </span>
              </td>
              <td class="px-6 py-4 text-center">
                <button (click)="deleteUser(user.id)" class="text-rose-600 hover:text-rose-800 font-medium">Delete</button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `
})
export class UserManagementComponent implements OnInit {
  http = inject(HttpClient);
  users: any[] = [];
  showForm = false;
  newUser = { name: '', email: '', password: '', role: 'Student' };

  ngOnInit() {
    this.fetchUsers();
  }

  fetchUsers() {
    this.http.get<any[]>('http://localhost:5000/api/auth/users').subscribe(res => this.users = res);
  }

  addUser() {
    this.http.post('http://localhost:5000/api/auth/register', this.newUser).subscribe(() => {
      this.showForm = false;
      this.fetchUsers();
      this.newUser = { name: '', email: '', password: '', role: 'Student' };
    });
  }

  deleteUser(id: number) {
    if (confirm('Are you sure you want to delete this user?')) {
      this.http.delete(`http://localhost:5000/api/auth/users/${id}`).subscribe(() => this.fetchUsers());
    }
  }
}
