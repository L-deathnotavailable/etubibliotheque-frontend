import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Student, StudentRequest } from '../models/Student';
import { StudentService } from './student.service';

describe('StudentService', () => {
  let service: StudentService;
  let httpTesting: HttpTestingController;

  const request: StudentRequest = {
    firstName: 'Jane',
    lastName: 'Doe',
    email: 'jane.doe@example.com',
    birthDate: '2000-01-01'
  };

  const student: Student = {
    id: 1,
    ...request,
    createdAt: '2026-07-31T10:00:00',
    updatedAt: '2026-07-31T10:00:00'
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    service = TestBed.inject(StudentService);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpTesting.verify());

  it('should create a student', () => {
    service.create(request).subscribe(result => expect(result).toEqual(student));

    const httpRequest = httpTesting.expectOne('/api/students');
    expect(httpRequest.request.method).toBe('POST');
    expect(httpRequest.request.body).toEqual(request);
    httpRequest.flush(student);
  });

  it('should retrieve all students', () => {
    service.findAll().subscribe(result => expect(result).toEqual([student]));

    const httpRequest = httpTesting.expectOne('/api/students');
    expect(httpRequest.request.method).toBe('GET');
    httpRequest.flush([student]);
  });

  it('should retrieve one student', () => {
    service.findById(1).subscribe(result => expect(result).toEqual(student));

    const httpRequest = httpTesting.expectOne('/api/students/1');
    expect(httpRequest.request.method).toBe('GET');
    httpRequest.flush(student);
  });

  it('should update a student', () => {
    service.update(1, request).subscribe(result => expect(result).toEqual(student));

    const httpRequest = httpTesting.expectOne('/api/students/1');
    expect(httpRequest.request.method).toBe('PUT');
    expect(httpRequest.request.body).toEqual(request);
    httpRequest.flush(student);
  });

  it('should delete a student', () => {
    service.delete(1).subscribe();

    const httpRequest = httpTesting.expectOne('/api/students/1');
    expect(httpRequest.request.method).toBe('DELETE');
    httpRequest.flush(null);
  });
});
