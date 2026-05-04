import { Component } from '@angular/core';

@Component({
  selector: 'app-root',
  template: `
    <mat-toolbar color="primary">
      <mat-icon style="margin-right:8px">hub</mat-icon>
      <span>Research Papers Graph DB – Neo4j</span>
      <span style="flex:1"></span>
      <span style="font-size:13px;opacity:0.8">7CS371 ADS Lab | Assignment 11</span>
    </mat-toolbar>

    <nav style="background:#1565c0;padding:4px 16px;display:flex;gap:8px;">
      <a routerLink="/search"   routerLinkActive="active-link" mat-button style="color:white">
        <mat-icon>search</mat-icon> Search Papers
      </a>
      <a routerLink="/citation" routerLinkActive="active-link" mat-button style="color:white">
        <mat-icon>account_tree</mat-icon> Citation Paths
      </a>
      <a routerLink="/classify" routerLinkActive="active-link" mat-button style="color:white">
        <mat-icon>category</mat-icon> Classification
      </a>
    </nav>

    <div style="padding: 24px; max-width: 1100px; margin: 0 auto;">
      <router-outlet></router-outlet>
    </div>
  `,
  styles: [`
    .active-link { background: rgba(255,255,255,0.2) !important; border-radius: 4px; }
  `]
})
export class AppComponent {}
