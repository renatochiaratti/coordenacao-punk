import { redirect } from "next/navigation";
import { criarClienteServidor } from "@/lib/supabase/server";
import { obterAcesso, podeVerUnidade } from "@/lib/acesso";
import UnidadeDashboard from "@/components/UnidadeDashboard";
import type { FinalAnoLinha } from "@/components/FinalAnoGrade";
import { notFound } from "next/navigation";

export const revalidate = 0;

export default async function UnidadePage({ params }: { params: { id: string } }) {
  const acesso = await obterAcesso();
  if (!acesso) redirect("/login");

  const supabase = criarClienteServidor();
  if (!podeVerUnidade(acesso, params.id)) redirect("/");

  const { data: unidade } = await supabase.from("unidades").select("*").eq("id", params.id).single();
  if (!unidade) return notFound();

  const [horarios, dias, treinadores, finalAno] = await Promise.all([
    supabase.from("escala_horarios").select("*").eq("unidade_id", params.id).order("ordem"),
    supabase.from("calendario_dias").select("*").eq("unidade_id", params.id).order("ordem"),
    supabase.from("treinadores").select("*").eq("unidade_id", params.id).eq("ativo", true).order("nome"),
    supabase.from("final_ano_horarios").select("*").eq("unidade_id", params.id).order("ordem"),
  ]);

  return (
    <UnidadeDashboard
      unidade={unidade}
      horarios={horarios.data || []}
      dias={dias.data || []}
      treinadores={treinadores.data || []}
      finalAno={(finalAno.data as FinalAnoLinha[]) || []}
    />
  );
}
