/**
 * Server WhatsApp & SMS Notification Dispatcher
 */

export function formatIndonesianPhone(phone) {
  if (!phone) return '';
  let cleaned = String(phone).replace(/[\s\-\+\(\)]/g, '');
  if (cleaned.startsWith('0')) {
    cleaned = '62' + cleaned.slice(1);
  } else if (cleaned.startsWith('8')) {
    cleaned = '62' + cleaned;
  } else if (!cleaned.startsWith('62') && cleaned.length >= 8) {
    cleaned = '62' + cleaned;
  }
  return cleaned;
}

export function generateReminderMessage(borrowing, customNote = '') {
  if (!borrowing) return '';

  const isOverdue = borrowing.status === 'TERLAMBAT' || (borrowing.terlambat_hari && borrowing.terlambat_hari > 0);
  const studentName = borrowing.student_nama || 'Siswa';
  const studentClass = borrowing.student_kelas ? ` (${borrowing.student_kelas})` : '';
  const bookTitle = borrowing.book_nama || 'Buku Perpustakaan';
  const bookAuthor = borrowing.book_penulis ? ` oleh ${borrowing.book_penulis}` : '';
  const dueDate = borrowing.tanggal_jatuh_tempo || '-';
  const loanCode = borrowing.kode_unik || '-';
  const dendaFormatted = Number(borrowing.denda || 0).toLocaleString('id-ID');

  if (isOverdue) {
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

export function createWhatsAppDirectUrl(phone, message) {
  const cleanPhone = formatIndonesianPhone(phone);
  return `https://api.whatsapp.com/send?phone=${cleanPhone}&text=${encodeURIComponent(message)}`;
}

/**
 * Dispatch WhatsApp message through configured external gateway API (e.g. Fonnte / Webhook)
 * or return wa.me direct link payload for browser execution.
 */
export async function sendWhatsAppNotification(borrowing, customNote = '') {
  const phone = formatIndonesianPhone(borrowing.student_telp);
  const message = generateReminderMessage(borrowing, customNote);
  const whatsappUrl = createWhatsAppDirectUrl(phone, message);

  // If Fonnte / External Gateway token is configured in .env
  const fonnteToken = process.env.FONNTE_TOKEN;
  const webhookUrl = process.env.WHATSAPP_WEBHOOK_URL;

  let gatewayStatus = 'direct_link_ready';

  if (fonnteToken && phone) {
    try {
      const response = await fetch('https://api.fonnte.com/send', {
        method: 'POST',
        headers: {
          'Authorization': fonnteToken,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          target: phone,
          message: message
        })
      });
      const data = await response.json();
      gatewayStatus = data.status ? 'gateway_sent' : 'gateway_failed';
    } catch (e) {
      console.warn('Fonnte dispatch error (fallback to direct link):', e.message);
      gatewayStatus = 'gateway_error_fallback';
    }
  } else if (webhookUrl && phone) {
    try {
      await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, message, borrowing })
      });
      gatewayStatus = 'webhook_dispatched';
    } catch (e) {
      console.warn('Webhook dispatch error:', e.message);
    }
  }

  return {
    success: true,
    phone,
    message,
    whatsappUrl,
    gatewayStatus
  };
}
