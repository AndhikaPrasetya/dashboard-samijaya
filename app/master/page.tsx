import { getMasterSemua } from "@/lib/data";
import MasterManager from "@/components/MasterManager";

export const dynamic = "force-dynamic";

export default async function MasterPage() {
  const m = await getMasterSemua();

  return (
    <>
      <div className="page-head">
        <div>
          <h1 className="page">Master Data</h1>
          <p className="page-sub">Daftar yang muncul di form-form pencatatan. Data yang sudah dipakai dalam transaksi tidak bisa dihapus.</p>
        </div>
      </div>
      <MasterManager
        groups={[
          { jenis: "supplier", label: "Supplier", desc: "Pemasok kerupuk mentah", adaKontak: true, items: m.supplier },
          { jenis: "pedagang", label: "Pedagang", desc: "Pengambil kerupuk bungkus", adaKontak: true, items: m.pedagang },
          { jenis: "pekerja", label: "Pekerja goreng", desc: "Hadiah saat penggorengan — upah dibagi rata", adaKontak: false, items: m.pekerja },
          { jenis: "pembungkus", label: "Pembungkus", desc: "Pelaksana pembungkusan", adaKontak: false, items: m.pembungkus },
        ]}
      />
    </>
  );
}
