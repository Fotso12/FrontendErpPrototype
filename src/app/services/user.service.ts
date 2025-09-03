import { Injectable, inject, PLATFORM_ID } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { UtilisateurModel } from '../modeles/utilisateurs/utilisateur.model';
import { map, Observable, catchError } from 'rxjs';
import { isPlatformBrowser } from '@angular/common';
import { environment } from '../../environments/environment';
import { throwError } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private apiUrl = 'http://localhost:8000/api';
  private platformId = inject(PLATFORM_ID);

  constructor(private http: HttpClient) { }

  private getHeaders(): HttpHeaders {
    let token = null;
    if (isPlatformBrowser(this.platformId)) {
      try {
        token = localStorage.getItem('token');
      } catch (error) {
        console.warn('Impossible d\'accéder au localStorage:', error);
      }
    }

    // Si le token est null ou undefined, ne pas inclure l'en-tête Authorization
    const headers: { [name: string]: string | string[] } = {
      'Content-Type': 'application/json'
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    return new HttpHeaders(headers);
  }

  save(data: UtilisateurModel) {

    const mappedData = {
      nom: data.nom,
      prenom: data.prenom,
      email: data.email,
      mot_de_passe: data.mot_de_passe, // Utiliser data.password au lieu de data.mot_de_passe
      role_id: data.role_id,
      actif: data.actif
    };
    return this.http.post<any>(`${this.apiUrl}/utilisateurs`, mappedData, {
      headers: this.getHeaders(),
      withCredentials: true
    }).pipe(
      map((res: any) => {
        return res;
      }),
      catchError((error) => {
        console.error('Erreur détaillée:', error);
        console.error('URL:', `${this.apiUrl}/utilisateurs`);
        console.error('Headers:', this.getHeaders());
        console.error('Data:', mappedData);
        return throwError(() => error);
      })
    );
  }

  get(): Observable<UtilisateurModel[]> {
    return this.http.get<UtilisateurModel[]>(`${this.apiUrl}/utilisateurs`, {
      headers: this.getHeaders(),
      withCredentials: true
    });
  }

  delete(id_user: number) {
    return this.http.delete(`${this.apiUrl}/utilisateurs/${id_user}`, {
      headers: this.getHeaders(),
      withCredentials: true
    }).pipe(
      map((res: any) => {
        return res;
      }),
      catchError((error) => {
        console.error('Erreur suppression:', error);
        return throwError(() => error);
      })
    );
  }

  update(data: UtilisateurModel) {
    const mappedData = {
      nom: data.nom,
      prenom: data.prenom,
      email: data.email,
      mot_de_passe: data.mot_de_passe, // Utiliser data.password au lieu de data.mot_de_passe
      role_id: data.role_id,
      actif: data.actif
    };
    return this.http.put(`${this.apiUrl}/utilisateurs/${data.id_user}`, mappedData, {
      headers: this.getHeaders(),
      withCredentials: true
    }).pipe(
      map((res: any) => {
        return res;
      }),
      catchError((error) => {
        console.error('Erreur mise à jour:', error);
        return throwError(() => error);
      })
    );
  }
}
