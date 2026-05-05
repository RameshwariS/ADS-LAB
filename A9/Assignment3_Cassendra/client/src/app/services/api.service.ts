import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
    providedIn: 'root'
})
export class ApiService {
    private apiUrl = 'http://localhost:3000/api';

    constructor(private http: HttpClient) { }

    getAll(entity: string): Observable<any[]> {
        return this.http.get<any[]>(`${this.apiUrl}/${entity}`);
    }

    getOne(entity: string, params: any): Observable<any> {
        let httpParams = new HttpParams();
        Object.keys(params).forEach(key => {
            httpParams = httpParams.set(key, params[key]);
        });
        return this.http.get<any>(`${this.apiUrl}/${entity}/find`, { params: httpParams });
    }

    create(entity: string, data: any): Observable<any> {
        return this.http.post<any>(`${this.apiUrl}/${entity}`, data);
    }

    update(entity: string, params: any, data: any): Observable<any> {
        let httpParams = new HttpParams();
        Object.keys(params).forEach(key => {
            httpParams = httpParams.set(key, params[key]);
        });
        return this.http.put<any>(`${this.apiUrl}/${entity}`, data, { params: httpParams });
    }

    delete(entity: string, params: any): Observable<any> {
        let httpParams = new HttpParams();
        Object.keys(params).forEach(key => {
            httpParams = httpParams.set(key, params[key]);
        });
        return this.http.delete<any>(`${this.apiUrl}/${entity}`, { params: httpParams });
    }
}
