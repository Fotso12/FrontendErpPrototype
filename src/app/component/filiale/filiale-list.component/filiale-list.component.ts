import { Component, OnInit, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { FormsModule } from '@angular/forms';
import { FilialeModel } from '../../../modeles/filiales/filiale.model';
import { EntrepriseModel } from '../../../modeles/entreprises/entreprise.model';
import { FilialeService } from '../../../services/filiale.service';
import { EntrepriseService } from '../../../services/entreprise.service';
import { NotificationService } from '../../../services/notification.service';
import { NavComponent } from '../../nav/nav.component';

interface FilialeFilters {
  search: string;
  status: string;
  entreprise: string;
}

@Component({
  selector: 'app-filiale-list',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, NavComponent],
  templateUrl: './filiale-list.component.html',
  styleUrls: ['./filiale-list.component.scss']
})
export class FilialeListComponent implements OnInit, AfterViewInit {
  filiales: FilialeModel[] = [];
  entreprises: EntrepriseModel[] = [];
  filteredFiliales: any[] = [];
  filialeModal: any;
  editModal: any;
  deleteModal: any;
  editForm!: FormGroup;
  ajoutForm!: FormGroup;
  selectedFiliale: any = null;

  // Filtres de recherche
  filters: FilialeFilters = {
    search: '',
    status: '',
    entreprise: ''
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
    private filialeService: FilialeService,
    private entrepriseService: EntrepriseService,
    private notification: NotificationService
  ) { }

  ngOnInit(): void {
    this.loadFiliales();
    this.loadEntreprises();
    this.initializeForms();
  }

  initializeForms(): void {
    this.ajoutForm = this.fb.group({
      nom: ['', [Validators.required]],
      adresse: ['', [Validators.required]],
      secteur_activite: ['', [Validators.required]],
      telephone: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]],
      entreprise_id: ['', [Validators.required]],
      actif: [true],
    });

    this.editForm = this.fb.group({
      nom: ['', [Validators.required]],
      adresse: ['', [Validators.required]],
      secteur_activite: ['', [Validators.required]],
      telephone: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]],
      entreprise_id: ['', [Validators.required]],
      actif: [true],
    });
  }

  ngAfterViewInit() {
    this.filialeModal = new (window as any).bootstrap.Modal(
      document.getElementById('filialeModal')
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
    if (this.filialeModal) {
      this.filialeModal.show();
    }
  }

  close() {
    this.filialeModal?.hide();
  }

  ajouter() {
    if (this.ajoutForm.invalid) {
      this.notification.error("Veuillez remplir tous les champs obligatoires");
      return;
    }

    this.saving = true;
    const formData = this.ajoutForm.value;

    this.filialeService.save(formData).subscribe({
      next: (response: any) => {
        this.notification.success(`La filiale "${formData.nom}" a été créée avec succès.`);
        this.close();
        this.ajoutForm.reset({ actif: true });
        this.loadFiliales();
        this.saving = false;
      },
      error: (error: any) => {
        console.error('Erreur lors de l\'ajout de la filiale:', error);
        this.notification.error("Une erreur est survenue lors de la création de la filiale");
        this.saving = false;
      }
    });
  }

  modifier() {
    if (this.editForm.invalid || !this.selectedFiliale) {
      this.notification.error("Veuillez remplir tous les champs obligatoires");
      return;
    }

    this.saving = true;
    const updatedFiliale = {
      id_filiale: this.selectedFiliale.id_filiale || this.selectedFiliale.id,
      ...this.editForm.value
    };

    this.filialeService.update(updatedFiliale).subscribe({
      next: (response: any) => {
        this.notification.success(`La filiale "${updatedFiliale.nom}" a été modifiée avec succès.`);
        this.editModal?.hide();
        this.loadFiliales();
        this.saving = false;
      },
      error: (error: any) => {
        console.error('Erreur lors de la modification:', error);
        this.notification.error("Une erreur est survenue lors de la modification de la filiale");
        this.saving = false;
      }
    });
  }

  loadFiliales() {
    this.filialeService.get().subscribe(
      (response: any) => {
        this.filiales = response.map((filiale: any) => ({
          ...filiale,
          id_filiale: filiale.id_filiale || filiale.id
        }));
        this.filteredFiliales = [...this.filiales];
        this.loading = false;
      },
      (error: any) => {
        console.error('Erreur lors du chargement des filiales:', error);
        this.loading = false;
      }
    );
  }

  loadEntreprises() {
    this.entrepriseService.get().subscribe(
      (response: any) => {
        this.entreprises = response.map((entreprise: any) => ({
          ...entreprise,
          id_entreprise: entreprise.id_entreprise || entreprise.id
        }));
      },
      (error: any) => {
        console.error('Erreur lors du chargement des entreprises:', error);
      }
    );
  }

  applyFilters() {
    this.filteredFiliales = this.filiales.filter(filiale => {
      const matchesSearch = this.filters.search === '' ||
        filiale.nom?.toLowerCase().includes(this.filters.search.toLowerCase());

      const matchesStatus = this.filters.status === '' ||
        (this.filters.status === 'active' && filiale.actif) ||
        (this.filters.status === 'inactive' && !filiale.actif);

      const matchesEntreprise = this.filters.entreprise === '' ||
        filiale.entreprise_id?.toString() === this.filters.entreprise;

      return matchesSearch && matchesStatus && matchesEntreprise;
    });
  }

  openDeleteModal(filiale: any) {
    this.selectedFiliale = filiale;
    if (this.deleteModal) {
      this.deleteModal.show();
    }
  }

  supprimer() {
    if (!this.selectedFiliale) return;

    const filialeId = this.selectedFiliale.id_filiale || this.selectedFiliale.id;
    this.filialeService.delete(filialeId).subscribe({
      next: () => {
        this.notification.success(`La filiale "${this.selectedFiliale.nom}" a été supprimée avec succès.`);
        this.deleteModal?.hide();
        this.loadFiliales();
      },
      error: (error: any) => {
        console.error('Erreur lors de la suppression:', error);
        this.notification.error("Erreur lors de la suppression de la filiale");
      }
    });
  }

  openEditModal(filiale: any) {
    this.selectedFiliale = filiale;
    this.editForm.patchValue({
      nom: filiale.nom || '',
      adresse: filiale.adresse || '',
      secteur_activite: filiale.secteur_activite || '',
      telephone: filiale.telephone || '',
      email: filiale.email || '',
      entreprise_id: filiale.entreprise_id || '',
      actif: filiale.actif !== undefined ? filiale.actif : true,
    });

    if (this.editModal) {
      this.editModal.show();
    }
  }

  getFilialeStatus(filiale: any): { text: string; class: string } {
    const status = filiale.actif !== undefined ? filiale.actif : true;
    return {
      text: status ? 'Actif' : 'Inactif',
      class: status ? 'status-active' : 'status-inactive'
    };
  }

  getEntrepriseName(entrepriseId: number): string {
    const entreprise = this.entreprises.find(e => e.id_entreprise === entrepriseId);
    return entreprise ? entreprise.nom || 'Inconnue' : 'Inconnue';
  }
}
