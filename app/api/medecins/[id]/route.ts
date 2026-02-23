// PATCH /api/medecins/[id] — met à jour un médecin
// DELETE /api/medecins/[id] — supprime un médecin

import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const medecinId = parseInt(id);
    const body = await request.json();
    const { nom, specialite } = body;

    if (!nom?.trim() || !specialite?.trim()) {
      return NextResponse.json({ error: 'Nom et spécialité requis' }, { status: 400 });
    }

    const medecin = await prisma.medecin.update({
      where: { id: medecinId },
      data: { nom: nom.trim(), specialite: specialite.trim() },
    });
    return NextResponse.json(medecin);
  } catch {
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const medecinId = parseInt(id);
    await prisma.medecin.delete({ where: { id: medecinId } });
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}
