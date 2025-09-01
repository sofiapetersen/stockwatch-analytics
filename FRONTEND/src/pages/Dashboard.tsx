import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { DashboardHeader } from '@/components/dashboard/DashboardHeader';
import { MetricsCard } from '@/components/dashboard/MetricsCard';
import { AnaliseTable } from '@/components/dashboard/AnaliseTable';
import { IndicadoresTable } from '@/components/dashboard/IndicadoresTable';
import OverstockTable from '@/components/dashboard/OverstockTable';
import { CategoryChart } from '@/components/dashboard/CategoryChart';
import { WebhookInsights } from '@/components/dashboard/WebhookInsights';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const Dashboard = () => {
  const [lastRefresh, setLastRefresh] = useState(new Date());
  const queryClient = useQueryClient();

  const { data: metrics } = useQuery({
    queryKey: ['dashboard-metrics'],
    queryFn: async () => {
      const [analiseResponse, indicadoresResponse] = await Promise.all([
        supabase.from('analise').select('*'),
        supabase.from('indicadores').select('*')
      ]);

      const analiseData = analiseResponse.data || [];
      const indicadoresData = indicadoresResponse.data || [];

      const totalSKUs = new Set([
        ...analiseData.map(item => item.SKU),
        ...indicadoresData.map(item => item.SKU)
      ]).size;

      const skusRisco = analiseData.filter(item => 
        item.status_estoque?.toLowerCase() === 'risco de ruptura'
      ).length;

      const totalFaturamento = indicadoresData.reduce((sum, item) => 
        sum + (item.faturamento_total || 0), 0
      );

      const estoqueTotal = indicadoresData.reduce((sum, item) => 
        sum + (item.estoque_total || 0), 0
      );

      return {
        totalSKUs,
        skusRisco,
        totalFaturamento,
        estoqueTotal,
        analiseCount: analiseData.length,
        indicadoresCount: indicadoresData.length
      };
    },
    refetchInterval: 30000,
  });

  const handleRefresh = () => {
    queryClient.invalidateQueries();
    setLastRefresh(new Date());
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-surface p-6">
      <div className="max-w-7xl mx-auto">
        <DashboardHeader 
          onRefresh={handleRefresh}
          lastUpdate={lastRefresh}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <MetricsCard
            title="Total de SKUs"
            value={metrics?.totalSKUs || 0}
            subtitle="Produtos cadastrados"
            variant="default"
          />
          <MetricsCard
            title="SKUs em Risco"
            value={metrics?.skusRisco || 0}
            subtitle="Risco de ruptura"
            variant={metrics?.skusRisco ? "danger" : "success"}
          />
          <MetricsCard
            title="Faturamento Total"
            value={formatCurrency(metrics?.totalFaturamento || 0)}
            subtitle="Receita acumulada"
            variant="success"
          />
          <MetricsCard
            title="Estoque Total"
            value={(metrics?.estoqueTotal || 0).toLocaleString('pt-BR')}
            subtitle="Unidades em estoque"
            variant="default"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-rows-2 gap-4 mb-8">
          <div className="lg:row-span-1">
            <CategoryChart />
          </div>
          <div className="lg:row-span-1">
            <WebhookInsights />
          </div>
        </div>

        <Tabs defaultValue="indicadores" className="w-full">
          <TabsList className="grid w-full grid-cols-3 mb-6">
            <TabsTrigger value="indicadores" className="flex items-center gap-2">
              Indicadores de Performance
            </TabsTrigger>
            <TabsTrigger value="analise" className="flex items-center gap-2">
              Análise de Estoque
            </TabsTrigger>
            <TabsTrigger value="overstock" className="flex items-center gap-2">
              Gestão de Overstock
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="analise">
            <AnaliseTable />
          </TabsContent>
          
          <TabsContent value="indicadores">
            <IndicadoresTable />
          </TabsContent>
          
          <TabsContent value="overstock">
            <OverstockTable />
          </TabsContent>
        </Tabs>

      </div>
    </div>
  );
};

export default Dashboard;