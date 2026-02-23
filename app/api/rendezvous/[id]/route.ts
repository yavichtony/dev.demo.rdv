// PATCH  /api/rendezvous/[id] — met à jour le statut
// DELETE /api/rendezvous/[id] — supprime un rendez-vous

import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

const VALID_STATUSES = ['EN_ATTENTE', 'CONFIRME', 'ANNULE', 'TERMINE'];

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const rdvId = parseInt(id);
    const body = await request.json();
    const { status } = body;

    if (!status || !VALID_STATUSES.includes(status)) {
      return NextResponse.json({ error: `Statut invalide. Valeurs acceptées: ${VALID_STATUSES.join(', ')}` }, { status: 400 });
    }

    // If cancelling, make the creneau available again
    const rdv = await prisma.$transaction(async (tx) => {
      const existing = await tx.rendezVous.findUnique({
        where: { id: rdvId },
        include: { creneau: true },
      });
      if (!existing) throw new Error('NOT_FOUND');

      // Business rule: cannot change status of a TERMINE RDV
      if (existing.status === 'TERMINE' && status !== 'TERMINE') {
        throw new Error('IMMUTABLE');
      }

      const updated = await tx.rendezVous.update({
        where: { id: rdvId },
        data: { status },
        include: { patient: true, medecin: true, creneau: true },
      });

      // Restore creneau availability if cancelled
      if (status === 'ANNULE' && existing.creneauId) {
        await tx.creneau.update({
          where: { id: existing.creneauId },
          data: { disponible: true },
        });
      }

      return updated;
    });

    return NextResponse.json(rdv);
  } catch (err: unknown) {
    if (err instanceof Error && err.message === 'NOT_FOUND') {
      return NextResponse.json({ error: 'Rendez-vous introuvable' }, { status: 404 });
    }
    if (err instanceof Error && err.message === 'IMMUTABLE') {
      return NextResponse.json({ error: 'Un rendez-vous terminé ne peut pas être modifié' }, { status: 409 });
    }
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const rdvId = parseInt(id);

    // Restore creneau availability on delete
    await prisma.$transaction(async (tx) => {
      const rdv = await tx.rendezVous.findUnique({ where: { id: rdvId } });
      if (!rdv) throw new Error('NOT_FOUND');

      await tx.rendezVous.delete({ where: { id: rdvId } });
      if (rdv.creneauId) {
        await tx.creneau.update({
          where: { id: rdv.creneauId },
          data: { disponible: true },
        });
      }
    });

    return NextResponse.json({ success: true });
  } catch (err: unknown) {
    if (err instanceof Error && err.message === 'NOT_FOUND') {
      return NextResponse.json({ error: 'Rendez-vous introuvable' }, { status: 404 });
    }
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}
