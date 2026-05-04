import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Neo4jService, Paper, TopCitedPaper, CoAuthorResult } from '../../services/neo4j.service';
import { MatSnackBar } from '@angular/material/snack-bar';

@Component({
  selector: 'app-search',
  template: `
    <h2 style="color:#1565c0;margin-bottom:4px">
      <mat-icon style="vertical-align:middle">search</mat-icon>
      Search & Miscellaneous Queries
    </h2>
    <p style="color:#666;margin-top:0">Query (c) – User-defined queries on the Research Papers Graph</p>

    <mat-tab-group animationDuration="200ms">

      <!-- TAB 1: Search by Title -->
      <mat-tab label="🔍 Search Papers by Title">
        <div style="padding:20px">
          <form [formGroup]="titleForm" (ngSubmit)="searchByTitle()">
            <mat-form-field appearance="outline" style="width:100%;max-width:500px">
              <mat-label>Paper Title Keyword</mat-label>
              <input matInput formControlName="keyword" placeholder="e.g. Neural Networks">
              <mat-icon matSuffix>search</mat-icon>
            </mat-form-field>
            <br>
            <button mat-raised-button color="primary" type="submit" [disabled]="loading">
              <mat-spinner *ngIf="loading" diameter="18" style="display:inline-block;margin-right:6px"></mat-spinner>
              Search
            </button>
          </form>

          <div *ngIf="titleResults.length > 0" style="margin-top:20px">
            <h4>Results ({{titleResults.length}} papers found)</h4>
            <mat-card *ngFor="let p of titleResults" style="margin-bottom:10px;padding:12px">
              <strong>{{p.title}}</strong>
              <mat-chip-set style="margin-top:4px">
                <mat-chip>ID: {{p.paperId}}</mat-chip>
                <mat-chip *ngIf="p.year">Year: {{p.year}}</mat-chip>
              </mat-chip-set>
            </mat-card>
          </div>
          <div *ngIf="titleResults.length === 0 && searched" style="color:#888;margin-top:16px">
            No papers found matching "{{titleForm.value.keyword}}"
          </div>
        </div>
      </mat-tab>

      <!-- TAB 2: Top Cited Papers -->
      <mat-tab label="🏆 Top Cited Papers">
        <div style="padding:20px">
          <mat-form-field appearance="outline">
            <mat-label>Show top N papers</mat-label>
            <mat-select [(ngModel)]="topN" (ngModelChange)="loadTopCited()">
              <mat-option [value]="5">5</mat-option>
              <mat-option [value]="10">10</mat-option>
              <mat-option [value]="20">20</mat-option>
            </mat-select>
          </mat-form-field>
          &nbsp;
          <button mat-raised-button color="primary" (click)="loadTopCited()" [disabled]="loadingTop">
            <mat-spinner *ngIf="loadingTop" diameter="18" style="display:inline-block;margin-right:6px"></mat-spinner>
            Load
          </button>

          <table mat-table [dataSource]="topCited" style="width:100%;margin-top:16px" *ngIf="topCited.length > 0">
            <ng-container matColumnDef="rank">
              <th mat-header-cell *matHeaderCellDef>#</th>
              <td mat-cell *matCellDef="let p; let i = index">{{i+1}}</td>
            </ng-container>
            <ng-container matColumnDef="title">
              <th mat-header-cell *matHeaderCellDef>Paper Title</th>
              <td mat-cell *matCellDef="let p">{{p.title}}</td>
            </ng-container>
            <ng-container matColumnDef="citations">
              <th mat-header-cell *matHeaderCellDef>Citations</th>
              <td mat-cell *matCellDef="let p">
                <mat-chip-listbox>
                  <mat-chip-option color="accent" selected [selectable]="false">{{p.citationCount}}</mat-chip-option>
                </mat-chip-listbox>
              </td>
            </ng-container>
            <tr mat-header-row *matHeaderRowDef="['rank','title','citations']"></tr>
            <tr mat-row *matRowDef="let row; columns: ['rank','title','citations']"></tr>
          </table>
        </div>
      </mat-tab>

      <!-- TAB 3: Co-Author Network -->
      <mat-tab label="👥 Co-Author Network">
        <div style="padding:20px">
          <form [formGroup]="coAuthorForm" (ngSubmit)="searchCoAuthors()">
            <mat-form-field appearance="outline" style="width:100%;max-width:400px">
              <mat-label>Author Name</mat-label>
              <input matInput formControlName="authorName" placeholder="e.g. Alice Zhao">
              <mat-icon matSuffix>person</mat-icon>
            </mat-form-field>
            <br>
            <button mat-raised-button color="accent" type="submit" [disabled]="loadingCoAuthor">
              <mat-spinner *ngIf="loadingCoAuthor" diameter="18" style="display:inline-block;margin-right:6px"></mat-spinner>
              Find Co-Authors
            </button>
          </form>

          <div *ngIf="coAuthors.length > 0" style="margin-top:20px">
            <h4>Co-Authors of "{{coAuthorForm.value.authorName}}"</h4>
            <mat-expansion-panel *ngFor="let ca of coAuthors" style="margin-bottom:8px">
              <mat-expansion-panel-header>
                <mat-panel-title>{{ca.coAuthor}}</mat-panel-title>
                <mat-panel-description>{{ca.collaborations}} shared paper(s)</mat-panel-description>
              </mat-expansion-panel-header>
              <ul>
                <li *ngFor="let p of ca.sharedPapers">{{p}}</li>
              </ul>
            </mat-expansion-panel>
          </div>
          <div *ngIf="coAuthors.length === 0 && coAuthorSearched" style="color:#888;margin-top:16px">
            No co-authors found for "{{coAuthorForm.value.authorName}}"
          </div>
        </div>
      </mat-tab>

    </mat-tab-group>
  `
})
export class SearchComponent implements OnInit {
  titleForm:     FormGroup;
  coAuthorForm:  FormGroup;

  titleResults:  Paper[]          = [];
  topCited:      TopCitedPaper[]  = [];
  coAuthors:     CoAuthorResult[] = [];

  loading        = false;
  loadingTop     = false;
  loadingCoAuthor= false;
  searched       = false;
  coAuthorSearched = false;
  topN           = 10;

  constructor(
    private fb:  FormBuilder,
    private neo: Neo4jService,
    private snack: MatSnackBar
  ) {
    this.titleForm    = this.fb.group({ keyword:    ['', Validators.required] });
    this.coAuthorForm = this.fb.group({ authorName: ['', Validators.required] });
  }

  ngOnInit() { this.loadTopCited(); }

  async searchByTitle() {
    if (this.titleForm.invalid) return;
    this.loading = true; this.searched = false;
    try {
      this.titleResults = await this.neo.searchPapersByTitle(this.titleForm.value.keyword);
      this.searched = true;
    } catch(e: any) {
      this.snack.open('Error: ' + e.message, 'Close', { duration: 4000 });
    } finally { this.loading = false; }
  }

  async loadTopCited() {
    this.loadingTop = true;
    try {
      this.topCited = await this.neo.getTopCitedPapers(this.topN);
    } catch(e: any) {
      this.snack.open('Error: ' + e.message, 'Close', { duration: 4000 });
    } finally { this.loadingTop = false; }
  }

  async searchCoAuthors() {
    if (this.coAuthorForm.invalid) return;
    this.loadingCoAuthor = true; this.coAuthorSearched = false;
    try {
      this.coAuthors = await this.neo.getCoAuthors(this.coAuthorForm.value.authorName);
      this.coAuthorSearched = true;
    } catch(e: any) {
      this.snack.open('Error: ' + e.message, 'Close', { duration: 4000 });
    } finally { this.loadingCoAuthor = false; }
  }
}
