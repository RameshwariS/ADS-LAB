import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Neo4jService, Paper, CitationPath } from '../../services/neo4j.service';
import { MatSnackBar } from '@angular/material/snack-bar';

@Component({
  selector: 'app-citation',
  template: `
    <h2 style="color:#1565c0;margin-bottom:4px">
      <mat-icon style="vertical-align:middle">account_tree</mat-icon>
      Citation Path Finder
    </h2>
    <p style="color:#666;margin-top:0">
      Query (a) – Does Paper A cite Paper B? Direct or indirect (up to 6 hops)?
    </p>

    <mat-card style="max-width:700px;padding:24px;margin-bottom:24px">
      <form [formGroup]="form" (ngSubmit)="findPath()">
        <mat-form-field appearance="outline" style="width:100%;margin-bottom:8px">
          <mat-label>Paper A – Paper ID (source)</mat-label>
          <input matInput formControlName="paperAId" placeholder="e.g. P001">
          <mat-hint>The paper that may be doing the citing</mat-hint>
        </mat-form-field>

        <mat-form-field appearance="outline" style="width:100%;margin-bottom:8px">
          <mat-label>Paper B – Paper ID (target)</mat-label>
          <input matInput formControlName="paperBId" placeholder="e.g. P005">
          <mat-hint>The paper that may be cited</mat-hint>
        </mat-form-field>

        <button mat-raised-button color="primary" type="submit"
                [disabled]="form.invalid || loading" style="margin-top:8px">
          <mat-spinner *ngIf="loading" diameter="18"
                       style="display:inline-block;margin-right:8px"></mat-spinner>
          <mat-icon *ngIf="!loading">travel_explore</mat-icon>
          Find Citation Path
        </button>
      </form>
    </mat-card>

    <!-- Result -->
    <div *ngIf="result">
      <mat-card [style.border-left]="result.citationExists ? '4px solid #4caf50' : '4px solid #f44336'"
                style="max-width:700px;padding:20px">
        <mat-card-header>
          <mat-card-title>
            <mat-icon [style.color]="result.citationExists ? '#4caf50' : '#f44336'">
              {{result.citationExists ? 'check_circle' : 'cancel'}}
            </mat-icon>
            &nbsp;
            {{result.citationExists ? 'Citation path found!' : 'No citation path exists'}}
          </mat-card-title>
        </mat-card-header>

        <mat-card-content style="margin-top:16px">
          <div style="display:flex;gap:24px;flex-wrap:wrap;margin-bottom:16px">
            <div>
              <strong>From:</strong><br>
              <span style="color:#1565c0">{{result.fromPaper || form.value.paperAId}}</span>
            </div>
            <div style="align-self:center;font-size:20px;color:#888">→</div>
            <div>
              <strong>To:</strong><br>
              <span style="color:#1565c0">{{result.toPaper || form.value.paperBId}}</span>
            </div>
          </div>

          <div *ngIf="result.citationExists" style="margin-bottom:12px">
            <mat-chip-listbox>
              <mat-chip-option color="primary" selected [selectable]="false">
                {{result.hops}} hop{{result.hops === 1 ? '' : 's'}}
              </mat-chip-option>
              <mat-chip-option *ngIf="result.hops === 1" color="accent" selected [selectable]="false">Direct Citation</mat-chip-option>
              <mat-chip-option *ngIf="result.hops && result.hops > 1" color="warn" selected [selectable]="false">Indirect Citation</mat-chip-option>
            </mat-chip-listbox>
          </div>

          <!-- Citation chain visualization -->
          <div *ngIf="result.citationExists && result.pathTitles.length > 0">
            <h4 style="margin-bottom:8px">Citation Chain:</h4>
            <div style="display:flex;flex-wrap:wrap;align-items:center;gap:4px">
              <ng-container *ngFor="let title of result.pathTitles; let i = index; let last = last">
                <mat-card style="padding:8px 12px;background:#e3f2fd;min-width:120px;max-width:200px;font-size:13px">
                  <strong>{{i===0 ? 'Paper A' : i===result.pathTitles.length-1 ? 'Paper B' : 'Via'}}</strong>
                  <br>{{title}}
                </mat-card>
                <mat-icon *ngIf="!last" style="color:#1565c0">arrow_forward</mat-icon>
              </ng-container>
            </div>
          </div>

          <div *ngIf="!result.citationExists" style="color:#888;margin-top:8px">
            No citation chain exists between these papers within 6 hops.
          </div>
        </mat-card-content>
      </mat-card>
    </div>

    <!-- Sample Paper IDs hint -->
    <mat-card style="max-width:700px;margin-top:20px;padding:16px;background:#fffde7">
      <mat-icon style="color:#f57f17">lightbulb</mat-icon>
      <strong> Sample Paper IDs (for demo data):</strong>
      <p style="margin:8px 0 0;font-size:13px">
        Try: Paper A = <code>P013</code>, Paper B = <code>P006</code> → indirect path via P011<br>
        Try: Paper A = <code>P005</code>, Paper B = <code>P001</code> → indirect (P005→P004→P001)<br>
        Try: Paper A = <code>P002</code>, Paper B = <code>P001</code> → direct citation
      </p>
    </mat-card>
  `
})
export class CitationComponent {
  form:    FormGroup;
  result:  CitationPath | null = null;
  loading  = false;

  constructor(
    private fb:  FormBuilder,
    private neo: Neo4jService,
    private snack: MatSnackBar
  ) {
    this.form = this.fb.group({
      paperAId: ['', Validators.required],
      paperBId: ['', Validators.required],
    });
  }

  async findPath() {
    if (this.form.invalid) return;
    this.loading = true; this.result = null;
    try {
      const { paperAId, paperBId } = this.form.value;
      this.result = await this.neo.findCitationPath(paperAId, paperBId);
    } catch(e: any) {
      this.snack.open('Neo4j error: ' + e.message, 'Close', { duration: 5000 });
    } finally { this.loading = false; }
  }
}
