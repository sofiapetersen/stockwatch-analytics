import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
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
import { AnaliseDetailModal } from "@/components/dashboard/AnaliseDetailModal";
import { RefreshCw } from "lucide-react";

interface AnaliseData {
  SKU: string;
  demanda_prevista: number | null;
  cobertura_dias_desejada: number | null;
  quantidade_sugerida: number | null;
  classificacao_abc: string | null;
  status_estoque: string | null;
  justificativa: string | null;
}

interface IndicadoresData {
  SKU: string;
  estoque_total: number | null;
}

const getClassificationColor = (classification: string | null) => {
  switch (classification?.toUpperCase()) {
    case 'A': return 'bg-red-500 text-white';
    case 'B': return 'bg-yellow-500 text-black';
    case 'C': return 'bg-green-500 text-white';
    default: return 'bg-gray-200 text-gray-600';
  }
};

const getStatusColor = (status: string | null) => {
  switch (status?.toLowerCase()) {
    case 'ok': return 'bg-green-500 text-white';
    case 'risco de ruptura': return 'bg-red-500 text-white';
    case 'sem vendas': return 'bg-gray-400 text-white';
    default: return 'bg-yellow-500 text-black';
  }
};

const formatNumber = (value: number | null, decimals: number = 2): string => {
  if (value === null || value === undefined) return '-';
  return new Intl.NumberFormat('pt-BR', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  }).format(value);
};

export const AnaliseTable = () => {
  const [selectedItem, setSelectedItem] = useState<(AnaliseData & IndicadoresData) | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const queryClient = useQueryClient();

  const { data: analiseData, isLoading, error } = useQuery({
    queryKey: ['analise'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('analise')
        .select('*')
        .order('status_estoque', { ascending: false })
        .order('quantidade_sugerida', { ascending: false });
      
      if (error) throw error;
      return data as AnaliseData[];
    },
    refetchInterval: 30000,
  });

  // Adicionar query para buscar indicadores
  const { data: indicadoresData } = useQuery({
    queryKey: ['indicadores'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('indicadores')
        .select('SKU, estoque_total');
      
      if (error) throw error;
      return data as IndicadoresData[];
    },
    refetchInterval: 30000,
  });

  const handleUpdateData = async () => {
    setIsUpdating(true);
    try {
      const response = await fetch(import.meta.env.VITE_WEBHOOK_ANALISE, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        // Aguarda um pouco para garantir que os dados foram processados
        setTimeout(() => {
          queryClient.invalidateQueries({ queryKey: ['analise'] });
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

  const handleRowClick = (item: AnaliseData) => {
    // Buscar o indicador correspondente pelo SKU
    const indicador = indicadoresData?.find(ind => ind.SKU === item.SKU);

    // Combinar os dados
    const dadosCombinados = {
      ...item,
      estoque_total: indicador?.estoque_total || null
    };
    
    setSelectedItem(dadosCombinados);
    setIsModalOpen(true);
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Análise de Estoque</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center h-32">
            <div className="animate-pulse text-muted-foreground">Carregando dados...</div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Análise de Estoque</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center h-32 text-red-600">
            <div className="text-center">
              <div className="font-semibold">Erro ao carregar dados</div>
              <div className="text-sm text-muted-foreground mt-1">
                Tente atualizar a página
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  const tableHeaders = (
    <TableHeader>
      <TableRow>
        <TableHead className="w-[140px] font-semibold">SKU</TableHead>
        <TableHead className="text-right font-semibold">Demanda Prevista</TableHead>
        <TableHead className="text-right font-semibold">Qtd. Sugerida</TableHead>
      </TableRow>
    </TableHeader>
  );

  const renderTableRow = (item: AnaliseData) => (
    <TableRow 
      key={item.SKU}
      className="hover:bg-gray-800 cursor-pointer transition-all duration-200 hover:shadow-sm border-b hover:bg-stone-800"
      onClick={() => handleRowClick(item)}
    >
      <TableCell className="w-[140px]">
        <span className="font-medium">
          {item.SKU}
        </span>
      </TableCell>
      
      <TableCell className="text-right">
        <span className="font-medium">
          {formatNumber(item.demanda_prevista)}
        </span>
      </TableCell>
      
      <TableCell className="text-right">
        <span className="font-medium">
          {formatNumber(item.quantidade_sugerida, 0)}
        </span>
      </TableCell>
    </TableRow>
  );

  return (
    <>
      <Card className="shadow-sm">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              Análise de Estoque
              <Badge variant="secondary" className="text-xs">
                {analiseData?.length || 0} SKUs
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
        
        <CardContent className="pt-0">
          <div className="rounded-lg border">
            <PaginationTable
              data={analiseData || []}
              itemsPerPage={15}
              headers={
                <Table>
                  {tableHeaders}
                </Table>
              }
              renderRow={(item) => (
                <Table key={item.SKU}>
                  <TableBody>
                    {renderTableRow(item)}
                  </TableBody>
                </Table>
              )}
            />
          </div>
          
          {analiseData && analiseData.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              <div className="text-lg font-medium">Nenhum item encontrado</div>
              <div className="text-sm">Não há dados de análise disponíveis</div>
            </div>
          )}
        </CardContent>
      </Card>

      <AnaliseDetailModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        data={selectedItem}
      />
    </>
  );
};