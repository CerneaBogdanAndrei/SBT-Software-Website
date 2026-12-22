export function telHref(e164: string): string {
  return `tel:${e164}`;
}

export function whatsappHref(e164: string, message = ""): string {
  const address = `https://wa.me/${e164.replace(/\D/g, "")}`;
  return message ? `${address}?text=${encodeURIComponent(message)}` : address;
}

export function formatPhone(e164: string): string {
  const match = /^\+40(\d{3})(\d{3})(\d{3})$/.exec(e164);
  return match ? `0${match[1]} ${match[2]} ${match[3]}` : e164;
}
