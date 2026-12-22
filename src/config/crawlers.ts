export type CrawlerPolicy = "allow" | "block";

export const crawlerPolicy: { aiSearch: CrawlerPolicy; aiTraining: CrawlerPolicy } = {
  aiSearch: "allow",
  aiTraining: "allow",
};

export const aiSearchCrawlers = [
  "OAI-SearchBot",
  "ChatGPT-User",
  "PerplexityBot",
  "Perplexity-User",
  "Claude-SearchBot",
  "Claude-User",
];

export const aiTrainingCrawlers = [
  "GPTBot",
  "ClaudeBot",
  "Google-Extended",
  "Applebot-Extended",
  "CCBot",
  "Bytespider",
  "meta-externalagent",
];
