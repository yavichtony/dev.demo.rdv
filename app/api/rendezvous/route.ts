// GET  /api/rendezvous  — liste les rendez-vous (filtrables)
// POST /api/rendezvous  — crée un rendez-vous

import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

const INCLUDE_FULL = {
  patient: true,
  medecin: true,
  creneau: true,
};

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const patientId = searchParams.get('patientId');
    const medecinId = searchParams.get('medecinId');
    const status = searchParams.get('status');
    const date = searchParams.get('date');

    const where: Record<string, unknown> = {};
    if (patientId) where.patientId = parseInt(patientId);
    if (medecinId) where.medecinId = parseInt(medecinId);
    if (status) where.status = status;
    if (date) where.creneau = { date };

    const rendezvous = await prisma.rendezVous.findMany({
      where,
      include: INCLUDE_FULL,
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json(rendezvous);
  } catch {
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { patientId, medecinId, creneauId, motif } = body;

    if (!patientId || !medecinId || !creneauId) {
      return NextResponse.json({ error: 'patientId, medecinId et creneauId sont requis' }, { status: 400 });
    }

    // Check that the creneau is still available
    const creneau = await prisma.creneau.findUnique({ where: { id: creneauId } });
    if (!creneau) {
      return NextResponse.json({ error: 'Créneau introuvable' }, { status: 404 });
    }
    if (!creneau.disponible) {
      return NextResponse.json({ error: 'Ce créneau n\'est plus disponible' }, { status: 409 });
    }

    // Create RDV and mark creneau as unavailable in a transaction
    const rdv = await prisma.$transaction(async (tx) => {
      const created = await tx.rendezVous.create({
        data: {
          patientId: parseInt(patientId),
          medecinId: parseInt(medecinId),
          creneauId: parseInt(creneauId),
          motif: motif ?? 'Consultation',
          status: 'EN_ATTENTE',
        },
        include: INCLUDE_FULL,
      });
      await tx.creneau.update({
        where: { id: creneauId },
        data: { disponible: false },
      });
      return created;
    });

    return NextResponse.json(rdv, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}
