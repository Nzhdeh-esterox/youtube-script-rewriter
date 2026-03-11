export interface GenerateRequest {
  youtubeUrl: string;
  transcript: string;
  topic: string;
  style: string;
  audience: string;
  guidance: string;
  length: 'short' | 'medium' | 'long';
}

export interface GenerateResponse {
  sourceSummary: string;
  sourceStructure: string[];
  generatedTitle: string;
  generatedHook: string;
  generatedOutline: string[];
  generatedScript: string;
}

