
export enum Tab {
  Stylist = 'STYLIST',
  Editor = 'EDITOR',
  Video = 'VIDEO',
}

export interface Outfit {
  category: string;
  image: string;
}

export type AspectRatio = '16:9' | '9:16';
