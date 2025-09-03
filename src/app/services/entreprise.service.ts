import { Injectable, inject, PLATFORM_ID } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { EntrepriseModel } from '../modeles/entreprises/entreprise.model';
import { map, Observable, catchError } from 'rxjs';
import { isPlatformBrowser } from '@angular/common';
import { throwError } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class EntrepriseService {
  private apiUrl = 'http://localhost:8000/api';
  private platformId = inject(PLATFORM_ID);

  constructor(private http: HttpClient) { }

  private getHeaders(): HttpHeaders {
    let token = null;
    if (isPlatformBrowser(this.platformId)) {
      token = localStorage.getItem('token');
    }
    return new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    });
  }

  save(data: EntrepriseModel) {
    // Mapper les données pour correspondre au backend Laravel
    const mappedData = {
      nom: data.nom,
      adresse: data.adresse,
      telephone: data.telephone,
      email: data.email,
      secteur_activite: data.secteur, // Correction du nom du champ
      actif: data.actif
    };

    return this.http.post<any>(`${this.apiUrl}/entreprises`, mappedData, {
      headers: this.getHeaders(),
      withCredentials: true
    }).pipe(
      map((res: any) => res),
      catchError((error: any) => {
        console.error('Erreur détaillée:', error);
        return throwError(() => error);
      })
    );
  }

  get(): Observable<EntrepriseModel[]> {
    return this.http.get<EntrepriseModel[]>(`${this.apiUrl}/entreprises`, {
      headers: this.getHeaders(),
      withCredentials: true
    });
  }

  delete(id_entreprise: number) {
    return this.http.delete(`${this.apiUrl}/entreprises/${id_entreprise}`, {
      headers: this.getHeaders(),
      withCredentials: true
    }).pipe(
      map((res: any) => res),
      catchError((error: any) => {
        console.error('Erreur suppression:', error);
        return throwError(() => error);
      })
    );
  }

  update(data: EntrepriseModel) {
    const updateData: any = {
      nom: data.nom,
      adresse: data.adresse,
      telephone: data.telephone,
      email: data.email,
      secteur_activite: data.secteur, // Correction du nom du champ
      actif: data.actif
    };

    return this.http.put(`${this.apiUrl}/entreprises/${data.id_entreprise}`, updateData, {
      headers: this.getHeaders(),
      withCredentials: true
    }).pipe(
      map((res: any) => res),
      catchError((error: any) => {
        console.error('Erreur mise à jour:', error);
        return throwError(() => error);
      })
    );
  }
}
