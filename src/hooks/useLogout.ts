import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

export function useLogout() {
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const { toast } = useToast();

    const logout = async () => {
        setLoading(true);
        try {
            const { error } = await supabase.auth.signOut();
            if (error) throw error;

            toast({
                title: "Odhlášení úspěšné",
                description: "Byli jste úspěšně odhlášeni",
            });

            navigate("/login");
        } catch (error) {
            console.error("Logout error:", error);
            toast({
                title: "Chyba odhlášení",
                description: "Nepodařilo se odhlásit",
                variant: "destructive",
            });
        } finally {
            setLoading(false);
        }
    };

    return { logout, loading };
}
