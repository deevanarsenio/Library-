/**
 * WhatsApp Helper Utilities for LibraSync Library System
 */

export function formatIndonesianPhone(phone) {
  if (!phone) return '';
  // Remove spaces, hyphens, plus signs, brackets
  let cleaned = String(phone).replace(/[\s\-\+\(\)]/g, '');

  // Convert 08xx to 628xx
  if (cleaned.startsWith('0')) {
    cleaned = '62' + cleaned.slice(1);
  } else if (cleaned.startsWith('8')) {
    cleaned = '62' + cleaned;
  } else if (!cleaned.startsWith('62') && cleaned.length >= 8) {
    cleaned = '62' + cleaned;
  }

  return cleaned;
}

export function generateWhatsAppMessage(borrowing, templateType = 'standard', customNote = '') {
  if (!borrowing) return '';

  const isOverdue = borrowing.status === 'TERLAMBAT' || (borrowing.terlambat_hari && borrowing.terlambat_hari > 0);
  const studentName = borrowing.student_nama || 'Siswa';
  const studentClass = borrowing.student_kelas ? ` (${borrowing.student_kelas})` : '';
  const bookTitle = borrowing.book_nama || 'Buku Perpustakaan';
  const bookAuthor = borrowing.book_penulis ? ` oleh ${borrowing.book_penulis}` : '';
  const dueDate = borrowing.tanggal_jatuh_tempo || '-';
  const loanCode = borrowing.kode_unik || '-';
  const dendaFormatted = Number(borrowing.denda || 0).toLocaleString('id-ID');

  if (templateType === 'urgent_overdue' || (templateType === 'standard' && isOverdue)) {
    return (
`*⚠️ PEMBERITAHUAN KETERLAMBATAN BUKU PERPUSTAKAAN*
────────────────────────
Yth. *${studentName}*${studentClass}
Kode Pinjam: \`${loanCode}\`

Buku yang Anda pinjam telah melewati batas waktu pengembalian:
📖 *Judul*: ${bookTitle}${bookAuthor}
📅 *Jatuh Tempo*: ${dueDate}
⏳ *Keterlambatan*: *${borrowing.terlambat_hari || 1} Hari*
💰 *Akumulasi Denda*: *Rp ${dendaFormatted}*

Mohon segera mengembalikan buku ke ruang perpustakaan sekolah pada jam operasional untuk menyelesaikan administrasi dan menghindari penambahan denda.
${customNote ? `\n📌 *Catatan Petugas*: ${customNote}\n` : ''}
Terima kasih atas kerjasamanya.
────────────────────────
_Layanan Otomasi Perpustakaan & Toko Pintar Guangming Library_`
    );
  }

  if (templateType === 'due_today') {
    return (
`*🔔 PENGINGAT HARI TERAKHIR PENGEMBALIAN BUKU*
────────────────────────
Halo *${studentName}*${studentClass}!
Kode Pinjam: \`${loanCode}\`

Masa peminjaman buku berikut berakhir *HARI INI*:
📖 *Judul*: ${bookTitle}${bookAuthor}
📅 *Batas Pengembalian*: *Hari Ini (${dueDate})*

Silakan kembalikan buku ke perpustakaan atau ajukan perpanjangan masa pinjam ke petugas perpustakaan sebelum pukul 15.00 WIB.
${customNote ? `\n📌 *Catatan*: ${customNote}\n` : ''}
Terima kasih & Selamat belajar!
────────────────────────
_Perpustakaan Digital Guangming Library_`
    );
  }

  // Standard Reminder (Due soon)
  return (
`*📚 PENGINGAT JATUH TEMPO BUKU PERPUSTAKAAN*
────────────────────────
Halo *${studentName}*${studentClass}!
Kode Pinjam: \`${loanCode}\`

Ini adalah pengingat bahwa masa pinjam buku Anda akan segera berakhir:
📖 *Judul*: ${bookTitle}${bookAuthor}
📅 *Jatuh Tempo*: *${dueDate}* (${borrowing.sisa_hari || 0} hari lagi)

Jangan lupa untuk mengembalikan buku tepat waktu atau melakukan perpanjangan masa pinjam (+7 hari) melalui petugas perpustakaan.
${customNote ? `\n📌 *Catatan*: ${customNote}\n` : ''}
Semoga bukunya bermanfaat! 📖✨
────────────────────────
_Perpustakaan Digital Guangming Library_`
  );
}

export function getWhatsAppUrl(phone, message) {
  const cleanPhone = formatIndonesianPhone(phone);
  const encodedMsg = encodeURIComponent(message);
  return `https://api.whatsapp.com/send?phone=${cleanPhone}&text=${encodedMsg}`;
}
