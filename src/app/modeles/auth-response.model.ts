export interface AuthResponse {
  utilisateur: {
    id: number;
    nom: string;
    prenom: string;
    email: string;
    role?: {
      id: number;
      nom: string;
      permissions?: Array<{
        id: number;
        nom: string;
        slug: string;
      }>;
    };
    entreprise?: {
      id: number;
      nom: string;
    };
  };
  token: string;
} 