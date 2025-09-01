import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface MetricsCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  variant?: 'default' | 'success' | 'warning' | 'danger';
  className?: string;
}

export const MetricsCard = ({ 
  title, 
  value, 
  subtitle, 
  variant = 'default',
  className 
}: MetricsCardProps) => {
  const variantStyles = {
    default: "bg-card border-border",
    success: "bg-gradient-to-br from-success/20 to-success/5 border-success/30",
    warning: "bg-gradient-to-br from-warning/20 to-warning/5 border-warning/30",
    danger: "bg-gradient-to-br from-danger/20 to-danger/5 border-danger/30"
  };

  return (
    <Card className={cn(
      "transition-all duration-300 hover:shadow-elevated",
      variantStyles[variant],
      className
    )}>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold tracking-tight">
          {value}
        </div>
        {subtitle && (
          <p className="text-xs text-muted-foreground mt-1">
            {subtitle}
          </p>
        )}
      </CardContent>
    </Card>
  );
};