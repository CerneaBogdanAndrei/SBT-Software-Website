export const leadStatuses = ["new", "contacted", "won", "lost", "spam"] as const;

export type LeadStatus = (typeof leadStatuses)[number];

export const leadStatusLabels: Record<LeadStatus, string> = {
  new: "Nouă",
  contacted: "Contactată",
  won: "Câștigată",
  lost: "Pierdută",
  spam: "Spam",
};

export function isLeadStatus(value: unknown): value is LeadStatus {
  return (leadStatuses as readonly unknown[]).includes(value);
}
