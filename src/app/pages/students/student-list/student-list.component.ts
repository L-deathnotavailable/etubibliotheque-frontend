import { CommonModule } from '@angular/common';
import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { Student } from '../../../core/models/Student';
import { StudentService } from '../../../core/service/student.service';
import { getApiErrorMessage } from '../../../core/utils/api-error.util';
import { MaterialModule } from '../../../shared/material.module';

@Component({
  selector: 'app-student-list',
  standalone: true,
  imports: [CommonModule, MaterialModule, RouterLink],
  templateUrl: './student-list.component.html',
  styleUrl: './student-list.component.css'
})
export class StudentListComponent implements OnInit {
  private readonly studentService = inject(StudentService);
  private readonly destroyRef = inject(DestroyRef);

  students: Student[] = [];
  loading = false;
  deletingId: number | null = null;
  errorMessage = '';
  successMessage = '';

  ngOnInit(): void {
    this.loadStudents();
  }

  loadStudents(): void {
    this.loading = true;
    this.errorMessage = '';
    this.studentService.findAll()
      .pipe(
        finalize(() => this.loading = false),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: students => this.students = students,
        error: error => this.errorMessage = getApiErrorMessage(
          error,
          'Impossible de charger les étudiants.'
        )
      });
  }

  deleteStudent(student: Student): void {
    const confirmed = window.confirm(
      `Supprimer ${student.firstName} ${student.lastName} ?`
    );
    if (!confirmed) {
      return;
    }

    this.deletingId = student.id;
    this.errorMessage = '';
    this.successMessage = '';
    this.studentService.delete(student.id)
      .pipe(
        finalize(() => this.deletingId = null),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: () => {
          this.students = this.students.filter(item => item.id !== student.id);
          this.successMessage = 'Étudiant supprimé avec succès.';
        },
        error: error => this.errorMessage = getApiErrorMessage(
          error,
          'Impossible de supprimer cet étudiant.'
        )
      });
  }
}
