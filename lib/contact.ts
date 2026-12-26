import { siteConfig } from "./config";

export type Channel = "whatsapp" | "call";

export const isChannel = (value: unknown): value is Channel =>
  value === "whatsapp" || value === "call";

/** The message that is ready in WhatsApp. The student still taps send. */
export const whatsappMessage = (messName: string) =>
  `Hello, I found ${messName} on ${siteConfig.name}. I study at ${siteConfig.college.shortName}. Can I try one meal before joining?`;

/** Opens WhatsApp or the phone app with this number. */
export function contactLink(channel: Channel, number: string, messName: string) {
  return channel === "call"
    ? `tel:${number}`
    : `https://wa.me/${number}?text=${encodeURIComponent(whatsappMessage(messName))}`;
}
