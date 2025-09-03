export class EntrepriseModel {
  public id_entreprise?: number;
  public nom?: string;
  public adresse?: string;
  public telephone?: string;
  public email?: string;
  public secteur?: string;
  public actif?: boolean;

  public constructor() { }
}

export interface Entreprise {
  id?: number;
  nom: string;
  adresse: string;
  telephone: string;
  email: string;
  secteur: string;
  actif: boolean;
  created_at?: string;
  updated_at?: string;
}
