import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { Student } from '../../../core/models/Student';
import { StudentService } from '../../../core/service/student.service';
import { StudentListComponent } from './student-list.component';

describe('StudentListComponent', () => {
  let component: StudentListComponent;
  let fixture: ComponentFixture<StudentListComponent>;
  let studentService: { findAll: jest.Mock; delete: jest.Mock };

  const student: Student = {
    id: 1,
    firstName: 'Jane',
    lastName: 'Doe',
    email: 'jane.doe@example.com',
    birthDate: '2000-01-01',
    createdAt: '2026-07-31T10:00:00',
    updatedAt: '2026-07-31T10:00:00'
  };

  beforeEach(async () => {
    studentService = {
      findAll: jest.fn().mockReturnValue(of([student])),
      delete: jest.fn().mockReturnValue(of(undefined))
    };
    await TestBed.configureTestingModule({
      imports: [StudentListComponent],
      providers: [
        provideRouter([]),
        { provide: StudentService, useValue: studentService }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(StudentListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should load students on initialization', () => {
    expect(studentService.findAll).toHaveBeenCalled();
    expect(component.students).toEqual([student]);
  });

  it('should delete a confirmed student', () => {
    jest.spyOn(window, 'confirm').mockReturnValue(true);

    component.deleteStudent(student);

    expect(studentService.delete).toHaveBeenCalledWith(1);
    expect(component.students).toEqual([]);
    expect(component.successMessage).toContain('succ');
  });

  it('should keep the student when deletion is cancelled', () => {
    jest.spyOn(window, 'confirm').mockReturnValue(false);

    component.deleteStudent(student);

    expect(studentService.delete).not.toHaveBeenCalled();
    expect(component.students).toEqual([student]);
  });

  it('should display an error when loading fails', () => {
    studentService.findAll.mockReturnValue(throwError(() => ({ status: 500 })));

    component.loadStudents();

    expect(component.errorMessage).toContain('Impossible');
    expect(component.loading).toBe(false);
  });
});
