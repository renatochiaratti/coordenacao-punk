"use client";

import { useState } from "react";
import FinalAnoGrade, { type FinalAnoLinha } from "@/components/FinalAnoGrade";
import type { CalendarioDia } from "@/lib/types";
import CalendarioMeses from "@/components/CalendarioMeses";

type Aba = "final" | "anual";

export default function CalendarioPublico({
  nomeUnidade,
  finalAno,
  dias,
}: {
  nomeUnidade: string;
  finalAno: FinalAnoLinha[];
  dias: CalendarioDia[];
}) {
  const [aba, setAba] = useState<Aba>("final");

  return (
    <div style={{ maxWidth: 900, margin: "0 auto", padding: "28px 16px 48px" }}>
      <p
        style={{
          color: "#ff6a00",
          fontSize: 11,
          fontWeight: 800,
          textTransform: "uppercase",
          letterSpacing: 1.5,
          margin: 0,
        }}
      >
        Somente visualização
      </p>
      <h1 className="font-extrabold text-2xl mt-1 mb-5">{nomeUnidade}</h1>

      <div style={{ display: "flex", gap: 8, marginBottom: 18 }}>
        {(
          [
            { id: "final", titulo: "Final do ano" },
            { id: "anual", titulo: "Calendário anual" },
          ] as { id: Aba; titulo: string }[]
        ).map((b) => (
          <button
            key={b.id}
            onClick={() => setAba(b.id)}
            className="font-bold"
            style={{
              padding: "8px 14px",
              borderRadius: 999,
              fontSize: 13,
              cursor: "pointer",
              border: aba === b.id ? "1px solid #ff6a00" : "1px solid rgba(255,255,255,0.14)",
              background: aba === b.id ? "#ff6a00" : "transparent",
              color: aba === b.id ? "#0d0d0d" : "#f2f2f0",
            }}
          >
            {b.titulo}
          </button>
        ))}
      </div>

      {aba === "final" && <FinalAnoGrade linhas={finalAno} editavel={false} />}

      {aba === "anual" && <CalendarioMeses dias={dias} editavel={false} />}
    </div>
  );
}
