import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PaginationTable } from "@/components/ui/pagination-table";
import { RefreshCw } from "lucide-react";

interface IndicadoresData {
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

const getClassificationColor = (classification: string | null) => {
  switch (classification?.toUpperCase()) {
    case 'A': return 'bg-danger text-white';
    case 'B': return 'bg-warning text-black';
    case 'C': return 'bg-success text-white';
    default: return 'bg-muted text-muted-foreground';
  }
};

const getStatusColor = (status: string | null) => {
  switch (status?.toLowerCase()) {
    case 'ok': return 'bg-success text-white';
    case 'risco de ruptura': return 'bg-danger text-white';
    case 'sem vendas': return 'bg-muted text-muted-foreground';
    default: return 'bg-warning text-black';
  }
};

const formatCurrency = (value: number | null) => {
  if (!value) return 'R$ 0,00';
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(value);
};

const formatPercentage = (value: number | null) => {
  if (!value) return '0%';
  return `${(value * 100).toFixed(2)}%`;
};

export const IndicadoresTable = () => {
  const [isUpdating, setIsUpdating] = useState(false);
  const queryClient = useQueryClient();

  const { data: indicadoresData, isLoading, error } = useQuery({
    queryKey: ['indicadores'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('indicadores')
        .select('*')
        .order('SKU');
      
      if (error) throw error;
      return data as IndicadoresData[];
    },
    refetchInterval: 30000, 
  });

  const handleUpdateData = async () => {
    setIsUpdating(true);
    try {
      const response = await fetch(import.meta.env.VITE_WEBHOOK_INDICADORES, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        setTimeout(() => {
          queryClient.invalidateQueries({ queryKey: ['indicadores'] });
        }, 2000);
      } else {
        console.error('Erro ao atualizar dados:', response.statusText);
      }
    } catch (error) {
      console.error('Erro ao chamar webhook:', error);
    } finally {
      setIsUpdating(false);
    }
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Indicadores de Performance</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center h-32">
            <div className="text-muted-foreground">Carregando...</div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Indicadores de Performance</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center h-32">
            <div className="text-danger">Erro ao carregar dados</div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            Indicadores de Performance
            <Badge variant="secondary" className="text-xs">
              {indicadoresData?.length || 0} SKUs
            </Badge>
          </CardTitle>
          <Button
            variant="outline"
            size="sm"
            onClick={handleUpdateData}
            disabled={isUpdating}
            className="flex items-center gap-2"
          >
            <RefreshCw className={`h-4 w-4 ${isUpdating ? 'animate-spin' : ''}`} />
            {isUpdating ? 'Atualizando...' : 'Atualizar'}
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <PaginationTable
          data={indicadoresData || []}
          itemsPerPage={15}
          headers={
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-32">SKU</TableHead>
                  <TableHead className="w-24 text-right">Estoque</TableHead>
                  <TableHead className="w-24 text-right">30d</TableHead>
                  <TableHead className="w-24 text-right">90d</TableHead>
                  <TableHead className="w-24 text-right">365d</TableHead>
                  <TableHead className="w-36 text-right">Faturamento Total</TableHead>
                  <TableHead className="w-28 text-center">Cobertura</TableHead>
                </TableRow>
              </TableHeader>
            </Table>
          }
          renderRow={(item) => (
            <Table key={item.SKU}>
              <TableBody>
                <TableRow className="hover:bg-muted/50">
                  <TableCell className="w-32 font-medium font-mono">
                    {item.SKU}
                  </TableCell>
                  <TableCell className="w-24 text-right text-sm">
                    {item.estoque_total?.toFixed(0) || '0'}
                  </TableCell>
                  <TableCell className="w-24 text-right text-sm">
                    {item.vendas_30_dias?.toFixed(0) || '0'}
                  </TableCell>
                  <TableCell className="w-24 text-right text-sm">
                    {item.vendas_90_dias?.toFixed(0) || '0'}
                  </TableCell>
                  <TableCell className="w-24 text-right text-sm">
                    {item.vendas_365_dias?.toFixed(0) || '0'}
                  </TableCell>
                  <TableCell className="w-36 text-right text-sm">
                    {formatCurrency(item.faturamento_total)}
                  </TableCell>
                  <TableCell className="w-28 text-center text-sm">
                    {item.cobertura_dias?.toFixed(0) || '0'} dias
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          )}
        />
      </CardContent>
    </Card>
  );
};