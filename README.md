# DEMO - Rendez-vous — Application de gestion de rendez-vous médicaux

Application web DEMO de prise et gestion de rendez-vous médicaux, construite avec Next.js 16, Prisma et SQLite.

## Stack technique

- **Next.js 16** (App Router, TypeScript)
- **Tailwind CSS v4**
- **Prisma 6** + **SQLite** (base locale)
- **API Routes** Next.js

## Installation et lancement

### 1. Cloner et installer les dépendances

```bash
npm install
```

### 2. Initialiser la base de données

```bash
npm run db:push    # Crée la base SQLite et applique le schéma
npm run db:seed    # Peuple la base avec des données de démonstration
```

### 3. Lancer le serveur de développement

```bash
npm run dev
```

Ouvrir [http://localhost:3000](http://localhost:3000).

---

## Données de démonstration

Après le seed, la base contient :

| Entité   | Données                                                   |
|----------|-----------------------------------------------------------|
| Patients | Alice Dupont (`alice@demo.fr`), Bob Lambert (`bob@demo.fr`) |
| Médecins | Dr. Sophie Martin (Généraliste), Dr. Thomas Bernard (Cardio), Dr. Élise Petit (Dermato) |
| Créneaux | ~16 créneaux répartis sur 5 jours à venir                 |
| RDV      | 3 rendez-vous exemples (CONFIRME, EN_ATTENTE, TERMINE)    |

---

## Fonctionnalités

### Espace Patient (`/patient`)
- Sélection du patient (démo sans authentification)
- Liste des médecins disponibles
- Visualisation des créneaux libres par date
- Prise de rendez-vous en 3 étapes (médecin → créneau → confirmation)
- Vue de ses rendez-vous avec possibilité d'annulation

### Espace Admin (`/admin`)
- Tableau de bord avec statistiques par statut
- Liste de tous les rendez-vous avec filtres (médecin, statut, date)
- Actions : confirmer, marquer comme terminé, annuler, supprimer
- CRUD médecins (`/admin/medecins`)
- CRUD créneaux (`/admin/creneaux`)

---

## API Routes

| Méthode   | Endpoint                          | Description                         |
|-----------|-----------------------------------|-------------------------------------|
| `GET`     | `/api/medecins`                   | Liste tous les médecins             |
| `POST`    | `/api/medecins`                   | Crée un médecin                     |
| `PATCH`   | `/api/medecins/[id]`              | Met à jour un médecin               |
| `DELETE`  | `/api/medecins/[id]`              | Supprime un médecin                 |
| `GET`     | `/api/medecins/[id]/creneaux`     | Créneaux disponibles d'un médecin   |
| `GET`     | `/api/creneaux`                   | Tous les créneaux                   |
| `POST`    | `/api/creneaux`                   | Crée un créneau                     |
| `DELETE`  | `/api/creneaux/[id]`              | Supprime un créneau                 |
| `GET`     | `/api/patients`                   | Liste les patients                  |
| `GET`     | `/api/rendezvous`                 | Liste les RDV (filtrable)           |
| `POST`    | `/api/rendezvous`                 | Prend un rendez-vous                |
| `PATCH`   | `/api/rendezvous/[id]`            | Met à jour le statut                |
| `DELETE`  | `/api/rendezvous/[id]`            | Supprime un RDV                     |

---

## Règles métier

- Un créneau ne peut être réservé qu'une seule fois (vérification + transaction)
- Réserver → statut `EN_ATTENTE`
- Admin confirme → `CONFIRME`
- Admin marque terminé → `TERMINE`
- Annulation (patient ou admin) → `ANNULE` + créneau remis disponible
- Un RDV `TERMINE` ne peut plus être modifié

---

## Scripts disponibles

```bash
npm run dev          # Serveur de développement
npm run build        # Build de production
npm run db:push      # Applique le schéma Prisma à la DB
npm run db:seed      # Peuple la base avec des données démo
npm run db:reset     # Recrée la base et re-seed
npm run db:studio    # Interface visuelle Prisma Studio
```
