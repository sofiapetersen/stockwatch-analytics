import { Button } from "@/components/ui/button";
import { RefreshCw, Zap } from "lucide-react";
import { ThemeToggle } from "@/components/ui/theme-toggle";

interface DashboardHeaderProps {
  onRefresh?: () => void;
  lastUpdate?: Date;
}

export const DashboardHeader = ({ onRefresh, lastUpdate }: DashboardHeaderProps) => {
  return (
    <div className="flex items-center justify-between mb-8">
      <div>
        <img src="/logo.png" alt="StockWatch Analytics - PHX" className="h-20" />
        <p className="text-muted-foreground mt-2">
          Dashboard de Controle de Estoque e Vendas - PHX
        </p>
      </div>
      <div className="flex items-center gap-4">
        <ThemeToggle />
      </div>
    </div>
  );
};