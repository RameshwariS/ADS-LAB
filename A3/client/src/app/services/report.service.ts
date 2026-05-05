import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
    providedIn: 'root'
})
export class ReportService {
    private apiUrl = 'http://localhost:3000/api/reports';

    constructor(private http: HttpClient) { }

    getReport(entity: string, options: any): Observable<any> {
        let params = new HttpParams()
            .set('page', options.page || 1)
            .set('limit', options.limit || 10);

        if (options.columns) params = params.set('columns', options.columns);
        if (options.filters) params = params.set('filters', JSON.stringify(options.filters));

        return this.http.get<any>(`${this.apiUrl}/${entity}`, { params });
    }

    exportCsv(entity: string) {
        window.open(`${this.apiUrl}/${entity}/export?token=${localStorage.getItem('token')}`, '_blank');
    }
}
