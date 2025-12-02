import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

export interface Message {
  role: "user" | "model";
  text: string;
}

export interface AIContext {
  projectId?: string;
  projectName?: string;
  customerId?: string;
  customerName?: string;
}

export function useAI() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "model",
      text:
        "Ahoj! Jsem GreenKeep AI asistent. Mohu vám pomoci s vytvářením zákazníků a projektů, přidáváním položek do rozpočtu, evidencí práce, plánováním úkolů a vyhledáváním. Jak vám mohu pomoci?",
    },
  ]);
  const [isProcessing, setIsProcessing] = useState(false);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const sendMessage = async (text: string, context: AIContext = {}) => {
    if (!text.trim()) return;

    const userMessage: Message = { role: "user", text };
    const nextHistory = [...messages, userMessage];
    setMessages(nextHistory);
    setIsProcessing(true);

    try {
      const { data: userData, error: userError } = await supabase.auth.getUser();
      if (userError) throw userError;

      const { data, error } = await supabase.functions.invoke("ai-chat", {
        body: {
          message: text,
          history: nextHistory,
          currentContext: {
            userId: userData?.user?.id,
            projectId: context.projectId,
            projectName: context.projectName,
            customerId: context.customerId,
            customerName: context.customerName,
          },
        },
      });

      if (error) throw error;

      if (data?.text) {
        setMessages((prev) => [...prev, { role: "model", text: data.text }]);
      }

      const mutatedTools = new Set<string>(data?.mutatedTools || []);

      if (mutatedTools.size > 0) {
        if (mutatedTools.has("add_project_item") || mutatedTools.has("create_project")) {
          queryClient.invalidateQueries({ queryKey: ["projects"] });
        }

        if (mutatedTools.has("create_customer") || mutatedTools.has("create_project")) {
          queryClient.invalidateQueries({ queryKey: ["customers"] });
        }

        if (mutatedTools.has("add_work_log")) {
          queryClient.invalidateQueries({ queryKey: ["work_logs"] });
        }

        if (mutatedTools.has("schedule_task")) {
          queryClient.invalidateQueries({ queryKey: ["project_schedule"] });
        }
      }
    } catch (err) {
      console.error("useAI sendMessage error:", err);
      toast({
        title: "Chyba AI asistenta",
        description: err instanceof Error ? err.message : "Nepodařilo se odeslat zprávu",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  return {
    messages,
    sendMessage,
    isProcessing,
  };
}
