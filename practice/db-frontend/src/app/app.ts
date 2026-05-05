import { Component } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-root',
  templateUrl: './app.html'
})
export class AppComponent {

  baseUrl = 'http://localhost:3000';

  table = '';
  id: number = 0;
  name = '';

  delTable = '';
  delId: number = 0;

  tables: string[] = [];

  constructor(private http: HttpClient) {}

  addData() {
    this.http.post(`${this.baseUrl}/post_table/${this.table}`, {
      id: this.id,
      name: this.name
    }).subscribe(() => {
      alert('Inserted!');
    });
  }

  deleteData() {
    this.http.delete(`${this.baseUrl}/del/${this.delTable}/${this.delId}`)
      .subscribe(() => {
        alert('Deleted!');
      });
  }

  getTables() {
    this.http.get<string[]>(`${this.baseUrl}/get_table`)
      .subscribe(data => {
        this.tables = data;
      });
  }
}