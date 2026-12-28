import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { masterSchemas, zodErrors, type JenisMaster } from "@/lib/validations";

function isJenis(v: string): v is JenisMaster {
  return v in masterSchemas;
}

export async function POST(
  req: Request,
  { params }: { params: { jenis: string } }
) {
  if (!isJenis(params.jenis)) return NextResponse.json({ error: "Jenis tidak dikenal." }, { status: 404 });
  const jenis = params.jenis;

  const body = await req.json().catch(() => null);
  const parsed = masterSchemas[jenis].safeParse(body ?? {});
  if (!parsed.success) {
    return NextResponse.json({ error: "Data tidak valid.", detail: zodErrors(parsed.error) }, { status: 400 });
  }

  try {
    if (jenis === "supplier") await prisma.supplier.create({ data: parsed.data as { nama: string; kontak?: string } });
    else if (jenis === "pedagang") await prisma.pedagang.create({ data: parsed.data as { nama: string; kontak?: string } });
    else if (jenis === "pekerja") await prisma.pekerja.create({ data: { nama: parsed.data.nama } });
    else await prisma.pembungkus.create({ data: { nama: parsed.data.nama } });
    return NextResponse.json({ ok: true });
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
      return NextResponse.json({ error: "Nama sudah terdaftar." }, { status: 409 });
    }
    throw e;
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: { jenis: string } }
) {
  if (!isJenis(params.jenis)) return NextResponse.json({ error: "Jenis tidak dikenal." }, { status: 404 });
  const jenis = params.jenis;

  const id = new URL(req.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "id wajib ada." }, { status: 400 });

  try {
    if (jenis === "supplier") await prisma.supplier.delete({ where: { id } });
    else if (jenis === "pedagang") await prisma.pedagang.delete({ where: { id } });
    else if (jenis === "pekerja") await prisma.pekerja.delete({ where: { id } });
    else await prisma.pembungkus.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2003") {
      return NextResponse.json(
        { error: "Tidak bisa dihapus — sudah dipakai dalam transaksi." },
        { status: 409 }
      );
    }
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2025") {
      return NextResponse.json({ error: "Data tidak ditemukan." }, { status: 404 });
    }
    throw e;
  }
}
