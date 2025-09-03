import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { NotificationModalComponent } from '../shared/notification-modal.component';
import { ConfirmationModalComponent } from '../shared/confirmation-modal.component';

/**
 * Composant de connexion avec gestion des erreurs et notifications
 * Inclut des modals pour les messages de succès/erreur et la gestion des données corrompues
 */
@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    NotificationModalComponent,
    ConfirmationModalComponent
  ],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent implements OnInit {
  // Données du formulaire
  loginData = {
    email: '',
    mot_de_passe: ''
  };

  // États
  loading = false;
  showPassword = false;

  // États des modals
  showNotificationModal = false;
  showClearDataModal = false;

  // États des modals de confirmation
  // showLoginConfirmModal = false; // supprimé car pas besoin de confirmation connexion
  showLogoutConfirmModal = false;

  // Données des modals
  notificationData = {
    type: 'success' as 'success' | 'error' | 'warning' | 'info',
    title: '',
    message: ''
  };

  // Erreurs de validation
  errors: { [key: string]: string } = {};

  constructor(
    private authService: AuthService,
    private router: Router
  ) { }

  /**
   * Initialisation du composant
   */
  ngOnInit(): void {
    this.checkForCorruptedData();
  }

  /**
   * Vérifie s'il y a des données corrompues dans le localStorage
   */
  private checkForCorruptedData(): void {
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        const userData = localStorage.getItem('currentUser');
        const token = localStorage.getItem('token');

        if (userData) {
          JSON.parse(userData);
        }
        if (token) {
          // Vérification basique du token
          if (token.length < 10) {
            throw new Error('Token invalide');
          }
        }
      } catch (error) {
        console.warn('Données corrompues détectées dans le localStorage');
        this.showClearDataModal = true;
      }
    }
  }

  /**
   * Valide le formulaire de connexion
   */
  private validateForm(): boolean {
    this.errors = {};

    if (!this.loginData.email) {
      this.errors['email'] = 'L\'email est requis';
    } else if (!this.isValidEmail(this.loginData.email)) {
      this.errors['email'] = 'Format d\'email invalide';
    }

    if (!this.loginData.mot_de_passe) {
      this.errors['mot_de_passe'] = 'Le mot de passe est requis';
    }

    return Object.keys(this.errors).length === 0;
  }

  /**
   * Valide le format de l'email
   */
  private isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  /**
   * Gère la soumission du formulaire de connexion
   */
  onSubmit(): void {
    if (!this.validateForm()) {
      return;
    }

    this.loading = true;

    this.authService.login(this.loginData.email, this.loginData.mot_de_passe).subscribe({
      next: (response) => {
        this.loading = false;

        // Déterminer le type de notification selon le rôle
        const isAdmin = this.authService.isAdmin();
        const notificationType = isAdmin ? 'success' : 'info';
        const title = isAdmin ? 'Connexion réussie - Administrateur' : 'Connexion réussie';
        const message = isAdmin
          ? `Bienvenue ${response.utilisateur.prenom} ${response.utilisateur.nom} ! Vous avez accès à toutes les fonctionnalités.`
          : `Bienvenue ${response.utilisateur.prenom} ${response.utilisateur.nom} !`;

        this.showNotification(notificationType, title, message);

        // Redirection après un délai selon le rôle
        setTimeout(() => {
          const user = this.authService.getCurrentUser();
          console.log('User role_id for redirection:', user?.role_id);
          if (user && user.role_id) {
            const roleId = user.role_id;
            console.log('Role id:', roleId);
            if (roleId === 1) { // admin
              console.log('Redirecting to /home');
              this.router.navigate(['/home']);
            } else if (roleId === 2) { // gestionnaire
              console.log('Redirecting to /gestionnaire-dashboard');
              this.router.navigate(['/gestionnaire-dashboard']);
            } else if (roleId === 3) { // utilisateur
              console.log('Redirecting to /user-dashboard');
              this.router.navigate(['/user-dashboard']);
            } else {
              console.log('Unknown role id, redirecting to /login');
              this.router.navigate(['/login']);
            }
          } else {
            console.log('No user role found, redirecting to /login');
            this.router.navigate(['/login']);
          }
        }, 2000);
      },
      error: (error) => {
        this.loading = false;
        console.error('Erreur de connexion:', error);

        let errorMessage = 'Une erreur est survenue lors de la connexion.';

        if (error.status === 401) {
          errorMessage = 'Email ou mot de passe incorrect.';
        } else if (error.status === 422) {
          errorMessage = 'Veuillez vérifier les informations saisies.';
        } else if (error.status === 0) {
          errorMessage = 'Impossible de se connecter au serveur. Vérifiez votre connexion.';
        }

        this.showNotification('error', 'Erreur de connexion', errorMessage);
      }
    });
  }


  onLogout(): void {
    // Afficher le modal de confirmation avant la déconnexion
    this.showLogoutConfirmModal = true;
  }

  confirmLogout(): void {
    this.showLogoutConfirmModal = false;
    // Logique réelle de déconnexion ici, par exemple appel au service d'authentification
    // Simuler délai ou redirection après déconnexion
  }

  cancelLogout(): void {
    this.showLogoutConfirmModal = false;
  }

  /**
   * Bascule l'affichage du mot de passe
   */
  togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
  }

  /**
   * Nettoie les données corrompues du localStorage
   */
  clearCorruptedData(): void {
    if (typeof window !== 'undefined' && window.localStorage) {
      localStorage.removeItem('currentUser');
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    }
    this.showClearDataModal = false;
    this.showNotification('success', 'Données nettoyées', 'Les données corrompues ont été supprimées. Vous pouvez maintenant vous connecter.');
  }

  /**
   * Annule le nettoyage des données
   */
  cancelClearData(): void {
    this.showClearDataModal = false;
  }

  /**
   * Affiche une notification
   */
  showNotification(type: 'success' | 'error' | 'warning' | 'info', title: string, message: string): void {
    this.notificationData = { type, title, message };
    this.showNotificationModal = true;
  }

  /**
   * Ferme la notification
   */
  onNotificationClose(): void {
    this.showNotificationModal = false;
  }

  /**
   * Vérifie s'il y a une erreur pour un champ spécifique
   */
  hasError(field: string): boolean {
    return !!this.errors[field];
  }

  /**
   * Récupère le message d'erreur pour un champ spécifique
   */
  getErrorMessage(field: string): string {
    return this.errors[field] || '';
  }

  /**
   * Gère les changements dans les champs du formulaire
   */
  onFieldChange(): void {
    // Effacer les erreurs quand l'utilisateur commence à taper
    this.errors = {};
  }
}
