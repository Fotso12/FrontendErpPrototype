declare global {
  interface Window {
    bootstrap: any;
  }
}
import { Component, OnInit, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, FormsModule, Validators } from '@angular/forms';
import { HttpClientModule, HttpClient } from '@angular/common/http';
import { UtilisateurModel } from '../../modeles/utilisateurs/utilisateur.model';
import { UserService } from '../../services/user.service';
import { NotificationService } from '../../services/notification.service';
import { NavComponent } from '../nav/nav.component';

interface UserFilters {
  search: string;
  role: string;
  status: string;
}
@Component({
  selector: 'app-user-list.component',
  imports: [ReactiveFormsModule, CommonModule, NavComponent, FormsModule],
  templateUrl: './user-list.component.html',
  styleUrl: './user-list.component.scss'
})


export class UserListComponent implements OnInit {

  filteredUtilisateurs: any[] = [];
  userModal: any;
  editModal: any;
  deleteModal: any;
  editForm!: FormGroup;
  ajoutForm!: FormGroup;
  user = new UtilisateurModel();
  users: UtilisateurModel[] = [];
  // role = new RoleModel();
  // roles: RoleModel[] = [];
  selectedUser: any = null;
  selectedRole: any = null;

  // // Filtres de recherche
  filters: UserFilters = {
    search: '',
    role: '',
    status: ''
  };

  // // Options de filtres
  roleOptions = [
    { value: '', label: 'Tous les rôles' },
    { value: 'admin', label: 'Administrateur' },
    { value: 'user', label: 'Utilisateur' },
    { value: 'manager', label: 'Manager' }
  ];

  statusOptions = [
    { value: '', label: 'Tous les statuts' },
    { value: 'active', label: 'actif' },
    { value: 'inactive', label: 'inactif' }
  ];

  // États de chargement
  loading = true;
  saving = false;


  // Mappage des rôles
  // private roleDisplayMapping: { [key: string]: { name: string; color: string } } = {
  // '1': { name: 'Administrateur', color: 'green' },
  // '2': { name: 'Gestionnaire', color: 'orange' },
  // '3': { name: 'Utilisateur', color: 'lightblue' },
  private roleDisplayMapping: { [key: string]: { name: string; className: string } } = {
    '1': { name: 'Administrateur', className: 'admin-bg' },
    '2': { name: 'Gestionnaire', className: 'gestionnaire-bg' },
    '3': { name: 'Utilisateur', className: 'utilisateur-bg' },
  };

  roles: any[] = [];
  statuses = [
    { value: true, label: 'Actif' },
    { value: false, label: 'Inactif' }
  ];

  constructor(
    private constructForm: FormBuilder,
    private services: UserService,
    private notification: NotificationService,
    private http: HttpClient
  ) { }

  ngOnInit(): void {
    this.loadUtilisateurs();
    this.loadRoles();
    this.initializeForms();
  }

  initializeForms(): void {
    this.ajoutForm = this.constructForm.group({
      nom: ['', [Validators.required]],
      prenom: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]],
      mot_de_passe: ['', [Validators.required, Validators.minLength(8)]], // Changer mot_de_passe en password
      role_id: ['', [Validators.required]],
      actif: [true],
    });

    this.editForm = this.constructForm.group({
      nom: ['', [Validators.required]],
      prenom: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]],
      mot_de_passe: [''], // Changer mot_de_passe en password
      role_id: ['', [Validators.required]],
      actif: [true],
    });
  }

  loadRoles(): void {
    this.http.get<any[]>('http://localhost:8000/api/roles').subscribe({
      next: (roles) => {
        this.roles = roles;
      },
      error: (error) => {
        console.error('Erreur lors du chargement des rôles:', error);
        this.notification.error("Impossible de charger la liste des rôles");
      }
    });
  }
  ngAfterViewInit() {
    this.userModal = new window.bootstrap.Modal(
      document.getElementById('userModal')
    );
    this.deleteModal = new window.bootstrap.Modal(
      document.getElementById('deleteModal')
    );
    this.editModal = new window.bootstrap.Modal(
      document.getElementById('editModal')
    );
  }
  open() {
    if (this.userModal) {
      this.userModal.show();
    }
  }
  close() {
    this.userModal?.hide();
  }

  /**
   * Applique les filtres de recherche
  //  */
  // applyFilters(): void {
  //   let filtered = [...this.users];

  //   // Filtre par recherche textuelle
  //   if (this.filters.search) {
  //     const searchTerm = this.filters.search.toLowerCase();
  //     filtered = filtered.filter(user =>
  //       user.nom?.toLowerCase().includes(searchTerm) ||
  //       user.prenom?.toLowerCase().includes(searchTerm) ||
  //       user.email?.toLowerCase().includes(searchTerm)
  //     );
  //   }

  //   // Filtre par rôle
  //   if (this.filters.role) {
  //     filtered = filtered.filter(user =>
  //       user.role_id && String(user.role_id) === this.filters.role
  //     );
  //   }

  //   // Filtre par statut
  //   if (this.filters.status) {
  //     filtered = filtered.filter(user => String(user.actif) === this.filters.status);
  //   }

  //   this.filteredUtilisateurs = filtered;

  // }


  ajouter() {
    // if (this.ajoutForm.invalid) {
    //   this.notification.error("Veuillez remplir tous les champs requis");
    //   return;
    // }

    const formData = this.ajoutForm.value;
    const userData = {
      nom: formData.nom,
      prenom: formData.prenom,
      email: formData.email,
      mot_de_passe: formData.mot_de_passe || '', // Changer mot_de_passe en password
      role_id: parseInt(formData.role_id, 10), // Convertir en nombre entier
      actif: formData.actif || true
    };

    this.services.save(userData).subscribe({
      next: (response) => {
        console.log('Utilisateur créé:', response);
        this.close();
        this.ajoutForm.reset();
        this.loadUtilisateurs();
        this.notification.success("Utilisateur ajouté avec succès!");
      },
      error: (error) => {
        console.error('Erreur détaillée:', error);

        let errorMessage = "Échec d'enregistrement de l'utilisateur";

        if (error.status === 422) {
          // Validation errors
          const validationErrors = error.error?.errors || {};
          const firstError = Object.values(validationErrors)[0];
          if (firstError && Array.isArray(firstError)) {
            errorMessage = firstError[0] || errorMessage;
          }
        } else if (error.status === 409) {
          // Conflict (email already exists)
          errorMessage = "Cet email est déjà utilisé";
        } else if (error.status === 500) {
          // Server error
          errorMessage = "Erreur serveur, veuillez réessayer";
        }

        this.notification.error(errorMessage);
      }
    });
  }
  modifier() {
    if (this.selectedUser) {
      const updatedUser = {
        id_user: this.selectedUser.id_user, // Utiliser 'id_user' comme dans le modèle
        nom: this.editForm.get('nom')?.value,
        prenom: this.editForm.get('prenom')?.value,
        email: this.editForm.get('email')?.value,
        mot_de_passe: this.editForm.get('mot_de_passe')?.value, // Changer mot_de_passe en password
        role_id: this.editForm.get('role_id')?.value,
        actif: this.editForm.get('actif')?.value,
      };

      // Ne pas envoyer le mot de passe s'il est vide
      if (!updatedUser.mot_de_passe) {
        delete updatedUser.mot_de_passe;
      }

      this.services.update(updatedUser).subscribe(
        (response) => {
          const index = this.users.findIndex(
            (u) => u.id_user === this.selectedUser.id_user
          );
          if (index !== -1) {
            this.users[index] = response.utilisateur || response;
          }

          this.editModal.hide();
          this.notification.success("Utilisateur modifié avec succès !");
          this.selectedUser = null;
          this.loadUtilisateurs();
        },
        (error) => {
          console.error('Erreur lors de la modification :', error);
          this.notification.error("Échec de la modification de l'utilisateur !");
        }
      );
    }
  }


  // getAll() {
  //   this.services.get().subscribe(
  //     (response) => {
  //       this.users = response;
  //     }
  //   );
  // }

  loadUtilisateurs() {
    this.services.get().subscribe(
      (response) => {
        console.log('Utilisateurs chargés:', response);
        // S'assurer que chaque utilisateur a un id_user
        this.users = response.map((user: any) => ({
          ...user,
          id_user: user.id_user || user.id
        }));
      }
    );
  }

  openDeleteModal(user: any) {
    this.selectedUser = user;
    const deleteModal = document.getElementById('deleteModal');
    if (this.deleteModal) {
      this.deleteModal.show();
    }
  }

  supprimer() {
    if (this.selectedUser) {
      this.services.delete(this.selectedUser.id_user).subscribe(
        (response) => {
          this.users = this.users.filter(
            (u) => u.id_user !== this.selectedUser.id_user
          );
          this.selectedUser = null;

          const deleteModal = document.getElementById('deleteModal');
          if (deleteModal) {
            this.deleteModal?.hide();
          }
          this.notification.success("Utilisateur supprimé avec succès !");
        },
        (error) => {
          console.error(error);
          this.notification.error("Échec de la suppression de l'utilisateur !");
        }
      );
    }
  }

  openEditModal(user: any) {
    this.selectedUser = user;

    this.editForm.patchValue({
      nom: user.nom,
      prenom: user.prenom,
      email: user.email,
      mot_de_passe: user.mot_de_passe, // Changer mot_de_passe en password
      role_id: user.role_id,
      actif: user.actif,
    });

    if (this.editModal) {
      this.editModal.show();
    }
  }


  /**
    * Récupère le rôle principal d'un utilisateur (le premier rôle)
    */
  getUserPrimaryRole(user: any): string {
    if (!user.roles || !Array.isArray(user.roles) || user.roles.length === 0) {
      return 'Aucun rôle';
    }
    return user.roles[0].nom;
  }

  /**
   * Formate l'affichage du rôle d'un utilisateur
   */
  // getRoleDisplay(user: any): { name: string; color: string } {
  getRoleDisplay(user: any): { name: string; className: string } {
    // Convertit l'ID du rôle en chaîne pour la recherche dans l'objet de mapping
    const roleId = user.role_id?.toString();

    // Si le rôle est trouvé, on retourne le nom et la couleur correspondants
    // if (roleId && this.roleDisplayMapping[roleId]) {
    //   return this.roleDisplayMapping[roleId];
    // }

    // // Cas par défaut si l'ID n'est pas trouvé
    // return { name: 'Rôle inconnu', color: 'grey' };

    if (roleId && this.roleDisplayMapping[roleId]) {
      return this.roleDisplayMapping[roleId];
    }

    return { name: 'Rôle inconnu', className: 'unknown-bg' };
  }

  /**
   * Récupère le statut d'un utilisateur avec une classe CSS
   */
  getUserStatus(utilisateur: any): { text: string; class: string } {
    const status = utilisateur.statut || 'active';
    return {
      text: status === 'active' ? 'Actif' : 'Inactif',
      class: status === 'active' ? 'status-active' : 'status-inactive'
    };
  }

}
