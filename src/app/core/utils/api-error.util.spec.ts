import { HttpErrorResponse } from '@angular/common/http';
import { getApiErrorMessage } from './api-error.util';

describe('getApiErrorMessage', () => {
  it('should return a textual API error', () => {
    const error = new HttpErrorResponse({ error: 'Adresse déjà utilisée', status: 400 });

    expect(getApiErrorMessage(error, 'Erreur')).toBe('Adresse déjà utilisée');
  });

  it('should return a structured API message', () => {
    const error = new HttpErrorResponse({ error: { message: 'Étudiant introuvable' }, status: 404 });

    expect(getApiErrorMessage(error, 'Erreur')).toBe('Étudiant introuvable');
  });

  it('should return the fallback for an unknown error', () => {
    expect(getApiErrorMessage(new Error('network'), 'Service indisponible')).toBe('Service indisponible');
  });
});
