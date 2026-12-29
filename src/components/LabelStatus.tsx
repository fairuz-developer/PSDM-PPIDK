import { NAMA_STATUS } from "@/lib/tampilan";
import type { Status } from "@/lib/tipe";

const GAYA: Record<Status, string> = {
  rencana: "bg-lembut text-redup",
  berjalan: "bg-utama text-kertas",
  selesai: "bg-kertas text-samar",
};

export function LabelStatus({ status }: { status: Status }) {
  return (
    <span className={`flex-none rounded-tombol border border-garis px-3 py-0.5 text-[0.9375rem] font-semibold ${GAYA[status]}`}>
      {NAMA_STATUS[status]}
    </span>
  );
}
