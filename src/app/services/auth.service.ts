import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { AuthResponse } from '../modeles/auth-response.model';

/**
 * Service d'authentification pour gérer la connexion, déconnexion et les permissions
 */
@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = 'http://localhost:8000/api';
  private currentUserSubject = new BehaviorSubject<any>(null);
  public currentUser$ = this.currentUserSubject.asObservable();

  constructor(private http: HttpClient) {
    this.loadUserFromStorage();
  }

  /**
   * Charge l'utilisateur depuis le localStorage
   */
  private loadUserFromStorage(): void {
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        const userData = localStorage.getItem('currentUser');
        if (userData) {
          const user = JSON.parse(userData);
          this.currentUserSubject.next(user);
        }
      } catch (error) {
        console.error('Erreur lors du chargement des données utilisateur:', error);
        this.clearUserData();
      }
    }
  }

  /**
   * Sauvegarde l'utilisateur dans le localStorage
   */
  private saveUserToStorage(user: any): void {
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        localStorage.setItem('currentUser', JSON.stringify(user));
      } catch (error) {
        console.error('Erreur lors de la sauvegarde des données utilisateur:', error);
      }
    }
  }

  /**
   * Nettoie les données utilisateur du localStorage
   */
  private clearUserData(): void {
    if (typeof window !== 'undefined' && window.localStorage) {
      localStorage.removeItem('currentUser');
      localStorage.removeItem('token');
    }
  }

  /**
   * Authentification de l'utilisateur
   */
  login(email: string, password: string): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/login`, {
      email,
      password
    }).pipe(
      map(response => {
        // Sauvegarde du token
        if (typeof window !== 'undefined' && window.localStorage) {
          localStorage.setItem('token', response.token);
        }

        // Forcer la présence d'un champ role dans utilisateur
        const utilisateur = response.utilisateur;
        if (!utilisateur.role) {
          utilisateur.role = { id: 0, nom: 'user' };
        }
        console.log('Utilisateur après login:', utilisateur);

        // Sauvegarde des données utilisateur
        this.saveUserToStorage(utilisateur);
        this.currentUserSubject.next(utilisateur);

        return response;
      })
    );
  }

  /**
   * Déconnexion de l'utilisateur
   */
  logout(): void {
    this.clearUserData();
    this.currentUserSubject.next(null);
  }

  /**
   * Récupère l'utilisateur actuel
   */
  getCurrentUser(): any {
    return this.currentUserSubject.value;
  }

  /**
   * Récupère le token d'authentification
   */
  getToken(): string | null {
    if (typeof window !== 'undefined' && window.localStorage) {
      return localStorage.getItem('token');
    }
    return null;
  }

  /**
   * Vérifie si l'utilisateur est connecté
   */
  isLoggedIn(): boolean {
    return this.getCurrentUser() !== null && this.getToken() !== null;
  }

  /**
   * Vérifie si l'utilisateur est administrateur
   */
  isAdmin(): boolean {
    const user = this.getCurrentUser();
    if (!user) return false;

    // Vérification par le rôle
    if (user.roles && Array.isArray(user.roles)) {
      return user.roles.some((role: any) => role.nom === 'admin');
    }

    // Vérification par le champ is_admin si disponible
    if (user.is_admin !== undefined) {
      return user.is_admin === true || user.is_admin === 1;
    }

    // Vérification par le nom d'utilisateur (fallback)
    return user.email === 'admin@example.com';
  }

  /**
   * Vérifie si l'utilisateur a une permission spécifique
   */
  hasPermission(permission: string): boolean {
    const user = this.getCurrentUser();
    if (!user) return false;

    // L'administrateur a toutes les permissions
    if (this.isAdmin()) {
      return true;
    }

    // Vérification des permissions directes
    if (user.permissions && Array.isArray(user.permissions)) {
      return user.permissions.some((perm: any) => perm.nom === permission);
    }

    // Vérification des permissions via les rôles
    if (user.roles && Array.isArray(user.roles)) {
      return user.roles.some((role: any) => {
        if (role.permissions && Array.isArray(role.permissions)) {
          return role.permissions.some((perm: any) => perm.nom === permission);
        }
        return false;
      });
    }

    return false;
  }

  /**
   * Vérifie si l'utilisateur a un rôle spécifique
   */
  hasRole(roleName: string): boolean {
    const user = this.getCurrentUser();
    if (!user) return false;

    if (user.roles && Array.isArray(user.roles)) {
      return user.roles.some((role: any) => role.nom === roleName);
    }

    return false;
  }

  /**
   * Récupère tous les rôles de l'utilisateur
   */
  getUserRoles(): string[] {
    const user = this.getCurrentUser();
    if (!user || !user.roles) return [];

    return user.roles.map((role: any) => role.nom);
  }

  /**
   * Récupère toutes les permissions de l'utilisateur
   */
  getUserPermissions(): string[] {
    const user = this.getCurrentUser();
    if (!user) return [];

    const permissions: string[] = [];

    // Permissions directes
    if (user.permissions && Array.isArray(user.permissions)) {
      permissions.push(...user.permissions.map((perm: any) => perm.nom));
    }

    // Permissions via les rôles
    if (user.roles && Array.isArray(user.roles)) {
      user.roles.forEach((role: any) => {
        if (role.permissions && Array.isArray(role.permissions)) {
          role.permissions.forEach((perm: any) => {
            if (!permissions.includes(perm.nom)) {
              permissions.push(perm.nom);
            }
          });
        }
      });
    }

    return permissions;
  }

  /**
   * Rafraîchit les données utilisateur depuis le serveur
   */
  refreshUserData(): Observable<any> {
    return this.http.get(`${this.apiUrl}/user/profile`).pipe(
      map((user: any) => {
        this.saveUserToStorage(user);
        this.currentUserSubject.next(user);
        return user;
      })
    );
  }

  /**
   * Met à jour le profil utilisateur
   */
  updateProfile(userData: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/user/profile`, userData).pipe(
      map((user: any) => {
        this.saveUserToStorage(user);
        this.currentUserSubject.next(user);
        return user;
      })
    );
  }

  /**
   * Change le mot de passe
   */
  changePassword(currentPassword: string, newPassword: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/user/change-password`, {
      mot_de_passe_actuel: currentPassword,
      nouveau_mot_de_passe: newPassword
    });
  }
}
