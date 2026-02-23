// Shared TypeScript types for the medical appointment application

export type StatusRendezVous = 'EN_ATTENTE' | 'CONFIRME' | 'ANNULE' | 'TERMINE';

export interface Patient {
  id: number;
  nom: string;
  email: string;
  createdAt: string;
}

export interface Medecin {
  id: number;
  nom: string;
  specialite: string;
}

export interface Creneau {
  id: number;
  medecinId: number;
  medecin?: Medecin;
  date: string;
  heureDebut: string;
  heureFin: string;
  disponible: boolean;
}

export interface RendezVous {
  id: number;
  patientId: number;
  patient?: Patient;
  medecinId: number;
  medecin?: Medecin;
  creneauId: number;
  creneau?: Creneau;
  motif: string;
  status: StatusRendezVous;
  createdAt: string;
}

// Status display config
export const STATUS_LABELS: Record<StatusRendezVous, string> = {
  EN_ATTENTE: 'En attente',
  CONFIRME: 'Confirmé',
  ANNULE: 'Annulé',
  TERMINE: 'Terminé',
};

export const STATUS_COLORS: Record<StatusRendezVous, string> = {
  EN_ATTENTE: 'bg-yellow-100 text-yellow-800',
  CONFIRME: 'bg-blue-100 text-blue-800',
  ANNULE: 'bg-red-100 text-red-800',
  TERMINE: 'bg-green-100 text-green-800',
};
