/**
 * Mock WhatsApp Notification Service
 * Siap diintegrasikan dengan vendor WhatsApp gateway Indonesia seperti Fonnte, Wablas, atau Twilio.
 */

export interface WhatsAppMessagePayload {
  to: string; // phone number (628...)
  clinicName: string;
  patientName: string;
  type: 'CONFIRM' | 'H_MINUS_1' | 'RE_TREATMENT';
  bookingDetails?: {
    serviceName: string;
    therapistName: string;
    datetime: string;
    totalPrice?: number;
  };
  customMessage?: string;
}

export async function sendWhatsAppMessage(payload: WhatsAppMessagePayload): Promise<{ success: boolean; messageId: string }> {
  let messageContent = '';

  if (payload.type === 'CONFIRM') {
    messageContent = `✨ *Halo Kak ${payload.patientName}!*\n` +
      `Terima kasih telah melakukan reservasi di *${payload.clinicName}*.\n\n` +
      `📅 *Detail Jadwal:*\n` +
      `• Layanan: ${payload.bookingDetails?.serviceName || '-'}\n` +
      `• Terapis: ${payload.bookingDetails?.therapistName || '-'}\n` +
      `• Waktu: ${payload.bookingDetails?.datetime || '-'}\n\n` +
      `Reservasi Anda saat ini berstatus *PENDING* dan sedang dikonfirmasi oleh tim kami.\n` +
      `Mohon hadir 10 menit sebelum jadwal treatment. Jika ada perubahan jadwal, hubungi kami via WhatsApp ini ya Kak. Sampai jumpa! 🌸`;
  } else if (payload.type === 'H_MINUS_1') {
    messageContent = `⏰ *Pengingat Treatment Besok - ${payload.clinicName}*\n\n` +
      `Halo Kak ${payload.patientName}, mengingatkan kembali jadwal treatment Anda besok:\n` +
      `• Layanan: ${payload.bookingDetails?.serviceName}\n` +
      `• Waktu: ${payload.bookingDetails?.datetime}\n` +
      `Sampai bertemu besok di klinik kami! ✨`;
  } else if (payload.type === 'RE_TREATMENT') {
    messageContent = `💖 *Saatnya Glowing Kembali! - ${payload.clinicName}*\n\n` +
      `Halo Kak ${payload.patientName}, sudah 30 hari sejak treatment terakhir Anda.\n` +
      `Kulit membutuhkan perawatan berkala agar hasil glowing dan sehat tetap maksimal.\n` +
      `Yuk jadwalkan kembali sesi perawatan Kakak sekarang! Kami tunggu kedatangannya ya Kak 🌸`;
  }

  // Log simulation to console
  console.log('====================================================');
  console.log(`📱 [WHATSAPP OUTGOING SIMULATION]`);
  console.log(`To: ${payload.to}`);
  console.log(`Type: ${payload.type}`);
  console.log(`Message:\n${messageContent}`);
  console.log('====================================================');

  // Here you can easily plug in Fonnte / Wablas API:
  /*
  const response = await fetch('https://api.fonnte.com/send', {
    method: 'POST',
    headers: {
      'Authorization': process.env.FONNTE_TOKEN || '',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      target: payload.to,
      message: messageContent,
    }),
  });
  */

  return {
    success: true,
    messageId: `MOCK_WA_${Date.now()}`,
  };
}
