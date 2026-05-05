import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';

@Component({
    selector: 'app-entity-manager',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule],
    template: `
    <h2>Manage {{ entity | titlecase }}</h2>
    
    <div class="card">
      <form [formGroup]="form" (ngSubmit)="save()">
        <div *ngFor="let field of fields" class="form-group">
          <label>{{ field }}</label>
          <input [type]="field === 'salary' || field === 'budget' || field === 'capacity' ? 'number' : 'text'" 
                 [formControlName]="field">
        </div>
        <button type="submit" class="btn btn-primary">{{ editing ? 'Update' : 'Add' }}</button>
        <button type="button" class="btn btn-secondary" (click)="reset()">Cancel</button>
      </form>
    </div>

    <div class="card">
      <table>
        <thead>
          <tr>
            <th *ngFor="let field of fields">{{ field }}</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr *ngFor="let item of data">
            <td *ngFor="let field of fields">{{ item[field] }}</td>
            <td>
              <button class="btn btn-secondary btn-sm" (click)="edit(item)">Edit</button>
              <button class="btn btn-danger btn-sm" (click)="delete(item)">Delete</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  `,
    styles: [`
    .form-group { margin-bottom: 10px; }
    .btn-sm { padding: 4px 8px; font-size: 12px; margin-right: 5px; }
  `]
})
export class EntityManagerComponent implements OnInit {
    entity: string = '';
    fields: string[] = [];
    data: any[] = [];
    form: FormGroup;
    editing: boolean = false;
    currentPk: any = null;

    constructor(
        private route: ActivatedRoute,
        private api: ApiService,
        private fb: FormBuilder
    ) {
        this.form = this.fb.group({});
    }

    ngOnInit() {
        this.route.params.subscribe(params => {
            this.entity = params['entity'];
            this.loadData();
        });
    }

    loadData() {
        this.api.getAll(this.entity).subscribe(res => {
            this.data = res;
            if (res.length > 0) {
                this.fields = Object.keys(res[0]);
                this.initForm();
            }
        });
    }

    initForm() {
        const group: any = {};
        this.fields.forEach(f => group[f] = ['']);
        this.form = this.fb.group(group);
    }

    save() {
        if (this.editing) {
            this.api.update(this.entity, this.currentPk, this.form.value).subscribe(() => {
                this.loadData();
                this.reset();
            });
        } else {
            this.api.create(this.entity, this.form.value).subscribe(() => {
                this.loadData();
                this.reset();
            });
        }
    }

    edit(item: any) {
        this.editing = true;
        this.form.patchValue(item);
        // Rough PK extraction (usually id or ID or composite)
        this.currentPk = item; // Over-simplified for demo
    }

    delete(item: any) {
        if (confirm('Are you sure?')) {
            this.api.delete(this.entity, item).subscribe(() => this.loadData());
        }
    }

    reset() {
        this.editing = false;
        this.form.reset();
    }
}
