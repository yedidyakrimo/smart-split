
export interface Chapter {
  id: string;
  title: string;
  startPage: number;
  endPage: number;
  summary?: string;
}

export interface PDFMetadata {
  name: string;
  size: number;
  totalPages: number;
  contentSnippet: string;
}

export enum AppState {
  IDLE = 'IDLE',
  ANALYZING = 'ANALYZING',
  REVIEW = 'REVIEW',
  PROCESSING = 'PROCESSING',
  COMPLETED = 'COMPLETED'
}
