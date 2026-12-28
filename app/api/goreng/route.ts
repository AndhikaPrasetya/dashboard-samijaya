import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { gorengSchema, zodErrors } from "@/lib/validations";
import { awalHari, UPAH_PER_KWINTAL, MAKAN_PER_ORANG, AIR_PER_ORANG, KW } from "@/lib/format";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = gorengSchema.safeParse(body ?? {});
  if (!parsed.success) {
    return NextResponse.json({ error: "Data tidak valid.", detail: zodErrors(parsed.error) }, { status: 400 });
  }
  const d = parsed.data;

  if (d.hasilKg > d.jumlahKg) {
    return NextResponse.json({ error: "Hasil matang tidak boleh lebih besar dari jumlah digoreng." }, { status: 400 });
  }

  // Stok mentah = Σ pembelian − Σ digoreng
  const [beli, keluar] = await Promise.all([
    prisma.pembelian.aggregate({ _sum: { jumlahKg: true } }),
    prisma.penggorengan.aggregate({ _sum: { jumlahKg: true } }),
  ]);
  const stokMentah = (beli._sum.jumlahKg ?? 0) - (keluar._sum.jumlahKg ?? 0);
  if (d.jumlahKg > stokMentah + 0.0001) {
    return NextResponse.json(
      { error: `Stok mentah tidak cukup — tersedia ${stokMentah.toLocaleString("id-ID", { maximumFractionDigits: 2 })} kg.` },
      { status: 409 }
    );
  }

  // Pekerja unik & harus terdaftar
  const ids = [...new Set(d.pekerjaIds)];
  const pekerja = await prisma.pekerja.findMany({ where: { id: { in: ids } } });
  if (pekerja.length !== ids.length) {
    return NextResponse.json({ error: "Ada pekerja yang tidak ditemukan." }, { status: 400 });
  }

  const kw = d.jumlahKg / KW;
  const totalUpah = kw * UPAH_PER_KWINTAL;
  const per = Math.round((totalUpah / pekerja.length) * 100) / 100;
  const makan = pekerja.length * MAKAN_PER_ORANG;
  const air = pekerja.length * AIR_PER_ORANG;

  const data = await prisma.penggorengan.create({
    data: {
      tanggal: awalHari(d.tanggal),
      jumlahKg: d.jumlahKg,
      hasilKg: d.hasilKg,
      catatan: d.catatan || null,
      totalUpah: totalUpah.toFixed(2),
      makanTotal: makan.toFixed(2),
      airTotal: air.toFixed(2),
      totalBiaya: (totalUpah + makan + air).toFixed(2),
      pekerja: {
        create: pekerja.map((p) => ({
          pekerjaId: p.id,
          nama: p.nama,
          upah: per.toFixed(2),
          makan: MAKAN_PER_ORANG.toFixed(2),
          air: AIR_PER_ORANG.toFixed(2),
        })),
      },
    },
  });
  return NextResponse.json({ ok: true, id: data.id });
}
