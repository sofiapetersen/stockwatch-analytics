import { createClient } from '@supabase/supabase-js';
import { createServer, IncomingMessage, ServerResponse } from 'http';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface AnaliseData {
  SKU: string;
  demanda_prevista?: number;
  cobertura_dias_desejada?: number;
  quantidade_sugerida?: number;
  classificacao_abc?: string;
  status_estoque?: string;
  justificativa?: string;
}

interface IndicadoresData {
  SKU: string;
  vendas_30_dias?: number;
  vendas_90_dias?: number;
  vendas_365_dias?: number;
  estoque_total?: number;
  demanda_diaria?: number;
  cobertura_dias?: number;
  faturamento_total?: number;
  faturamento_total_empresa?: number;
  perc_faturamento?: number;
  perc_acumulado?: number;
  classificacao_abc?: string;
  lead_time_dias?: number;
  media_diaria_90d?: number;
  status?: string;
  dias_ultima_venda?: number;
}

interface WebhookPayload {
  analise?: AnaliseData[];
  indicadores?: IndicadoresData[];
}

const supabaseClient = createClient(
  process.env.SUPABASE_URL ?? '',
  process.env.SUPABASE_SERVICE_ROLE_KEY ?? ''
);

const server = createServer(async (req: IncomingMessage, res: ServerResponse) => {
  if (req.method === 'OPTIONS') {
    res.writeHead(200, corsHeaders);
    res.end();
    return;
  }

  if (req.method !== 'POST') {
    res.writeHead(405, { ...corsHeaders, 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Method not allowed' }));
    return;
  }

  let body = '';
  req.on('data', (chunk) => {
    body += chunk;
  });

  req.on('end', async () => {
    try {
      const payload: WebhookPayload = JSON.parse(body);
      console.log('Webhook payload:', payload);

      if (payload.analise && Array.isArray(payload.analise)) {
        console.log('Processing analise data:', payload.analise.length, 'records');
        for (const item of payload.analise) {
          const { error } = await supabaseClient
            .from('analise')
            .upsert(item, { onConflict: 'SKU' });

          if (error) console.error('Error inserting analise data:', error);
        }
      }

      if (payload.indicadores && Array.isArray(payload.indicadores)) {
        console.log('Processing indicadores data:', payload.indicadores.length, 'records');
        for (const item of payload.indicadores) {
          const { error } = await supabaseClient
            .from('indicadores')
            .upsert(item, { onConflict: 'SKU' });

          if (error) console.error('Error inserting indicadores data:', error);
        }
      }

      const response = {
        success: true,
        message: 'Data processed successfully',
        timestamp: new Date().toISOString(),
        processed: {
          analise: payload.analise?.length || 0,
          indicadores: payload.indicadores?.length || 0,
        },
      };

      console.log('Webhook processed successfully:', response);
      res.writeHead(200, { ...corsHeaders, 'Content-Type': 'application/json' });
      res.end(JSON.stringify(response));

    } catch (error: any) {
      console.error('Webhook error:', error);
      res.writeHead(500, { ...corsHeaders, 'Content-Type': 'application/json' });
      res.end(JSON.stringify({
        success: false,
        error: error.message,
        timestamp: new Date().toISOString(),
      }));
    }
  });
});

server.listen(3000, () => {
  console.log('Server running at http://localhost:3000');
});
