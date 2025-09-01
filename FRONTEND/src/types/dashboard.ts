export interface AnaliseData {
  SKU: string;
  demanda_prevista: number | null;
  cobertura_dias_desejada: number | null;
  quantidade_sugerida: number | null;
  classificacao_abc: string | null;
  status_estoque: string | null;
  justificativa: string | null;
}

export interface IndicadoresData {
  SKU: string;
  vendas_30_dias: number | null;
  vendas_90_dias: number | null;
  vendas_365_dias: number | null;
  estoque_total: number | null;
  demanda_diaria: number | null;
  cobertura_dias: number | null;
  faturamento_total: number | null;
  faturamento_total_empresa: number | null;
  perc_faturamento: number | null;
  perc_acumulado: number | null;
  classificacao_abc: string | null;
  lead_time_dias: number | null;
  media_diaria_90d: number | null;
  status: string | null;
}

export interface DashboardMetrics {
  totalSKUs: number;
  skusRisco: number;
  totalFaturamento: number;
  estoqueTotal: number;
  analiseCount: number;
  indicadoresCount: number;
}

export interface WebhookPayload {
  analise?: AnaliseData[];
  indicadores?: IndicadoresData[];
}