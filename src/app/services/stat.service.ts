import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface Stats {
  utilisateurs: number;
  entreprises: number;
  clients: number;
  equipements: number;
  missions: number;
  fournisseurs: number;
  stockFaible: number;
  missionsEnCours: number;
  missionsTerminees: number;
  missionsEnAttente: number;
}

export interface UserStats {
  missionsAssignees: number;
  missionsEnCours: number;
  missionsTerminees: number;
}

@Injectable({
  providedIn: 'root'
})
export class StatService {
  private apiUrl = environment.apiUrl;
  private http = inject(HttpClient);

  getStats(): Observable<Stats> {
    return this.http.get<Stats>(`${this.apiUrl}/dashboard/stats`);
  }

  getUserStats(): Observable<UserStats> {
    return this.http.get<UserStats>(`${this.apiUrl}/dashboard/user/stats`);
  }
}
