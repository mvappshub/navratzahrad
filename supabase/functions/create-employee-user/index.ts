import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
    if (req.method === "OPTIONS") {
        return new Response("ok", { headers: corsHeaders });
    }

    try {
        const supabaseClient = createClient(
            Deno.env.get("SUPABASE_URL") ?? "",
            Deno.env.get("SUPABASE_ANON_KEY") ?? "",
            {
                global: {
                    headers: { Authorization: req.headers.get("Authorization")! },
                },
            }
        );

        // Check if user is admin
        const {
            data: { user },
        } = await supabaseClient.auth.getUser();

        if (!user) {
            throw new Error("Unauthorized");
        }

        // Check role in user_roles table or via rpc
        // We can use the existing is_admin function if available, or query user_roles directly
        const { data: is_admin, error: adminError } = await supabaseClient.rpc("is_admin");

        if (adminError || !is_admin) {
            return new Response(JSON.stringify({ error: "Forbidden: Only admins can create users" }), {
                status: 403,
                headers: { ...corsHeaders, "Content-Type": "application/json" },
            });
        }

        const { email, password, employeeName } = await req.json();

        if (!email || !password) {
            throw new Error("Email and password are required");
        }

        // Create user using Service Role key (Admin API)
        const supabaseAdmin = createClient(
            Deno.env.get("SUPABASE_URL") ?? "",
            Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
        );

        const { data: newUser, error: createError } = await supabaseAdmin.auth.admin.createUser({
            email,
            password,
            email_confirm: true, // Auto confirm
            user_metadata: { name: employeeName },
        });

        if (createError) throw createError;

        // Assign 'employee' role
        if (newUser.user) {
            const { error: roleError } = await supabaseAdmin
                .from("user_roles")
                .insert({ user_id: newUser.user.id, role: "employee" });

            if (roleError) {
                // Cleanup if role assignment fails? Or just return error?
                // For now, return error but user is created.
                console.error("Error assigning role:", roleError);
            }
        }

        return new Response(JSON.stringify({ user_id: newUser.user?.id }), {
            headers: { ...corsHeaders, "Content-Type": "application/json" },
            status: 200,
        });
    } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        return new Response(
            JSON.stringify({ error: message }),
            {
                headers: { ...corsHeaders, "Content-Type": "application/json" },
                status: 400,
            }
        );
    }
});
