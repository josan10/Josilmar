export interface ImageData {
  file: File;
  id: string;
  previewUrl: string;
  quality: {
    width: number;
    height: number;
    overallScore: number;
    qualityLevel: 'good' | 'warning' | 'poor';
  };
}

export interface FormData {
  projeto: string;
  nomePPM: string;
  local: string;
  tipoAtividade: string;
  documentacao: string;
  numeroART: string;
  liderTecnico: string;
  engenheiroTecnico: string;
  parceiros: string[];
  colaboradores: string[];
  fiscalCampo: string[];
  tecnicoSeguranca: string[];
  data: string;
  atividadeExercida: string;
  porcentagemAndamento: string;
  maoObra: string;
  encarregado: string;
  carroApoio: string;
  observacoes: string;
}

export type FormField = keyof FormData;