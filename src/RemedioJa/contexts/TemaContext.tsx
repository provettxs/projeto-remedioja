import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { useColorScheme } from "react-native";

const TEMA_KEY = "@config_tema_escuro";
const FONTE_KEY = "@config_tamanho_fonte";

export type TamanhoFonte = "pequeno" | "normal" | "grande" | "muito_grande";

export const coresClaro = {
  fundo: "#F5F7FA",
  fundoCard: "#FFFFFF",
  fundoInput: "#FAFBFC",
  primaria: "#004080",
  secundaria: "#0081c9",
  texto: "#222222",
  textoSub: "#666666",
  textoMuted: "#999999",
  borda: "#E0E4EC",
  bordaInput: "#E0E4EC",
  headerBg: "#FFFFFF",
  headerBorda: "#E8ECF2",
  separador: "#F0F2F5",
  badgeFundo: "#E8F4FD",
};

export const coresEscuro = {
  fundo: "#0D1117",
  fundoCard: "#161B22",
  fundoInput: "#21262D",
  primaria: "#58A6FF",
  secundaria: "#79C0FF",
  texto: "#E6EDF3",
  textoSub: "#8B949E",
  textoMuted: "#6E7681",
  borda: "#30363D",
  bordaInput: "#30363D",
  headerBg: "#161B22",
  headerBorda: "#21262D",
  separador: "#21262D",
  badgeFundo: "#1C2D3F",
};

type Cores = typeof coresClaro;

export const ESCALA_FONTE: Record<TamanhoFonte, number> = {
  pequeno: 0.85,
  normal: 1,
  grande: 1.2,
  muito_grande: 1.45,
};

interface TemaContexto {
  escuro: boolean;
  cores: Cores;
  alternarTema: () => void;
  tamanhoFonte: TamanhoFonte;
  escalaFonte: number;
  setTamanhoFonte: (t: TamanhoFonte) => void;
}

const TemaContexto = createContext<TemaContexto>({
  escuro: false,
  cores: coresClaro,
  alternarTema: () => {},
  tamanhoFonte: "normal",
  escalaFonte: 1,
  setTamanhoFonte: () => {},
});

export function TemaProvider({ children }: { children: React.ReactNode }) {
  const esquemaSistema = useColorScheme();
  const [escuro, setEscuro] = useState(esquemaSistema === "dark");
  const [tamanhoFonte, setTamanhoFonteState] = useState<TamanhoFonte>("normal");

  useEffect(() => {
    AsyncStorage.getItem(TEMA_KEY).then((val) => {
      if (val !== null) setEscuro(val === "true");
    });
    AsyncStorage.getItem(FONTE_KEY).then((val) => {
      if (val) setTamanhoFonteState(val as TamanhoFonte);
    });
  }, []);

  const alternarTema = useCallback(() => {
    setEscuro((prev) => {
      const novo = !prev;
      AsyncStorage.setItem(TEMA_KEY, String(novo));
      return novo;
    });
  }, []);

  const setTamanhoFonte = useCallback((t: TamanhoFonte) => {
    setTamanhoFonteState(t);
    AsyncStorage.setItem(FONTE_KEY, t);
  }, []);

  return (
    <TemaContexto.Provider value={{
      escuro,
      cores: escuro ? coresEscuro : coresClaro,
      alternarTema,
      tamanhoFonte,
      escalaFonte: ESCALA_FONTE[tamanhoFonte],
      setTamanhoFonte,
    }}>
      {children}
    </TemaContexto.Provider>
  );
}

export function useTema() {
  return useContext(TemaContexto);
}
