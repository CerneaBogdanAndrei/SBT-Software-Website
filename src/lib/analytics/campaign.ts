export type Campaign = Partial<
  Record<"utmSource" | "utmMedium" | "utmCampaign" | "utmTerm" | "utmContent", string>
>;

const parameters: Record<keyof Campaign, string> = {
  utmSource: "utm_source",
  utmMedium: "utm_medium",
  utmCampaign: "utm_campaign",
  utmTerm: "utm_term",
  utmContent: "utm_content",
};

export function readCampaign(search: string): Campaign {
  const query = new URLSearchParams(search);
  const campaign: Campaign = {};
  for (const [field, parameter] of Object.entries(parameters)) {
    const value = query.get(parameter)?.trim().slice(0, 120);
    if (value) campaign[field as keyof Campaign] = value;
  }
  return campaign;
}

let landingCampaign: Campaign = {};

export function rememberCampaign(): Campaign {
  const current = readCampaign(window.location.search);
  if (Object.keys(current).length > 0) landingCampaign = current;
  return landingCampaign;
}
