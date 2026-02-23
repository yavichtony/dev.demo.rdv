// GET /api/patients — liste les patients (pour la vue admin et sélecteur)

import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const patients = await prisma.patient.findMany({
      orderBy: { nom: 'asc' },
    });
    return NextResponse.json(patients);
  } catch {
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}
