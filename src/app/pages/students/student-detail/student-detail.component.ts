import { CommonModule } from '@angular/common';
import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { Student } from '../../../core/models/Student';
import { StudentService } from '../../../core/service/student.service';
import { getApiErrorMessage } from '../../../core/utils/api-error.util';
import { MaterialModule } from '../../../shared/material.module';

@Component({
  selector: 'app-student-detail',
  standalone: true,
  imports: [CommonModule, MaterialModule, RouterLink],
  templateUrl: './student-detail.component.html',
  styleUrl: './student-detail.component.css'
})
export class StudentDetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly studentService = inject(StudentService);
  private readonly destroyRef = inject(DestroyRef);

  student: Student | null = null;
  loading = false;
  deleting = false;
  errorMessage = '';

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (!Number.isInteger(id) || id <= 0) {
      this.errorMessage = 'Identifiant étudiant invalide.';
      return;
    }

    this.loading = true;
    this.studentService.findById(id)
      .pipe(
        finalize(() => this.loading = false),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: student => this.student = student,
        error: error => this.errorMessage = getApiErrorMessage(
          error,
          'Impossible de charger cet étudiant.'
        )
      });
  }

  deleteStudent(): void {
    if (!this.student || !window.confirm('Supprimer cet étudiant ?')) {
      return;
    }

    this.deleting = true;
    this.errorMessage = '';
    this.studentService.delete(this.student.id)
      .pipe(
        finalize(() => this.deleting = false),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: () => void this.router.navigate(['/students']),
        error: error => this.errorMessage = getApiErrorMessage(
          error,
          'Impossible de supprimer cet étudiant.'
        )
      });
  }
}
