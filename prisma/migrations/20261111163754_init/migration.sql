-- CreateTable
CREATE TABLE "Supplier" (
    "id" TEXT NOT NULL,
    "nama" TEXT NOT NULL,
    "kontak" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Supplier_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Pekerja" (
    "id" TEXT NOT NULL,
    "nama" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Pekerja_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Pembungkus" (
    "id" TEXT NOT NULL,
    "nama" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Pembungkus_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Pedagang" (
    "id" TEXT NOT NULL,
    "nama" TEXT NOT NULL,
    "kontak" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Pedagang_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Pembelian" (
    "id" TEXT NOT NULL,
    "tanggal" TIMESTAMP(3) NOT NULL,
    "supplierId" TEXT NOT NULL,
    "jumlahKg" DOUBLE PRECISION NOT NULL,
    "hargaTotal" DECIMAL(14,2) NOT NULL,
    "catatan" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Pembelian_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Penggorengan" (
    "id" TEXT NOT NULL,
    "tanggal" TIMESTAMP(3) NOT NULL,
    "jumlahKg" DOUBLE PRECISION NOT NULL,
    "hasilKg" DOUBLE PRECISION NOT NULL,
    "catatan" TEXT,
    "totalUpah" DECIMAL(14,2) NOT NULL,
    "makanTotal" DECIMAL(14,2) NOT NULL,
    "airTotal" DECIMAL(14,2) NOT NULL,
    "totalBiaya" DECIMAL(14,2) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Penggorengan_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "GorengPekerja" (
    "id" TEXT NOT NULL,
    "penggorenganId" TEXT NOT NULL,
    "pekerjaId" TEXT NOT NULL,
    "nama" TEXT NOT NULL,
    "upah" DECIMAL(12,2) NOT NULL,
    "makan" DECIMAL(12,2) NOT NULL,
    "air" DECIMAL(12,2) NOT NULL,

    CONSTRAINT "GorengPekerja_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Pembungkusan" (
    "id" TEXT NOT NULL,
    "tanggal" TIMESTAMP(3) NOT NULL,
    "pembungkusId" TEXT NOT NULL,
    "jumlahBungkus" INTEGER NOT NULL,
    "kgDipakai" DOUBLE PRECISION NOT NULL,
    "catatan" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Pembungkusan_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Pengambilan" (
    "id" TEXT NOT NULL,
    "tanggal" TIMESTAMP(3) NOT NULL,
    "pedagangId" TEXT NOT NULL,
    "jumlah2000" INTEGER NOT NULL,
    "jumlah5000" INTEGER NOT NULL,
    "total" DECIMAL(14,2) NOT NULL,
    "catatan" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Pengambilan_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Setoran" (
    "id" TEXT NOT NULL,
    "tanggal" TIMESTAMP(3) NOT NULL,
    "pedagangId" TEXT NOT NULL,
    "nominal" DECIMAL(14,2) NOT NULL,
    "catatan" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Setoran_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Supplier_nama_key" ON "Supplier"("nama");

-- CreateIndex
CREATE UNIQUE INDEX "Pekerja_nama_key" ON "Pekerja"("nama");

-- CreateIndex
CREATE UNIQUE INDEX "Pembungkus_nama_key" ON "Pembungkus"("nama");

-- CreateIndex
CREATE UNIQUE INDEX "Pedagang_nama_key" ON "Pedagang"("nama");

-- CreateIndex
CREATE INDEX "Pembelian_tanggal_idx" ON "Pembelian"("tanggal");

-- CreateIndex
CREATE INDEX "Penggorengan_tanggal_idx" ON "Penggorengan"("tanggal");

-- CreateIndex
CREATE UNIQUE INDEX "GorengPekerja_penggorenganId_pekerjaId_key" ON "GorengPekerja"("penggorenganId", "pekerjaId");

-- CreateIndex
CREATE INDEX "Pembungkusan_tanggal_idx" ON "Pembungkusan"("tanggal");

-- CreateIndex
CREATE INDEX "Pengambilan_tanggal_idx" ON "Pengambilan"("tanggal");

-- CreateIndex
CREATE INDEX "Pengambilan_pedagangId_idx" ON "Pengambilan"("pedagangId");

-- CreateIndex
CREATE INDEX "Setoran_tanggal_idx" ON "Setoran"("tanggal");

-- CreateIndex
CREATE INDEX "Setoran_pedagangId_idx" ON "Setoran"("pedagangId");

-- AddForeignKey
ALTER TABLE "Pembelian" ADD CONSTRAINT "Pembelian_supplierId_fkey" FOREIGN KEY ("supplierId") REFERENCES "Supplier"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GorengPekerja" ADD CONSTRAINT "GorengPekerja_penggorenganId_fkey" FOREIGN KEY ("penggorenganId") REFERENCES "Penggorengan"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GorengPekerja" ADD CONSTRAINT "GorengPekerja_pekerjaId_fkey" FOREIGN KEY ("pekerjaId") REFERENCES "Pekerja"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Pembungkusan" ADD CONSTRAINT "Pembungkusan_pembungkusId_fkey" FOREIGN KEY ("pembungkusId") REFERENCES "Pembungkus"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Pengambilan" ADD CONSTRAINT "Pengambilan_pedagangId_fkey" FOREIGN KEY ("pedagangId") REFERENCES "Pedagang"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Setoran" ADD CONSTRAINT "Setoran_pedagangId_fkey" FOREIGN KEY ("pedagangId") REFERENCES "Pedagang"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
