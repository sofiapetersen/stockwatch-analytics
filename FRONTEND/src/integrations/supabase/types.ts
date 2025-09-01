export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "13.0.4"
  }
  public: {
    Tables: {
      analise: {
        Row: {
          classificacao_abc: string | null
          cobertura_dias_desejada: number | null
          demanda_prevista: number | null
          justificativa: string | null
          quantidade_sugerida: number | null
          SKU: string
          status_estoque: string | null
        }
        Insert: {
          classificacao_abc?: string | null
          cobertura_dias_desejada?: number | null
          demanda_prevista?: number | null
          justificativa?: string | null
          quantidade_sugerida?: number | null
          SKU: string
          status_estoque?: string | null
        }
        Update: {
          classificacao_abc?: string | null
          cobertura_dias_desejada?: number | null
          demanda_prevista?: number | null
          justificativa?: string | null
          quantidade_sugerida?: number | null
          SKU?: string
          status_estoque?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "analise_SKU_fkey"
            columns: ["SKU"]
            isOneToOne: true
            referencedRelation: "produtos"
            referencedColumns: ["SKU"]
          },
        ]
      }
      compras_passadas: {
        Row: {
          data_compra: string | null
          fabricante: string | null
          id: number
          quantidade: number | null
          SKU: string
        }
        Insert: {
          data_compra?: string | null
          fabricante?: string | null
          id?: number
          quantidade?: number | null
          SKU: string
        }
        Update: {
          data_compra?: string | null
          fabricante?: string | null
          id?: number
          quantidade?: number | null
          SKU?: string
        }
        Relationships: [
          {
            foreignKeyName: "compras_passadas_SKU_fkey"
            columns: ["SKU"]
            isOneToOne: false
            referencedRelation: "produtos"
            referencedColumns: ["SKU"]
          },
        ]
      }
      estoque_atual: {
        Row: {
          estoque_fisico: number | null
          estoque_vindo: number | null
          SKU: string
        }
        Insert: {
          estoque_fisico?: number | null
          estoque_vindo?: number | null
          SKU: string
        }
        Update: {
          estoque_fisico?: number | null
          estoque_vindo?: number | null
          SKU?: string
        }
        Relationships: [
          {
            foreignKeyName: "estoque_atual_SKU_fkey"
            columns: ["SKU"]
            isOneToOne: true
            referencedRelation: "produtos"
            referencedColumns: ["SKU"]
          },
        ]
      }
      indicadores: {
        Row: {
          classificacao_abc: string | null
          cobertura_dias: number | null
          demanda_diaria: number | null
          estoque_total: number | null
          faturamento_total: number | null
          faturamento_total_empresa: number | null
          lead_time_dias: number | null
          media_diaria_90d: number | null
          perc_acumulado: number | null
          perc_faturamento: number | null
          SKU: string
          status: string | null
          vendas_30_dias: number | null
          vendas_365_dias: number | null
          vendas_90_dias: number | null
          dias_ultima_venda: number | null
        }
        Insert: {
          classificacao_abc?: string | null
          cobertura_dias?: number | null
          demanda_diaria?: number | null
          estoque_total?: number | null
          faturamento_total?: number | null
          faturamento_total_empresa?: number | null
          lead_time_dias?: number | null
          media_diaria_90d?: number | null
          perc_acumulado?: number | null
          perc_faturamento?: number | null
          SKU: string
          status?: string | null
          vendas_30_dias?: number | null
          vendas_365_dias?: number | null
          vendas_90_dias?: number | null
        }
        Update: {
          classificacao_abc?: string | null
          cobertura_dias?: number | null
          demanda_diaria?: number | null
          estoque_total?: number | null
          faturamento_total?: number | null
          faturamento_total_empresa?: number | null
          lead_time_dias?: number | null
          media_diaria_90d?: number | null
          perc_acumulado?: number | null
          perc_faturamento?: number | null
          SKU?: string
          status?: string | null
          vendas_30_dias?: number | null
          vendas_365_dias?: number | null
          vendas_90_dias?: number | null
          dias_ultima_venda: number | null
        }
        Relationships: []
      }
      parametros: {
        Row: {
          categoria: string | null
          id: number
          tipo_parametro: string
          valor: number | null
        }
        Insert: {
          categoria?: string | null
          id?: number
          tipo_parametro: string
          valor?: number | null
        }
        Update: {
          categoria?: string | null
          id?: number
          tipo_parametro?: string
          valor?: number | null
        }
        Relationships: []
      }
      produtos: {
        Row: {
          categoria: string | null
          fabricante: string | null
          lead_time_dias: number | null
          nome: string | null
          preco_custo: number | null
          SKU: string
          status: string | null
        }
        Insert: {
          categoria?: string | null
          fabricante?: string | null
          lead_time_dias?: number | null
          nome?: string | null
          preco_custo?: number | null
          SKU: string
          status?: string | null
        }
        Update: {
          categoria?: string | null
          fabricante?: string | null
          lead_time_dias?: number | null
          nome?: string | null
          preco_custo?: number | null
          SKU?: string
          status?: string | null
        }
        Relationships: []
      }
      vendas: {
        Row: {
          canal: string | null
          data_venda: string
          id: number
          quantidade: number | null
          SKU: string | null
          valor_total: number | null
        }
        Insert: {
          canal?: string | null
          data_venda: string
          id?: number
          quantidade?: number | null
          SKU?: string | null
          valor_total?: number | null
        }
        Update: {
          canal?: string | null
          data_venda?: string
          id?: number
          quantidade?: number | null
          SKU?: string | null
          valor_total?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "vendas_SKU_fkey"
            columns: ["SKU"]
            isOneToOne: false
            referencedRelation: "produtos"
            referencedColumns: ["SKU"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      get_abc_classification: {
        Args: Record<PropertyKey, never>
        Returns: {
          classificacao_abc: string
          faturamento_total: number
          faturamento_total_empresa: number
          perc_acumulado: number
          perc_faturamento: number
          SKU: string
        }[]
      }
      get_sales_by_sku: {
        Args: Record<PropertyKey, never>
        Returns: {
          sku: string
          vendas_30_dias: number
          vendas_365_dias: number
          vendas_90_dias: number
        }[]
      }
      get_skus_without_sales_180_days: {
        Args: Record<PropertyKey, never>
        Returns: {
          SKU: string
        }[]
      }
      get_stock_and_demand: {
        Args: Record<PropertyKey, never>
        Returns: {
          cobertura_dias: number
          demanda_diaria: number
          estoque_total: number
          SKU: string
        }[]
      }
      get_stock_status: {
        Args: Record<PropertyKey, never>
        Returns: {
          cobertura_dias: number
          estoque_total: number
          lead_time_dias: number
          media_diaria_90d: number
          sku: string
          status: string
        }[]
      }
      handle_webhook_data: {
        Args: { webhook_data: Json }
        Returns: Json
      }
      test_rpc: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
