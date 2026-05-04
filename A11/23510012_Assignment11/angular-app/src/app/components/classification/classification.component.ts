import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Neo4jService, Paper, ClassificationResult } from '../../services/neo4j.service';
import { MatSnackBar } from '@angular/material/snack-bar';

@Component({
  selector: 'app-classification',
  template: `
    <h2 style="color:#1565c0;margin-bottom:4px">
      <mat-icon style="vertical-align:middle">category</mat-icon>
      Classification Browser
    </h2>
    <p style="color:#666;margin-top:0">
      Query (b) – Show the full classification hierarchy of a paper
    </p>

    <mat-tab-group>

      <!-- TAB 1: Classify a specific paper -->
      <mat-tab label="📄 Classify a Paper">
        <div style="padding:20px">
          <mat-card style="max-width:600px;padding:20px;margin-bottom:20px">
            <form [formGroup]="form" (ngSubmit)="classify()">
              <mat-form-field appearance="outline" style="width:100%">
                <mat-label>Paper ID</mat-label>
                <input matInput formControlName="paperId" placeholder="e.g. P007">
                <mat-hint>Enter the paperId to see its full classification path</mat-hint>
              </mat-form-field>
              <br>
              <button mat-raised-button color="primary" type="submit"
                      [disabled]="form.invalid || loading" style="margin-top:12px">
                <mat-spinner *ngIf="loading" diameter="18"
                             style="display:inline-block;margin-right:6px"></mat-spinner>
                <mat-icon *ngIf="!loading">account_tree</mat-icon>
                Get Classification
              </button>
            </form>
          </mat-card>

          <!-- Result -->
          <mat-card *ngIf="classResult" style="max-width:600px;padding:20px;border-left:4px solid #1565c0">
            <h3 style="margin-top:0;color:#1565c0">{{classResult.paper}}</h3>

            <p style="color:#555;margin-bottom:12px">
              <mat-icon style="vertical-align:middle;font-size:18px">label</mat-icon>
              Full Classification:
              <strong style="color:#1565c0"> {{classResult.fullClassification}}</strong>
            </p>

            <!-- Breadcrumb visualization -->
            <mat-chip-listbox style="display:flex;align-items:center;flex-wrap:wrap;gap:4px;margin-top:8px">
              <ng-container *ngFor="let node of classResult.classificationPath; let last = last">
                <mat-chip-option [color]="last ? 'primary' : ''" [selected]="last"
                                 style="font-size:13px" [selectable]="false">
                  {{node}}
                </mat-chip-option>
                <mat-icon *ngIf="!last" style="color:#aaa;font-size:18px">chevron_right</mat-icon>
              </ng-container>
            </mat-chip-listbox>
          </mat-card>

          <div *ngIf="notFound" style="color:#888;margin-top:16px">
            Paper "{{form.value.paperId}}" not found or has no classification.
          </div>

          <!-- Sample hint -->
          <mat-card style="max-width:600px;margin-top:16px;padding:14px;background:#fffde7">
            <mat-icon style="color:#f57f17;vertical-align:middle">lightbulb</mat-icon>
            <strong> Sample Paper IDs:</strong>
            <p style="margin:4px 0 0;font-size:13px">
              <code>P001</code> → Computer Science / Databases / Relational<br>
              <code>P007</code> → Computer Science / Machine Learning / Neural Networks<br>
              <code>P008</code> → Computer Science / Machine Learning / Reinforcement Learning
            </p>
          </mat-card>
        </div>
      </mat-tab>

      <!-- TAB 2: Browse by classification -->
      <mat-tab label="🗂 Browse by Classification">
        <div style="padding:20px">
          <mat-form-field appearance="outline" style="max-width:400px;width:100%">
            <mat-label>Top-Level Classification</mat-label>
            <mat-select [(ngModel)]="selectedClass" (ngModelChange)="browseClass()">
              <mat-option value="Databases">Databases</mat-option>
              <mat-option value="Machine Learning">Machine Learning</mat-option>
              <mat-option value="Artificial Intelligence">Artificial Intelligence</mat-option>
              <mat-option value="Computer Science">Computer Science (All)</mat-option>
            </mat-select>
          </mat-form-field>

          <div *ngIf="classPapers.length > 0" style="margin-top:16px">
            <h4>Papers under "{{selectedClass}}" ({{classPapers.length}} results)</h4>
            <mat-card *ngFor="let p of classPapers" style="margin-bottom:8px;padding:10px">
              <span style="font-size:13px;color:#1565c0"><strong>{{p.paperId}}</strong></span>
              &nbsp; {{p.title}}
            </mat-card>
          </div>

          <mat-spinner *ngIf="loadingBrowse" diameter="32" style="margin-top:16px"></mat-spinner>
        </div>
      </mat-tab>

    </mat-tab-group>
  `
})
export class ClassificationComponent {
  form:          FormGroup;
  classResult:   ClassificationResult | null = null;
  classPapers:   Paper[] = [];
  selectedClass  = '';
  loading        = false;
  loadingBrowse  = false;
  notFound       = false;

  constructor(
    private fb:    FormBuilder,
    private neo:   Neo4jService,
    private snack: MatSnackBar
  ) {
    this.form = this.fb.group({ paperId: ['', Validators.required] });
  }

  async classify() {
    if (this.form.invalid) return;
    this.loading = true; this.classResult = null; this.notFound = false;
    try {
      this.classResult = await this.neo.getClassification(this.form.value.paperId);
      if (!this.classResult) this.notFound = true;
    } catch(e: any) {
      this.snack.open('Neo4j error: ' + e.message, 'Close', { duration: 5000 });
    } finally { this.loading = false; }
  }

  async browseClass() {
    if (!this.selectedClass) return;
    this.loadingBrowse = true; this.classPapers = [];
    try {
      this.classPapers = await this.neo.getPapersByClassification(this.selectedClass);
    } catch(e: any) {
      this.snack.open('Neo4j error: ' + e.message, 'Close', { duration: 5000 });
    } finally { this.loadingBrowse = false; }
  }
}
