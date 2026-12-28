import dataSitus from "@content/situs.json";

/** Tautan yang membuka obrolan WhatsApp dengan pesan yang sudah terisi. */
export const pesanWa = (nomor: string, pesan: string) => `https://wa.me/${nomor.replace(/\D/g, "")}?text=${encodeURIComponent(pesan)}`;

/** Tautan yang membuka WhatsApp dengan pesan pembuka yang tinggal dilengkapi pengirimnya. */
export function tautanWa(nomor: string, nama: string, bidang: string) {
  const pesan = [
    `Halo Kak ${nama}, saya ingin bertanya tentang Bidang ${bidang}, ${dataSitus.namaPendek} ${dataSitus.organisasi}.`,
    "",
    "Nama: ",
    "Asal PPI: ",
    "Pertanyaan: ",
  ].join("\n");
  return pesanWa(nomor, pesan);
}
