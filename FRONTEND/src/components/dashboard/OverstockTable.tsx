import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { AlertTriangle, AlertCircle, Package } from 'lucide-react';
import { PaginationTable } from "@/components/ui/pagination-table";

interface OverstockProduct {
  SKU: string;
  nome?: string;
  categoria?: string;
  estoque_total: number;
  vendas_90_dias: number;
  vendas_365_dias: number;
  sem_vendas_180_dias: boolean;
  preco_custo?: number;
  valor_imobilizado: number;
  dias_ultima_venda: number;
  dias_sem_venda_display: string;
}

interface CategoryValue {
  categoria: string;
  valor_total: number;
  produtos_alerta: number;
  produtos_critico: number;
}

const OverstockTable = () => {
  const { data: overstockData, refetch } = useQuery<
    { products: OverstockProduct[]; categories: CategoryValue[] }
  >({
    queryKey: ['overstock-analysis'],
    queryFn: async () => {
      const { data: indicadoresData, error: indicadoresError } = await supabase
        .from('indicadores')
        .select(`
          SKU,
          vendas_90_dias,
          vendas_365_dias,
          estoque_total,
          dias_ultima_venda
        `);
      if (indicadoresError) throw indicadoresError;

      const { data: produtosData, error: produtosError } = await supabase
        .from('produtos')
        .select(`
          SKU,
          nome,
          categoria,
          preco_custo
        `);
      if (produtosError) throw produtosError;

      if (!indicadoresData || !produtosData) return { products: [], categories: [] };

      const productsWithStock = indicadoresData
        .filter(item => (item.estoque_total || 0) > 0)
        .map(item => {
          const produto = produtosData.find(p => p.SKU === item.SKU);
          return {
            ...item,
            nome: produto?.nome,
            categoria: produto?.categoria || 'Sem categoria',
            preco_custo: produto?.preco_custo || 0,
            valor_imobilizado: (item.estoque_total || 0) * (produto?.preco_custo || 0),
            dias_ultima_venda: item.dias_ultima_venda || 0,
          };
        });

      const products = productsWithStock
        .filter(item => (item.dias_ultima_venda || 0) > 90)
        .map(item => {
          const diasUltimaVenda = item.dias_ultima_venda || 0;
          const semVendas180Dias = diasUltimaVenda > 180;
          return {
            ...item,
            sem_vendas_180_dias: semVendas180Dias,
            dias_sem_venda_display: `${diasUltimaVenda} dias`,
          };
        })
        .sort((a, b) => {
          if (a.sem_vendas_180_dias && !b.sem_vendas_180_dias) return -1;
          if (!a.sem_vendas_180_dias && b.sem_vendas_180_dias) return 1;
          return b.valor_imobilizado - a.valor_imobilizado;
        });

      const categoryMap = new Map<string, CategoryValue>();
      products.forEach(product => {
        const categoria = product.categoria || 'Sem categoria';
        if (!categoryMap.has(categoria)) {
          categoryMap.set(categoria, {
            categoria,
            valor_total: 0,
            produtos_alerta: 0,
            produtos_critico: 0,
          });
        }
        const cat = categoryMap.get(categoria)!;
        cat.valor_total += product.valor_imobilizado;
        if (product.sem_vendas_180_dias) cat.produtos_critico++;
        else cat.produtos_alerta++;
      });

      const categories = Array.from(categoryMap.values()).sort(
        (a, b) => b.valor_total - a.valor_total
      );

      return { products, categories };
    },
    staleTime: 0,
    gcTime: 0,
    refetchOnMount: true,
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
  });


  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value);
  };

  const getBadgeVariant = (diasUltimaVenda: number) => {
    if (diasUltimaVenda > 180) return "destructive";
    if (diasUltimaVenda > 90) return "warning";
    return "secondary";
  };

  const products = overstockData?.products || [];
  const categories = overstockData?.categories || [];

  const totalImobilizado = products.reduce((sum, p) => sum + p.valor_imobilizado, 0);
  const produtosCriticos = products.filter(p => p.sem_vendas_180_dias).length;
  const produtosAlerta = products.filter(p => !p.sem_vendas_180_dias).length;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Imobilizado</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">
              {formatCurrency(totalImobilizado)}
            </div>
            <p className="text-xs text-muted-foreground">
              Capital parado em estoque
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Produtos Críticos</CardTitle>
            <AlertCircle className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">
              {produtosCriticos}
            </div>
            <p className="text-xs text-muted-foreground">
              +180 dias sem venda
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Produtos Alerta</CardTitle>
            <AlertTriangle className="h-4 w-4 text-warning" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-warning">
              {produtosAlerta}
            </div>
            <p className="text-xs text-muted-foreground">
              90-180 dias sem venda
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Package className="h-5 w-5" />
            Valor Imobilizado por Categoria
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Categoria</TableHead>
                <TableHead className="text-right">Valor Imobilizado</TableHead>
                <TableHead className="text-center">Alerta</TableHead>
                <TableHead className="text-center">Crítico</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {categories.map((category) => (
                <TableRow key={category.categoria}>
                  <TableCell className="font-medium">
                    {category.categoria}
                  </TableCell>
                  <TableCell className="text-right font-mono">
                    {formatCurrency(category.valor_total)}
                  </TableCell>
                  <TableCell className="text-center">
                    {category.produtos_alerta > 0 && (
                      <Badge variant="warning">{category.produtos_alerta}</Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-center">
                    {category.produtos_critico > 0 && (
                      <Badge variant="destructive">{category.produtos_critico}</Badge>
                    )}
                  </TableCell>
                </TableRow>
              ))}
              {categories.length === 0 && (
                <TableRow>
                  <TableCell colSpan={4} className="text-center text-muted-foreground">
                    Nenhum produto em overstock encontrado
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5" />
            Produtos em Overstock
          </CardTitle>
        </CardHeader>
        <CardContent>
          <PaginationTable
            data={products}
            itemsPerPage={15}
            headers={
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-32">SKU</TableHead>
                      <TableHead className="min-w-48">Produto</TableHead>
                      <TableHead className="w-32">Categoria</TableHead>
                      <TableHead className="w-24 text-right">Estoque</TableHead>
                      <TableHead className="w-32 text-right">Valor Imobilizado</TableHead>
                      <TableHead className="w-28 text-center">Dias sem Venda</TableHead>
                    </TableRow>
                  </TableHeader>
                </Table>
            }
            renderRow={(product) => (
              <Table key={product.SKU}>
                <TableBody>
                  <TableRow>
                    <TableCell className="w-32 font-mono">{product.SKU}</TableCell>
                    <TableCell className="min-w-48">{product.nome || '-'}</TableCell>
                    <TableCell className="w-32">{product.categoria}</TableCell>
                    <TableCell className="w-24 text-right">{product.estoque_total}</TableCell>
                    <TableCell className="w-32 text-right font-mono">
                      {formatCurrency(product.valor_imobilizado)}
                    </TableCell>
                    <TableCell className="w-28 text-center">
                      <Badge variant={getBadgeVariant(product.dias_ultima_venda)}>
                        {product.dias_sem_venda_display}
                      </Badge>
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            )}
          />
        </CardContent>
      </Card>
    </div>
  );
};

export default OverstockTable;