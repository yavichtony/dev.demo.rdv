// GET /api/medecins/[id]/creneaux — créneaux disponibles d'un médecin

import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const medecinId = parseInt(id);

    const creneaux = await prisma.creneau.findMany({
      where: {
        medecinId,
        disponible: true,
        // Only future or today's dates
        date: { gte: new Date().toISOString().split('T')[0] },
      },
      orderBy: [{ date: 'asc' }, { heureDebut: 'asc' }],
    });

    return NextResponse.json(creneaux);
  } catch {
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}
