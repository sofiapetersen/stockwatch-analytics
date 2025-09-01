import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";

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
  estoque_total: number | null;
}

interface AnaliseDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  data: (AnaliseData & IndicadoresData) | null;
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

export const AnaliseDetailModal = ({ isOpen, onClose, data }: AnaliseDetailModalProps) => {
  if (!data) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            Detalhes da Análise -
            <span className="font-mono text-primary">{data.SKU}</span>
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground">
                Estoque Total
              </label>
              <div className="text-2xl font-bold">
                {data.estoque_total?.toFixed(2) || '-'}
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground">
                Demanda Prevista
              </label>
              <div className="text-2xl font-bold">
                {data.demanda_prevista?.toFixed(2) || '-'}
              </div>
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground">
                Quantidade Sugerida
              </label>
              <div className="text-2xl font-bold text-primary">
                {data.quantidade_sugerida?.toFixed(0) || '-'}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground">
                Cobertura Desejada
              </label>
              <div className="text-lg font-semibold">
                {data.cobertura_dias_desejada?.toFixed(0) || '-'} dias
              </div>
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground">
                Classificação ABC
              </label>
              <div>
                <Badge className={getClassificationColor(data.classificacao_abc)}>
                  {data.classificacao_abc || '-'}
                </Badge>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-muted-foreground">
              Status do Estoque
            </label>
            <div>
              <Badge className={getStatusColor(data.status_estoque)}>
                {data.status_estoque || '-'}
              </Badge>
            </div>
          </div>
          
          <div className="space-y-2">
            <label className="text-sm font-medium text-muted-foreground">
              Justificativa da Escolha
            </label>
            <div className="p-4 bg-muted/50 rounded-lg border">
              <p className="text-sm leading-relaxed">
                {data.justificativa || 'Nenhuma justificativa fornecida.'}
              </p>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};