// DELETE /api/creneaux/[id] — supprime un créneau (admin)

import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const creneauId = parseInt(id);

    // Check if creneau is linked to a RDV
    const rdv = await prisma.rendezVous.findUnique({ where: { creneauId } });
    if (rdv) {
      return NextResponse.json(
        { error: 'Impossible de supprimer un créneau avec un rendez-vous associé' },
        { status: 409 }
      );
    }

    await prisma.creneau.delete({ where: { id: creneauId } });
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}
