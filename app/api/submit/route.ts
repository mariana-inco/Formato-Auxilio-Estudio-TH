import { NextRequest, NextResponse } from 'next/server';
import { writeFile, mkdir } from 'fs/promises';
import path from 'path';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const data: Record<string, any> = {};

    // Crear carpeta uploads si no existe
    const uploadsDir = path.join(process.cwd(), 'uploads');
    try {
      await mkdir(uploadsDir, { recursive: true });
    } catch (error) {
      // Ya existe, ignorar
    }

    for (const [key, value] of formData.entries()) {
      if (value instanceof File) {
        // Guardar el archivo
        const bytes = await value.arrayBuffer();
        const buffer = Buffer.from(bytes);
        const filePath = path.join(uploadsDir, value.name);
        await writeFile(filePath, buffer);
        data[key] = value.name; // guardar el nombre en JSON
      } else {
        data[key] = value;
      }
    }

    // Escribir JSON
    const jsonPath = path.join(process.cwd(), 'respuestas campos.json');
    await writeFile(jsonPath, JSON.stringify(data, null, 2));

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Error al guardar' }, { status: 500 });
  }
}