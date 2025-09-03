declare global {
  interface Window {
    bootstrap: any;
  }
}
import { Component, OnInit, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { FormsModule } from '@angular/forms';
import { EntrepriseModel } from '../../../modeles/entreprises/entreprise.model';
import { EntrepriseService } from '../../../services/entreprise.service';
import { NotificationService } from '../../../services/notification.service';
import { NavComponent } from '../../nav/nav.component';

interface EntrepriseFilters {
  search: string;
  status: string;
}

@Component({
  selector: 'app-entreprise-list',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, NavComponent],
  templateUrl: './entreprise-list.component.html',
  styleUrls: ['./entreprise-list.component.scss']
})
export class EntrepriseListComponent implements OnInit, AfterViewInit {
  entreprises: EntrepriseModel[] = [];
  filteredEntreprises: any[] = [];
  entrepriseModal: any;
  editModal: any;
  deleteModal: any;
  editForm!: FormGroup;
  ajoutForm!: FormGroup;
  selectedEntreprise: any = null;

  // Filtres de recherche
  filters: EntrepriseFilters = {
    search: '',
    status: ''
  };

  // Options de filtres
  statusOptions = [
    { value: '', label: 'Tous les statuts' },
    { value: 'active', label: 'Actif' },
    { value: 'inactive', label: 'Inactif' }
  ];

  // États de chargement
  loading = true;
  saving = false;

  constructor(
    private fb: FormBuilder,
    private entrepriseService: EntrepriseService,
    private notification: NotificationService
  ) { }

  ngOnInit(): void {
    this.loadEntreprises();
    this.initializeForms();
  }

  initializeForms(): void {
    this.ajoutForm = this.fb.group({
      nom: ['', [Validators.required]],
      adresse: ['', [Validators.required]],
      telephone: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]],
      secteur: ['', [Validators.required]],
      actif: [true],
    });

    this.editForm = this.fb.group({
      nom: ['', [Validators.required]],
      adresse: ['', [Validators.required]],
      telephone: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]],
      secteur: ['', [Validators.required]],
      actif: [true],
    });
  }

  ngAfterViewInit() {
    this.entrepriseModal = new (window as any).bootstrap.Modal(
      document.getElementById('entrepriseModal')
    );
    this.editModal = new (window as any).bootstrap.Modal(
      document.getElementById('editModal')
    );
    this.deleteModal = new (window as any).bootstrap.Modal(
      document.getElementById('deleteModal')
    );
  }

  open() {
    this.ajoutForm.reset({ actif: true });
    if (this.entrepriseModal) {
      this.entrepriseModal.show();
    }
  }

  close() {
    this.entrepriseModal?.hide();
  }

  ajouter() {
    if (this.ajoutForm.invalid) {
      this.notification.error("Veuillez remplir tous les champs obligatoires");
      return;
    }

    this.saving = true;
    const formData = this.ajoutForm.value;

    this.entrepriseService.save(formData).subscribe({
      next: (response: any) => {
        this.notification.success(`L'entreprise "${formData.nom}" a été créée avec succès.`);
        this.close();
        this.ajoutForm.reset({ actif: true });
        this.loadEntreprises();
        this.saving = false;
      },
      error: (error: any) => {
        console.error('Erreur lors de l\'ajout de l\'entreprise:', error);

        let errorMessage = "Une erreur est survenue lors de la création de l'entreprise";
        if (error.status === 422) {
          const validationErrors = error.error?.errors || {};
          const firstError = Object.values(validationErrors)[0];
          if (firstError && Array.isArray(firstError)) {
            errorMessage = firstError[0] || errorMessage;
          }
        }

        this.notification.error(errorMessage);
        this.saving = false;
      }
    });
  }

  modifier() {
    if (this.editForm.invalid || !this.selectedEntreprise) {
      this.notification.error("Veuillez remplir tous les champs obligatoires");
      return;
    }

    this.saving = true;
    const updatedEntreprise = {
      id_entreprise: this.selectedEntreprise.id_entreprise || this.selectedEntreprise.id,
      ...this.editForm.value
    };

    this.entrepriseService.update(updatedEntreprise).subscribe({
      next: (response: any) => {
        this.notification.success(`L'entreprise "${updatedEntreprise.nom}" a été modifiée avec succès.`);
        this.editModal?.hide();
        this.loadEntreprises();
        this.saving = false;
      },
      error: (error: any) => {
        console.error('Erreur lors de la modification:', error);

        let errorMessage = "Une erreur est survenue lors de la modification de l'entreprise";
        if (error.status === 422) {
          const validationErrors = error.error?.errors || {};
          const firstError = Object.values(validationErrors)[0];
          if (firstError && Array.isArray(firstError)) {
            errorMessage = firstError[0] || errorMessage;
          }
        }

        this.notification.error(errorMessage);
        this.saving = false;
      }
    });
  }

  loadEntreprises() {
    this.entrepriseService.get().subscribe(
      (response: any) => {
        this.entreprises = response.map((entreprise: any) => ({
          ...entreprise,
          id_entreprise: entreprise.id_entreprise || entreprise.id
        }));
        this.filteredEntreprises = [...this.entreprises];
        this.loading = false;
      },
      (error: any) => {
        console.error('Erreur lors du chargement des entreprises:', error);
        this.loading = false;
      }
    );
  }

  applyFilters() {
    this.filteredEntreprises = this.entreprises.filter(entreprise => {
      const matchesSearch = this.filters.search === '' ||
        entreprise.nom?.toLowerCase().includes(this.filters.search.toLowerCase());

      const matchesStatus = this.filters.status === '' ||
        (this.filters.status === 'active' && entreprise.actif) ||
        (this.filters.status === 'inactive' && !entreprise.actif);

      return matchesSearch && matchesStatus;
    });
  }

  openDeleteModal(entreprise: any) {
    this.selectedEntreprise = entreprise;
    if (this.deleteModal) {
      this.deleteModal.show();
    }
  }

  supprimer() {
    if (!this.selectedEntreprise) return;

    const entrepriseId = this.selectedEntreprise.id_entreprise || this.selectedEntreprise.id;
    this.entrepriseService.delete(entrepriseId).subscribe({
      next: () => {
        this.notification.success(`L'entreprise "${this.selectedEntreprise.nom}" a été supprimée avec succès.`);
        this.deleteModal?.hide();
        this.loadEntreprises();
      },
      error: (error: any) => {
        console.error('Erreur lors de la suppression:', error);
        this.notification.error("Erreur lors de la suppression de l'entreprise");
      }
    });
  }

  openEditModal(entreprise: any) {
    this.selectedEntreprise = entreprise;
    this.editForm.patchValue({
      nom: entreprise.nom || '',
      adresse: entreprise.adresse || '',
      telephone: entreprise.telephone || '',
      email: entreprise.email || '',
      secteur: entreprise.secteur_activite || '',
      actif: entreprise.actif !== undefined ? entreprise.actif : true,
    });

    if (this.editModal) {
      this.editModal.show();
    }
  }

  getEntrepriseStatus(entreprise: any): { text: string; class: string } {
    const status = entreprise.actif !== undefined ? entreprise.actif : true;
    return {
      text: status ? 'Actif' : 'Inactif',
      class: status ? 'status-active' : 'status-inactive'
    };
  }

}
