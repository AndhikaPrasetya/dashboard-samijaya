import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { setorSchema, zodErrors } from "@/lib/validations";
import { awalHari } from "@/lib/format";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = setorSchema.safeParse(body ?? {});
  if (!parsed.success) {
    return NextResponse.json({ error: "Data tidak valid.", detail: zodErrors(parsed.error) }, { status: 400 });
  }
  const d = parsed.data;

  const pedagang = await prisma.pedagang.findUnique({ where: { id: d.pedagangId } });
  if (!pedagang) return NextResponse.json({ error: "Pedagang tidak ditemukan." }, { status: 400 });

  // Setoran boleh sebagian / melebihi saldo (kelebihan dicatat di catatan) — tanpa blokir.
  const data = await prisma.setoran.create({
    data: {
      tanggal: awalHari(d.tanggal),
      pedagangId: d.pedagangId,
      nominal: d.nominal.toFixed(2),
      catatan: d.catatan || null,
    },
  });
  return NextResponse.json({ ok: true, id: data.id });
}
