import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SearchComponent }         from './components/search/search.component';
import { CitationComponent }       from './components/citation/citation.component';
import { ClassificationComponent } from './components/classification/classification.component';

const routes: Routes = [
  { path: '',           redirectTo: 'search', pathMatch: 'full' },
  { path: 'search',    component: SearchComponent },
  { path: 'citation',  component: CitationComponent },
  { path: 'classify',  component: ClassificationComponent },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule {}
