export type Screenshot = {
  src: string;
  width: number;
  height: number;
  alt: string;
  caption: string;
};

export const storeAppScreenshots: Screenshot[] = [];
