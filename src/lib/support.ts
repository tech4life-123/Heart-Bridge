/**
 * Public support contact. The WhatsApp number is in international format without "+" or spaces
 * (Liberia 0778760759 becomes 231778760759). Override with NEXT_PUBLIC_SUPPORT_WHATSAPP.
 */
const DEFAULT_WHATSAPP = "231778760759";

export function supportWhatsapp(): string {
  const v = (process.env.NEXT_PUBLIC_SUPPORT_WHATSAPP ?? "").replace(/\D/g, "");
  return /^\d{8,15}$/.test(v) ? v : DEFAULT_WHATSAPP;
}

/** Opens a WhatsApp chat with a ready-made opening line. Contains no personal data. */
export function whatsappUrl(
  text = "Hello HeartBridge, I need help with my account.",
): string {
  return `https://wa.me/${supportWhatsapp()}?text=${encodeURIComponent(text)}`;
}
