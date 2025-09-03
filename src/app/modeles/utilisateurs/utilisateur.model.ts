export class UtilisateurModel {
  public id_user?: number;
  public nom?: string;
  public prenom?: string;
  public email?: string;
  public mot_de_passe?: string; // Changer mot_de_passe en password
  public role_id?: number;
  public actif?: boolean;


  public constructor() {

  }

}
export interface Utilisateur {
  id?: number;
  nom: string;
  prenom: string;
  email: string;
  mot_de_passe?: string;
  telephone?: string;
  adresse?: string;
  date_naissance?: string;
  statut: 'actif' | 'inactif';
  role_id?: number;
  entreprise_id?: number;
  created_at?: string;
  updated_at?: string;
  role?: Role;
  entreprise?: Entreprise;
}

export interface Role {
  id?: number;
  nom: string;
  description?: string;
  permissions?: Permission[];
}

export interface Permission {
  id?: number;
  nom: string;
  description?: string;
  slug: string;
}

export interface Entreprise {
  id?: number;
  nom: string;
  adresse?: string;
  telephone?: string;
  email?: string;
  secteur?: string;
  tva?: string;
}
