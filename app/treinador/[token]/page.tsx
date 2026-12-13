import { redirect } from "next/navigation";
import { criarClienteServidor } from "@/lib/supabase/server";
import { obterAcesso, podeVerUnidade } from "@/lib/acesso";
import TreinadorDashboard from "@/components/TreinadorDashboard";
import { notFound } from "next/navigation";

export const revalidate = 0;

export default async function TreinadorPage({ params }: { params: { token: string } }) {
  const acesso = await obterAcesso();
  if (!acesso) redirect("/login");

  const supabase = criarClienteServidor();

  const { data: treinador } = await supabase
    .from("treinadores")
    .select("*, unidades(id, nome)")
    .eq("token", params.token)
    .single();

  if (!treinador) return notFound();
  if (!podeVerUnidade(acesso, treinador.unidade_id)) redirect("/");

  const [
    oneOnOnes,
    checklist,
    avaliacoesAula,
    scorecardAvaliacoes,
    cursos,
    combinados,
    contratos,
    npsPesquisas,
    valoresHora,
    feriasRegistros,
    contratoAdicionais,
  ] = await Promise.all([
    supabase.from("one_on_ones").select("*").eq("treinador_id", treinador.id).order("data", { ascending: false }),
    supabase.from("checklist_aulas").select("*").eq("treinador_id", treinador.id).order("data", { ascending: false }),
    supabase.from("avaliacoes_aula").select("*").eq("treinador_id", treinador.id).order("data", { ascending: false }),
    supabase.from("scorecard_avaliacoes").select("*").eq("treinador_id", treinador.id).order("data_final", { ascending: false }),
    supabase.from("cursos").select("*").eq("treinador_id", treinador.id).order("created_at", { ascending: false }),
    supabase.from("combinados").select("*").eq("treinador_id", treinador.id).order("data_combinado", { ascending: false }),
    supabase.from("contratos").select("*").eq("treinador_id", treinador.id),
    supabase.from("nps_pesquisas").select("*, nps_respostas(*)").eq("treinador_id", treinador.id).order("data", { ascending: false }),
    supabase.from("valores_hora").select("*").eq("treinador_id", treinador.id).order("vigente_desde", { ascending: false }),
    supabase.from("ferias_registros").select("*").eq("treinador_id", treinador.id).order("data_inicio", { ascending: false }),
    supabase.from("contrato_adicionais").select("*").eq("treinador_id", treinador.id).order("vigente_desde", { ascending: false }),
  ]);

  return (
    <TreinadorDashboard
      treinador={treinador}
      oneOnOnes={oneOnOnes.data || []}
      checklist={checklist.data || []}
      avaliacoesAula={avaliacoesAula.data || []}
      scorecardAvaliacoes={scorecardAvaliacoes.data || []}
      cursos={cursos.data || []}
      combinados={combinados.data || []}
      contratos={contratos.data || []}
      npsPesquisas={npsPesquisas.data || []}
      valoresHora={valoresHora.data || []}
      feriasRegistros={feriasRegistros.data || []}
      contratoAdicionais={contratoAdicionais.data || []}
    />
  );
}
