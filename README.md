# Case Estoque: Algoritmo de Recomendação e Modelo de IA

## Componentes Principais n8n

### 1. Coleta e Processamento de Dados

O sistema integra dados de múltiplas fontes através de chamadas API para Supabase:

- **Vendas por SKU** (`get_sales_by_sku`): Histórico de vendas em 30, 90 e 365 dias
- **Estoque e Demanda** (`get_stock_and_demand`): Níveis atuais, demanda diária e cobertura
- **Classificação ABC** (`get_abc_classification`): Segmentação por importância financeira
- **Status de Ruptura** (`get_stock_status`): Identificação de riscos de desabastecimento
- **Dias sem Vendas** (`get_days_without_sales`): Análise de produtos parados

### 2. Pipeline de Transformação

Os dados passam por múltiplas etapas de normalização:
- **Edit Fields (3-7)**: Padronização e tipagem de campos
- **Merge Operations**: Consolidação de dados por SKU usando chave única
- **Aggregate**: Compilação de dados para análise global

## Modelos de IA Implementados

### 1. Modelo de Previsão de Demanda (AI Agent2)

**Algoritmo**: GPT-4o-mini com prompting estruturado
**Função**: Análise preditiva individual por SKU

#### Metodologia:
```
Demanda Prevista = Demanda Diária × 30 dias
Quantidade Sugerida = (Demanda Prevista × (Lead Time + Cobertura Desejada)) - Estoque Atual
```

#### Parâmetros de Entrada:
- Histórico de vendas (30/90/365 dias)
- Estoque atual e lead time
- Classificação ABC do produto
- Status de risco atual

#### Lógica de Cobertura Adaptativa:
O sistema consulta dinamicamente parâmetros de cobertura baseados na classificação ABC:
- **Classe A**: Alta rotatividade, cobertura otimizada
- **Classe B**: Rotatividade média, cobertura equilibrada  
- **Classe C**: Baixa rotatividade, cobertura conservadora

### 2. Modelo de Análise de Riscos (AI Agent3)

**Algoritmo**: GPT-4o-mini com especialização em detecção de padrões
**Função**: Identificação de riscos sistêmicos

#### Metodologia:
- Analisa produtos com >90 dias sem vendas
- Identifica padrões de concentração de riscos
- Gera insights qualitativos sobre:
  - Categorias problemáticas
  - Fabricantes com alta concentração de produtos parados
  - Capital imobilizado
  - Produtos com longos períodos sem movimento

## Arquitetura de Decisão

### 1. Sistema de Triggers
- **Webhook**: Execução sob demanda via API
- **Schedule**: Processamento automático semanal (segundas 9h15)

### 2. Fluxo de Decisão Algorítmica

```
Coleta Dados → Normalização → Classificação ABC → Análise Preditiva → 
Cálculo Recomendações → Análise de Riscos → Persistência Resultados
```

## Características Técnicas dos Modelos

### Modelo de Previsão (AI Agent2)

**Especialização**: Supply chain e planejamento de estoque
**Saídas**: JSON estruturado com:
- Demanda prevista (próximos 30 dias)
- Cobertura desejada (baseada em ABC)
- Quantidade sugerida
- Justificativa detalhada

**Sistema de Prompting**:
```xml
<system_role>
  Especialista em supply chain com foco em previsão estatística
</system_role>
<calculation_formula>
  Utilização obrigatória de Calculator tool para precisão
</calculation_formula>
<output_format>
  JSON válido sem texto adicional
</output_format>
```

### Modelo de Análise de Riscos (AI Agent3)

**Especialização**: Detecção de padrões e análise qualitativa
**Saídas**: JSON estruturado com insights estratégicos

**Sistema de Prompting**:
```xml
<perfil_agente>
  Gestão de estoque com foco em identificação de riscos sistêmicos
</perfil_agente>
<regras_operacionais>
  - Insights comparativos e qualitativos
  - Sem citação de dados específicos
  - Foco em acionabilidade
</regras_operacionais>
```


## Limitações e Considerações

- **Nós do Supabase**: Os nós do Supabase funcionam apenas com a opção `Insert Row` ou `Update Row`, diferente do Google Sheets que possui `Append or Update`. Foi necessário popular primeiro com Insert e depois foi feita a troca dos nós para Update.
- **Sazonalidade básica**: Modelo não captura padrões sazonais complexos
- **Context window**: Limitado pelo modelo GPT-4o-mini
- **Custos de API**: Processamento em larga escala pode gerar custos significativos
- **Gerador de Dados**: As tabelas foram populadas com dados gerados a partir do `gerador_dados.ipynb`
- **Frontend**: Desenvolvido com React e Typescript disponível em: [https://stockwatch-phx.vercel.app/](https://stockwatch-phx.vercel.app/)