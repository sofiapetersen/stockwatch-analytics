# StockWatch Analytics

Um dashboard completo para controle de estoque e análise de vendas, desenvolvido com React, TypeScript, n8n e Supabase.

## Funcionalidades

### Dashboard Principal
- **Métricas em tempo real** - Indicadores-chave de performance do estoque
- **Gráficos interativos** - Análise de vendas por categoria com diferentes períodos
- **Atualização automática** - Dados atualizados a cada 30-60 segundos

### Indicadores de Performance  
- **Vendas por período** - 30, 90 e 365 dias
- **Cobertura de estoque** - Quantos dias o estoque atual durará
- **Faturamento total** - Valor total movimentado por produto
- **Classificação ABC** - Análise de Pareto dos produtos


### Análise de Estoque
- **Sugestões de compra inteligentes** - Baseadas em demanda prevista e cobertura desejada
- **Classificação ABC** - Categorização automática dos produtos por importância
- **Status de estoque** - Identificação de produtos em risco de ruptura
- **Justificativas detalhadas** - Explicações para cada recomendação de compra

### Análise de Overstock
- **Produtos parados** - Identificação de itens há mais de 90 dias sem venda
- **Valor imobilizado** - Capital total parado em estoque
- **Categorização por risco** - Produtos em alerta (90-180 dias) e críticos (+180 dias)
- **Análise por categoria** - Valor imobilizado agrupado por categoria de produto

### Insights Inteligentes
- **Pontos de atenção** - Análises automatizadas dos principais problemas
- **Recomendações** - Sugestões baseadas nos dados do estoque
- **Atualização sob demanda** - Insights gerados via webhook

## Tecnologias Utilizadas

- **n8n**
- **React 18** 
- **TypeScript** 
- **Supabase** 
- **Recharts** 
- **Tailwind CSS** 

## Instalação

### Pré-requisitos
- Node.js 18+ 
- npm ou yarn
- Conta no Supabase

### Configuração

1. Clone o repositório:
```bash
git clone <stockwatch-analytics>
cd stockwatch-analytics
```

2. Instale as dependências:
```bash
npm install
```

3. Configure as variáveis de ambiente:
```bash
# .env.local
VITE_SUPABASE_URL=sua_url_supabase
VITE_SUPABASE_ANON_KEY=sua_chave_anonima_supabase
VITE_WEBHOOK_ANALISE=url_webhook_analise
VITE_WEBHOOK_INDICADORES=url_webhook_indicadores  
VITE_WEBHOOK_INSIGHTS=url_webhook_insights
```

4. Execute o projeto:
```bash
npm run dev
```

## Estrutura do Banco de Dados

### Tabela `produtos`
- `SKU` (texto, chave primária)
- `nome` (texto)
- `categoria` (texto)
- `preco_custo` (decimal)

### Tabela `indicadores`
- `SKU` (texto, chave primária)
- `vendas_30_dias`, `vendas_90_dias`, `vendas_365_dias` (decimal)
- `estoque_total` (decimal)
- `faturamento_total` (decimal)
- `cobertura_dias` (decimal)
- `classificacao_abc` (texto)
- `dias_ultima_venda` (inteiro)

### Tabela `analise`
- `SKU` (texto, chave primária)
- `demanda_prevista` (decimal)
- `quantidade_sugerida` (decimal)
- `cobertura_dias_desejada` (decimal)
- `status_estoque` (texto)
- `justificativa` (texto)

## Componentes Principais

### `AnaliseTable`
Tabela principal com análises de compra e sugestões de reposição. Permite visualizar detalhes de cada SKU em modal.

### `IndicadoresTable`
Tabela de performance com métricas de venda, estoque e faturamento por produto.

### `CategoryChart`
Gráfico de barras interativo mostrando vendas por categoria com filtros de período.

### `OverstockTable`
Análise completa de produtos parados, com valor imobilizado e categorização por risco.

### `WebhookInsights`
Painel de insights inteligentes carregados via API externa.

## Webhooks

O sistema utiliza três webhooks do n8n:

- **WEBHOOK_ANALISE** - Atualiza dados de análise de compras
- **WEBHOOK_INDICADORES** - Atualiza indicadores de performance  
- **WEBHOOK_INSIGHTS** - Gera insights inteligentes

Os webhooks são chamados através de botões "Atualizar" nos componentes relevantes.