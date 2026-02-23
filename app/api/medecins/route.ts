// GET /api/medecins  — liste tous les médecins
// POST /api/medecins — crée un médecin (admin)

import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const medecins = await prisma.medecin.findMany({
      orderBy: { nom: 'asc' },
    });
    return NextResponse.json(medecins);
  } catch {
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { nom, specialite } = body;

    if (!nom?.trim() || !specialite?.trim()) {
      return NextResponse.json({ error: 'Nom et spécialité requis' }, { status: 400 });
    }

    const medecin = await prisma.medecin.create({
      data: { nom: nom.trim(), specialite: specialite.trim() },
    });
    return NextResponse.json(medecin, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}
