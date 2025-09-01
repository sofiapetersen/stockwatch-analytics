import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useToast } from "@/hooks/use-toast";
import { AlertTriangle, RefreshCw } from 'lucide-react';

export const WebhookInsights = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [insights, setInsights] = useState<string>('');
  const { toast } = useToast();

  const handleGetInsights = async () => {
    setIsLoading(true);
    try {
      const response = await fetch(import.meta.env.VITE_WEBHOOK_INSIGHTS, {
        method: 'GET',
        mode: 'cors',
        headers: {
          'Content-Type': 'application/json',
        },
      });


      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      
      if (Array.isArray(data) && data.length > 0 && data[0].pontos_de_atencao) {
        const pontosArray = data[0].pontos_de_atencao;
        const pontosTexto = pontosArray.join('\n\n• ');
        const insightsFormatados = `• ${pontosTexto}`;
        
        setInsights(insightsFormatados);
        toast({
          title: "Insights atualizados",
          description: "Pontos de atenção carregados com sucesso.",
        });
      } else if (data && data.pontos_de_atencao) {
        const pontosArray = data.pontos_de_atencao;
        const pontosTexto = pontosArray.join('\n\n• ');
        const insightsFormatados = `• ${pontosTexto}`;
        
        setInsights(insightsFormatados);
        toast({
          title: "Insights atualizados",
          description: "Pontos de atenção carregados com sucesso.",
        });
      } else {
        console.log('Estrutura da resposta não reconhecida:', data);
        toast({
          title: "Aviso",
          description: "Estrutura de resposta não reconhecida.",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error('Error fetching insights:', error);
      toast({
        title: "Erro",
        description: `Falha ao carregar os pontos de atenção: ${error.message}`,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="h-[300px] flex flex-col">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-warning" />
            Pontos de Atenção
          </CardTitle>
          <Button
            variant="outline"
            size="sm"
            onClick={handleGetInsights}
            disabled={isLoading}
          >
            {isLoading ? (
              <RefreshCw className="h-4 w-4 animate-spin" />
            ) : (
              <RefreshCw className="h-4 w-4" />
            )}
            {isLoading ? 'Carregando...' : 'Atualizar'}
          </Button>
        </div>
      </CardHeader>
      <CardContent className="flex-1 overflow-hidden">
        <ScrollArea className="h-full">
          {insights ? (
            <div className="text-sm text-muted-foreground leading-relaxed whitespace-pre-wrap">
              {insights}
            </div>
          ) : (
            <div className="flex items-center justify-center h-full text-muted-foreground">
              <div className="text-center">
                <AlertTriangle className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p>Clique em "Atualizar" para carregar os pontos de atenção</p>
              </div>
            </div>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  );
};