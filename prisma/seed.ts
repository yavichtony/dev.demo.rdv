// Seed script — populates the SQLite database with demo data
// Run: npx ts-node --compiler-options '{"module":"CommonJS"}' prisma/seed.ts
// Or via:  npm run db:seed

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Generate date strings relative to today
function daysFromNow(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0]; // YYYY-MM-DD
}

async function main() {
  console.log('🌱 Seeding database...');

  // Clean existing data (order matters due to FK constraints)
  await prisma.rendezVous.deleteMany();
  await prisma.creneau.deleteMany();
  await prisma.patient.deleteMany();
  await prisma.medecin.deleteMany();

  // ─── Médecins ────────────────────────────────────────────────
  const dr_martin = await prisma.medecin.create({
    data: { nom: 'Dr. Sophie Martin', specialite: 'Médecin généraliste' },
  });
  const dr_bernard = await prisma.medecin.create({
    data: { nom: 'Dr. Thomas Bernard', specialite: 'Cardiologue' },
  });
  const dr_petit = await prisma.medecin.create({
    data: { nom: 'Dr. Élise Petit', specialite: 'Dermatologue' },
  });

  console.log('✅ Médecins créés');

  // ─── Patients ────────────────────────────────────────────────
  const alice = await prisma.patient.create({
    data: { nom: 'Alice Dupont', email: 'alice@demo.fr' },
  });
  const bob = await prisma.patient.create({
    data: { nom: 'Bob Lambert', email: 'bob@demo.fr' },
  });

  console.log('✅ Patients créés');

  // ─── Créneaux ─────────────────────────────────────────────────
  // Dr. Martin - créneaux sur 3 jours
  const creneauxMartin = await Promise.all([
    prisma.creneau.create({ data: { medecinId: dr_martin.id, date: daysFromNow(1), heureDebut: '09:00', heureFin: '09:30', disponible: true } }),
    prisma.creneau.create({ data: { medecinId: dr_martin.id, date: daysFromNow(1), heureDebut: '09:30', heureFin: '10:00', disponible: true } }),
    prisma.creneau.create({ data: { medecinId: dr_martin.id, date: daysFromNow(1), heureDebut: '10:00', heureFin: '10:30', disponible: true } }),
    prisma.creneau.create({ data: { medecinId: dr_martin.id, date: daysFromNow(2), heureDebut: '14:00', heureFin: '14:30', disponible: true } }),
    prisma.creneau.create({ data: { medecinId: dr_martin.id, date: daysFromNow(2), heureDebut: '14:30', heureFin: '15:00', disponible: true } }),
    prisma.creneau.create({ data: { medecinId: dr_martin.id, date: daysFromNow(3), heureDebut: '11:00', heureFin: '11:30', disponible: true } }),
  ]);

  // Dr. Bernard - créneaux sur 2 jours
  const creneauxBernard = await Promise.all([
    prisma.creneau.create({ data: { medecinId: dr_bernard.id, date: daysFromNow(1), heureDebut: '08:30', heureFin: '09:00', disponible: true } }),
    prisma.creneau.create({ data: { medecinId: dr_bernard.id, date: daysFromNow(1), heureDebut: '09:00', heureFin: '09:30', disponible: true } }),
    prisma.creneau.create({ data: { medecinId: dr_bernard.id, date: daysFromNow(3), heureDebut: '15:00', heureFin: '15:30', disponible: true } }),
    prisma.creneau.create({ data: { medecinId: dr_bernard.id, date: daysFromNow(4), heureDebut: '10:00', heureFin: '10:30', disponible: true } }),
    prisma.creneau.create({ data: { medecinId: dr_bernard.id, date: daysFromNow(4), heureDebut: '10:30', heureFin: '11:00', disponible: true } }),
  ]);

  // Dr. Petit - créneaux sur 2 jours
  const creneauxPetit = await Promise.all([
    prisma.creneau.create({ data: { medecinId: dr_petit.id, date: daysFromNow(2), heureDebut: '09:00', heureFin: '09:20', disponible: true } }),
    prisma.creneau.create({ data: { medecinId: dr_petit.id, date: daysFromNow(2), heureDebut: '09:20', heureFin: '09:40', disponible: true } }),
    prisma.creneau.create({ data: { medecinId: dr_petit.id, date: daysFromNow(5), heureDebut: '14:00', heureFin: '14:20', disponible: true } }),
    prisma.creneau.create({ data: { medecinId: dr_petit.id, date: daysFromNow(5), heureDebut: '14:20', heureFin: '14:40', disponible: true } }),
    prisma.creneau.create({ data: { medecinId: dr_petit.id, date: daysFromNow(5), heureDebut: '14:40', heureFin: '15:00', disponible: true } }),
  ]);

  console.log('✅ Créneaux créés');

  // ─── Rendez-vous exemples ─────────────────────────────────────
  // Alice a un RDV confirmé avec Dr. Martin
  await prisma.rendezVous.create({
    data: {
      patientId: alice.id,
      medecinId: dr_martin.id,
      creneauId: creneauxMartin[0].id,
      motif: 'Consultation',
      status: 'CONFIRME',
    },
  });
  await prisma.creneau.update({ where: { id: creneauxMartin[0].id }, data: { disponible: false } });

  // Bob a un RDV en attente avec Dr. Bernard
  await prisma.rendezVous.create({
    data: {
      patientId: bob.id,
      medecinId: dr_bernard.id,
      creneauId: creneauxBernard[0].id,
      motif: 'Consultation',
      status: 'EN_ATTENTE',
    },
  });
  await prisma.creneau.update({ where: { id: creneauxBernard[0].id }, data: { disponible: false } });

  // Alice a un RDV terminé avec Dr. Petit
  await prisma.rendezVous.create({
    data: {
      patientId: alice.id,
      medecinId: dr_petit.id,
      creneauId: creneauxPetit[0].id,
      motif: 'Consultation',
      status: 'TERMINE',
    },
  });
  await prisma.creneau.update({ where: { id: creneauxPetit[0].id }, data: { disponible: false } });

  console.log('✅ Rendez-vous exemples créés');
  console.log('');
  console.log('🎉 Seed terminé ! Données de démonstration :');
  console.log(`   Patients : alice@demo.fr | bob@demo.fr`);
  console.log(`   Médecins : ${dr_martin.nom}, ${dr_bernard.nom}, ${dr_petit.nom}`);
}

main()
  .catch(e => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
