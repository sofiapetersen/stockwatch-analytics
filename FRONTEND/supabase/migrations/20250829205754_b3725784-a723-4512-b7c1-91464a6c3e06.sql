-- Create webhook endpoint for receiving n8n data
CREATE OR REPLACE FUNCTION public.handle_webhook_data(
  webhook_data json
) RETURNS json AS $$
DECLARE
  result json;
BEGIN
  -- If the webhook contains analise data
  IF webhook_data ? 'analise' THEN
    -- Update or insert analise data
    INSERT INTO public.analise (
      "SKU",
      demanda_prevista,
      cobertura_dias_desejada,
      quantidade_sugerida,
      classificacao_abc,
      status_estoque,
      justificativa
    )
    SELECT 
      (item->>'SKU')::text,
      (item->>'demanda_prevista')::double precision,
      (item->>'cobertura_dias_desejada')::double precision,
      (item->>'quantidade_sugerida')::double precision,
      (item->>'classificacao_abc')::text,
      (item->>'status_estoque')::text,
      (item->>'justificativa')::text
    FROM json_array_elements(webhook_data->'analise') AS item
    ON CONFLICT ("SKU") 
    DO UPDATE SET
      demanda_prevista = EXCLUDED.demanda_prevista,
      cobertura_dias_desejada = EXCLUDED.cobertura_dias_desejada,
      quantidade_sugerida = EXCLUDED.quantidade_sugerida,
      classificacao_abc = EXCLUDED.classificacao_abc,
      status_estoque = EXCLUDED.status_estoque,
      justificativa = EXCLUDED.justificativa;
  END IF;

  -- If the webhook contains indicadores data
  IF webhook_data ? 'indicadores' THEN
    -- Update or insert indicadores data
    INSERT INTO public.indicadores (
      "SKU",
      vendas_30_dias,
      vendas_90_dias,
      vendas_365_dias,
      estoque_total,
      demanda_diaria,
      cobertura_dias,
      faturamento_total,
      faturamento_total_empresa,
      perc_faturamento,
      perc_acumulado,
      classificacao_abc,
      lead_time_dias,
      media_diaria_90d,
      status,
      dias_ultima_venda
    )
    SELECT 
      (item->>'SKU')::text,
      (item->>'vendas_30_dias')::double precision,
      (item->>'vendas_90_dias')::double precision,
      (item->>'vendas_365_dias')::double precision,
      (item->>'estoque_total')::double precision,
      (item->>'demanda_diaria')::double precision,
      (item->>'cobertura_dias')::double precision,
      (item->>'faturamento_total')::double precision,
      (item->>'faturamento_total_empresa')::double precision,
      (item->>'perc_faturamento')::double precision,
      (item->>'perc_acumulado')::double precision,
      (item->>'classificacao_abc')::text,
      (item->>'lead_time_dias')::double precision,
      (item->>'media_diaria_90d')::double precision,
      (item->>'status')::text,
      (item->>'dias_ultima_venda')::double precision
    FROM json_array_elements(webhook_data->'indicadores') AS item
    ON CONFLICT ("SKU") 
    DO UPDATE SET
      vendas_30_dias = EXCLUDED.vendas_30_dias,
      vendas_90_dias = EXCLUDED.vendas_90_dias,
      vendas_365_dias = EXCLUDED.vendas_365_dias,
      estoque_total = EXCLUDED.estoque_total,
      demanda_diaria = EXCLUDED.demanda_diaria,
      cobertura_dias = EXCLUDED.cobertura_dias,
      faturamento_total = EXCLUDED.faturamento_total,
      faturamento_total_empresa = EXCLUDED.faturamento_total_empresa,
      perc_faturamento = EXCLUDED.perc_faturamento,
      perc_acumulado = EXCLUDED.perc_acumulado,
      classificacao_abc = EXCLUDED.classificacao_abc,
      lead_time_dias = EXCLUDED.lead_time_dias,
      media_diaria_90d = EXCLUDED.media_diaria_90d,
      status = EXCLUDED.status,
      dias_ultima_venda = EXCLUDED.dias_ultima_venda;
  END IF;

  -- Return success response
  result = json_build_object(
    'success', true,
    'message', 'Data processed successfully',
    'timestamp', now()
  );
  
  RETURN result;
EXCEPTION
  WHEN OTHERS THEN
    -- Return error response
    result = json_build_object(
      'success', false,
      'error', SQLERRM,
      'timestamp', now()
    );
    RETURN result;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;