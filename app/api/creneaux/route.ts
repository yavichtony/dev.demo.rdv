// GET /api/creneaux          — tous les créneaux (optionnel: ?medecinId=)
// POST /api/creneaux         — crée un créneau (admin)

import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const medecinId = searchParams.get('medecinId');

    const creneaux = await prisma.creneau.findMany({
      where: medecinId ? { medecinId: parseInt(medecinId) } : undefined,
      include: { medecin: true },
      orderBy: [{ date: 'asc' }, { heureDebut: 'asc' }],
    });
    return NextResponse.json(creneaux);
  } catch {
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { medecinId, date, heureDebut, heureFin } = body;

    if (!medecinId || !date || !heureDebut || !heureFin) {
      return NextResponse.json({ error: 'Tous les champs sont requis' }, { status: 400 });
    }

    const creneau = await prisma.creneau.create({
      data: {
        medecinId: parseInt(medecinId),
        date,
        heureDebut,
        heureFin,
        disponible: true,
      },
      include: { medecin: true },
    });
    return NextResponse.json(creneau, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}
