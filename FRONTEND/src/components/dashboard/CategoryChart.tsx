import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

type TimePeriod = '30d' | '90d' | '365d';

interface CategoryData {
  categoria: string;
  vendas: number;
  produtos: number;
}



export const CategoryChart = () => {
  const [timePeriod, setTimePeriod] = useState<TimePeriod>('30d');

  const { data: categoryData, isLoading } = useQuery({
    queryKey: ['category-chart', timePeriod],
    queryFn: async () => {
      const { data: indicadoresData } = await supabase
        .from('indicadores')
        .select(`
          SKU,
          vendas_30_dias,
          vendas_90_dias, 
          vendas_365_dias
        `);

      const { data: produtosData } = await supabase
        .from('produtos')
        .select(`
          SKU,
          categoria
        `);

      if (!indicadoresData || !produtosData) return [];

      const categoryMap = new Map<string, CategoryData>();

      indicadoresData.forEach(item => {
        const produto = produtosData.find(p => p.SKU === item.SKU);
        const categoria = produto?.categoria || 'Sem categoria';
        
        let vendas = 0;
        switch (timePeriod) {
          case '30d':
            vendas = item.vendas_30_dias || 0;
            break;
          case '90d':
            vendas = item.vendas_90_dias || 0;
            break;
          case '365d':
            vendas = item.vendas_365_dias || 0;
            break;
        }

        if (!categoryMap.has(categoria)) {
          categoryMap.set(categoria, {
            categoria,
            vendas: 0,
            produtos: 0
          });
        }

        const catData = categoryMap.get(categoria)!;
        catData.vendas += vendas;
        catData.produtos += 1;
      });

      return Array.from(categoryMap.values())
        .sort((a, b) => b.vendas - a.vendas);
    },
    refetchInterval: 60000,
  });

  const timeLabels = {
    '30d': '30 dias',
    '90d': '90 dias',
    '365d': '365 dias'
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Vendas por Categoria</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center h-64">
            <div className="text-muted-foreground">Carregando...</div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Vendas por Categoria</CardTitle>
          <div className="flex gap-2">
            {(Object.keys(timeLabels) as TimePeriod[]).map((period) => (
              <Button
                key={period}
                variant={timePeriod === period ? "default" : "outline"}
                size="sm"
                onClick={() => setTimePeriod(period)}
              >
                {timeLabels[period]}
              </Button>
            ))}
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={categoryData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis 
              dataKey="categoria" 
              angle={-45}
              textAnchor="end"
              height={80}
              fontSize={12}
            />
            <YAxis />
            <Tooltip 
              formatter={(value: number) => [value.toLocaleString('pt-BR'), 'Vendas']}
              labelStyle={{ color: 'hsl(var(--foreground))' }}
              contentStyle={{ 
                backgroundColor: 'hsl(var(--background))',
                border: '1px solid hsl(var(--border))',
                borderRadius: '6px'
              }}
            />
            <Bar dataKey="vendas" fill="hsl(var(--primary))" />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
};