import { z } from "zod";

const tanggalSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Tanggal tidak valid");

const angkaPositif = z.coerce.number().gt(0, "Harus lebih dari 0");

export const pembelianSchema = z.object({
  tanggal: tanggalSchema,
  supplierId: z.string().min(1, "Pilih supplier"),
  jumlahKg: angkaPositif,
  hargaTotal: angkaPositif,
  catatan: z.string().trim().max(500).optional().nullable(),
});

export const gorengSchema = z.object({
  tanggal: tanggalSchema,
  jumlahKg: angkaPositif,
  hasilKg: z.coerce.number().min(0).optional().default(0),
  pekerjaIds: z.array(z.string().min(1)).min(1, "Pilih minimal 1 pekerja"),
  catatan: z.string().trim().max(500).optional().nullable(),
});

export const bungkusSchema = z.object({
  tanggal: tanggalSchema,
  pembungkusId: z.string().min(1, "Pilih pembungkus"),
  jumlahBungkus: z.coerce.number().int("Harus bilangan bulat").gt(0),
  kgDipakai: z.coerce.number().min(0).optional().default(0),
  catatan: z.string().trim().max(500).optional().nullable(),
});

export const ambilSchema = z.object({
  tanggal: tanggalSchema,
  pedagangId: z.string().min(1, "Pilih pedagang"),
  jumlah2000: z.coerce.number().int().min(0).default(0),
  jumlah5000: z.coerce.number().int().min(0).default(0),
  catatan: z.string().trim().max(500).optional().nullable(),
});

export const setorSchema = z.object({
  tanggal: tanggalSchema,
  pedagangId: z.string().min(1, "Pilih pedagang"),
  nominal: angkaPositif,
  catatan: z.string().trim().max(500).optional().nullable(),
});

export const masterSchemas = {
  supplier: z.object({
    nama: z.string().trim().min(1, "Nama wajib diisi").max(80),
    kontak: z.string().trim().max(80).optional().nullable(),
  }),
  pekerja: z.object({
    nama: z.string().trim().min(1, "Nama wajib diisi").max(80),
  }),
  pembungkus: z.object({
    nama: z.string().trim().min(1, "Nama wajib diisi").max(80),
  }),
  pedagang: z.object({
    nama: z.string().trim().min(1, "Nama wajib diisi").max(80),
    kontak: z.string().trim().max(80).optional().nullable(),
  }),
} as const;

export type JenisMaster = keyof typeof masterSchemas;
export const JENIS_MASTER = Object.keys(masterSchemas) as JenisMaster[];

/* Helper: kumpulkan error zod → { field: pesan } */
export function zodErrors(e: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of e.issues) {
    const key = issue.path.join(".") || "_";
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}
