import { useMemo, useState } from "react";

export const useCalendario = () => {
  const [hoje] = useState(new Date());

  const { semana, dataFormatada } = useMemo(() => {
    const dias = [];
    const nomesDias = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
    const primeiroDiaSemana = new Date(hoje);
    primeiroDiaSemana.setDate(hoje.getDate() - hoje.getDay());
    for (let i = 0; i < 7; i++) {
      const dataTemp = new Date(primeiroDiaSemana);
      dataTemp.setDate(primeiroDiaSemana.getDate() + i);
      dias.push({
        nome: nomesDias[i],
        numero: dataTemp.getDate(),
        isHoje: dataTemp.toDateString() === hoje.toDateString(),
      });
    }
    return {
      semana: dias,
      dataFormatada: hoje.toLocaleDateString("pt-BR", {
        day: "numeric",
        month: "long",
      }),
    };
  }, [hoje]);
  return { semana, dataFormatada };
};
