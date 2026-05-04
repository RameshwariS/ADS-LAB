import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';

// Angular Material
import { MatToolbarModule }    from '@angular/material/toolbar';
import { MatCardModule }       from '@angular/material/card';
import { MatFormFieldModule }  from '@angular/material/form-field';
import { MatInputModule }      from '@angular/material/input';
import { MatButtonModule }     from '@angular/material/button';
import { MatSelectModule }     from '@angular/material/select';
import { MatTableModule }      from '@angular/material/table';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatIconModule }       from '@angular/material/icon';
import { MatChipsModule }      from '@angular/material/chips';
import { MatDividerModule }    from '@angular/material/divider';
import { MatTabsModule }       from '@angular/material/tabs';
import { MatSnackBarModule }   from '@angular/material/snack-bar';
import { MatExpansionModule }  from '@angular/material/expansion';
import { MatBadgeModule }      from '@angular/material/badge';

import { AppRoutingModule }        from './app-routing.module';
import { AppComponent }            from './app.component';
import { SearchComponent }         from './components/search/search.component';
import { CitationComponent }       from './components/citation/citation.component';
import { ClassificationComponent } from './components/classification/classification.component';
import { Neo4jService }            from './services/neo4j.service';

@NgModule({
  declarations: [
    AppComponent,
    SearchComponent,
    CitationComponent,
    ClassificationComponent
  ],
  imports: [
    BrowserModule,
    BrowserAnimationsModule,
    FormsModule,
    ReactiveFormsModule,
    HttpClientModule,
    AppRoutingModule,
    MatToolbarModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatSelectModule,
    MatTableModule,
    MatProgressSpinnerModule,
    MatIconModule,
    MatChipsModule,
    MatDividerModule,
    MatTabsModule,
    MatSnackBarModule,
    MatExpansionModule,
    MatBadgeModule
  ],
  providers: [Neo4jService],
  bootstrap: [AppComponent]
})
export class AppModule {}
