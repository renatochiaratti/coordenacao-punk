"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import type { CalendarioDia } from "@/lib/types";

const MESES = [
  "JANEIRO",
  "FEVEREIRO",
  "MARÇO",
  "ABRIL",
  "MAIO",
  "JUNHO",
  "JULHO",
  "AGOSTO",
  "SETEMBRO",
  "OUTUBRO",
  "NOVEMBRO",
  "DEZEMBRO",
];

// Só duas cores: azul (dia normal) e vermelho (feriado)
const COR: Record<string, string> = {
  azul: "#3b82f6",
  vermelho: "#ef4444",
};
const CICLO = ["azul", "vermelho", ""];

function proximaCor(atual: string) {
  const idx = CICLO.indexOf(atual || "");
  return CICLO[(idx + 1) % CICLO.length];
}

function corValida(cor: string) {
  return COR[cor] ? cor : "";
}

function mesDe(dia: string): number | null {
  const m = (dia || "").match(/^\s*(\d{1,2})\s*\/\s*(\d{1,2})/);
  if (!m) return null;
  const mes = parseInt(m[2], 10) - 1;
  return mes >= 0 && mes <= 11 ? mes : null;
}

function vazio(d: CalendarioDia) {
  return ![d.dia, d.sabado_feriado, d.professor1, d.professor2].some((v) => (v || "").trim() !== "");
}

type Grupo = { chave: string; titulo: string; ids: string[] };

function agrupar(dias: CalendarioDia[]) {
  const grupos: Grupo[] = [];
  const semMes: string[] = [];
  const livres: string[] = [];

  for (const d of dias) {
    if (vazio(d)) {
      livres.push(d.id);
      continue;
    }
    const mes = mesDe(d.dia);
    if (mes === null) {
      semMes.push(d.id);
      continue;
    }
    const chave = String(mes);
    let g = grupos.find((x) => x.chave === chave);
    if (!g) {
      g = { chave, titulo: MESES[mes], ids: [] };
      grupos.push(g);
    }
    g.ids.push(d.id);
  }

  if (semMes.length > 0) grupos.push({ chave: "sem", titulo: "SEM DATA", ids: semMes });
  return { grupos, livres };
}

const campo: React.CSSProperties = {
  width: "100%",
  minWidth: 0,
  padding: "7px 9px",
  background: "#16171a",
  border: "1px solid rgba(255,255,255,0.08)",
  borderRadius: 8,
  color: "#f2f2f0",
  fontSize: 13,
  colorScheme: "dark",
};

export default function CalendarioMeses({
  dias,
  editavel,
}: {
  dias: CalendarioDia[];
  editavel: boolean;
}) {
  const [lista, setLista] = useState(dias);
  // O agrupamento é feito uma vez só, pra linha não "pular" de lugar enquanto você digita
  const [{ grupos, livres }] = useState(() => agrupar(dias));

  const porId = new Map(lista.map((d) => [d.id, d]));

  async function atualizar(id: string, campoNome: "dia" | "sabado_feriado" | "professor1" | "professor2", valor: string) {
    setLista((prev) => prev.map((d) => (d.id === id ? { ...d, [campoNome]: valor } : d)));
    await supabase.from("calendario_dias").update({ [campoNome]: valor }).eq("id", id);
  }

  async function trocarCor(item: CalendarioDia) {
    const cor = proximaCor(corValida(item.cor_dia));
    setLista((prev) => prev.map((d) => (d.id === item.id ? { ...d, cor_dia: cor, cor_feriado: cor } : d)));
    await supabase.from("calendario_dias").update({ cor_dia: cor, cor_feriado: cor }).eq("id", item.id);
  }

  function linhaEditavel(d: CalendarioDia) {
    const cor = corValida(d.cor_dia);
    const corHex = cor ? COR[cor] : "rgba(255,255,255,0.18)";
    return (
      <div
        key={d.id}
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 6,
          padding: "8px 0",
          borderTop: "1px solid rgba(255,255,255,0.06)",
        }}
      >
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <button
            onClick={() => trocarCor(d)}
            aria-label="Trocar cor"
            style={{
              width: 26,
              height: 26,
              borderRadius: 999,
              flexShrink: 0,
              cursor: "pointer",
              background: cor ? corHex : "transparent",
              border: `2px solid ${corHex}`,
            }}
          />
          <input
            type="text"
            defaultValue={d.dia}
            placeholder="dd/mm"
            onBlur={(e) => atualizar(d.id, "dia", e.target.value)}
            style={{ ...campo, width: 84, flexShrink: 0, fontWeight: 700, color: cor ? corHex : "#f2f2f0" }}
          />
          <input
            type="text"
            defaultValue={d.sabado_feriado}
            placeholder="Sábado / Feriado"
            onBlur={(e) => atualizar(d.id, "sabado_feriado", e.target.value)}
            style={{ ...campo, flex: 1 }}
          />
        </div>
        <div style={{ display: "flex", gap: 8, paddingLeft: 34 }}>
          <input
            type="text"
            defaultValue={d.professor1}
            placeholder="Professor 1"
            onBlur={(e) => atualizar(d.id, "professor1", e.target.value)}
            style={campo}
          />
          <input
            type="text"
            defaultValue={d.professor2}
            placeholder="Professor 2"
            onBlur={(e) => atualizar(d.id, "professor2", e.target.value)}
            style={campo}
          />
        </div>
      </div>
    );
  }

  function linhaLeitura(d: CalendarioDia) {
    const cor = corValida(d.cor_dia);
    const corHex = cor ? COR[cor] : "rgba(255,255,255,0.18)";
    const profs = [d.professor1, d.professor2].map((p) => (p || "").trim()).filter(Boolean).join("  ·  ");
    return (
      <div
        key={d.id}
        style={{
          display: "flex",
          gap: 10,
          alignItems: "flex-start",
          padding: "8px 0",
          borderTop: "1px solid rgba(255,255,255,0.06)",
        }}
      >
        <span
          style={{
            width: 10,
            height: 10,
            borderRadius: 999,
            marginTop: 5,
            flexShrink: 0,
            background: cor ? corHex : "transparent",
            border: `2px solid ${corHex}`,
          }}
        />
        <div style={{ minWidth: 0 }}>
          <div style={{ fontSize: 14 }}>
            <span style={{ fontWeight: 800, color: cor ? corHex : "#f2f2f0" }}>{d.dia}</span>
            {d.sabado_feriado.trim() && (
              <span style={{ color: "#9a9a9f", marginLeft: 8 }}>{d.sabado_feriado.trim()}</span>
            )}
          </div>
          {profs && <div style={{ fontSize: 13, color: "#d8d8d4", marginTop: 2 }}>{profs}</div>}
        </div>
      </div>
    );
  }

  const renderLinha = (id: string) => {
    const d = porId.get(id);
    if (!d) return null;
    return editavel ? linhaEditavel(d) : linhaLeitura(d);
  };

  return (
    <div>
      <div style={{ display: "flex", gap: 14, alignItems: "center", flexWrap: "wrap", marginBottom: 14, fontSize: 12, color: "#9a9a9f" }}>
        <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <span style={{ width: 10, height: 10, borderRadius: 999, background: COR.azul }} /> Dia normal
        </span>
        <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <span style={{ width: 10, height: 10, borderRadius: 999, background: COR.vermelho }} /> Feriado
        </span>
        {editavel && <span>· toque na bolinha pra trocar a cor</span>}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 12, alignItems: "start" }}>
        {grupos.map((g) => (
          <section key={g.chave} className="card" style={{ padding: "12px 14px" }}>
            <h3
              className="font-extrabold"
              style={{ color: "#ff6a00", fontSize: 14, letterSpacing: 1.5, margin: "0 0 4px" }}
            >
              {g.titulo}
            </h3>
            {g.ids.map(renderLinha)}
          </section>
        ))}
      </div>

      {editavel && livres.length > 0 && (
        <details className="card" style={{ padding: "12px 14px", marginTop: 12 }}>
          <summary style={{ cursor: "pointer", color: "#9a9a9f", fontSize: 13, fontWeight: 700 }}>
            + Dias livres ({livres.length}) — preencha a data aqui pra criar um novo dia
          </summary>
          <div style={{ marginTop: 6 }}>{livres.map(renderLinha)}</div>
          <p style={{ color: "#6c6c72", fontSize: 11, marginTop: 8 }}>
            Depois de preencher, o dia vai pro bloco do mês certo quando você reabrir o calendário.
          </p>
        </details>
      )}
    </div>
  );
}
