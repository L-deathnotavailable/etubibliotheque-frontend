import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Student, StudentRequest } from '../models/Student';

@Injectable({
  providedIn: 'root'
})
export class StudentService {
  private readonly httpClient = inject(HttpClient);
  private readonly apiUrl = '/api/students';

  create(student: StudentRequest): Observable<Student> {
    return this.httpClient.post<Student>(this.apiUrl, student);
  }

  findAll(): Observable<Student[]> {
    return this.httpClient.get<Student[]>(this.apiUrl);
  }

  findById(id: number): Observable<Student> {
    return this.httpClient.get<Student>(`${this.apiUrl}/${id}`);
  }

  update(id: number, student: StudentRequest): Observable<Student> {
    return this.httpClient.put<Student>(`${this.apiUrl}/${id}`, student);
  }

  delete(id: number): Observable<void> {
    return this.httpClient.delete<void>(`${this.apiUrl}/${id}`);
  }
}
