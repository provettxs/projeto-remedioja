import * as Battery from "expo-battery";
import { useEffect, useState } from "react";

export const useBateria = () => {
  const [nivelBateria, setNivelBateria] = useState<number>(0);
  const [estaCarregando, setEstaCarregando] = useState(false);

  const isLow = nivelBateria <= 20 && !estaCarregando;

  useEffect(() => {
    let levelSubscription: Battery.Subscription;
    let stateSubscription: Battery.Subscription;
    const configurarBateria = async () => {
      const nivel = await Battery.getBatteryLevelAsync();
      const status = await Battery.getBatteryStateAsync();
      setNivelBateria(Math.round(nivel * 100));
      setEstaCarregando(status === Battery.BatteryState.CHARGING);

      levelSubscription = Battery.addBatteryLevelListener(
        ({ batteryLevel }) => {
          setNivelBateria(Math.round(batteryLevel * 100));
        },
      );

      stateSubscription = Battery.addBatteryStateListener(
        ({ batteryState }) => {
          setEstaCarregando(batteryState === Battery.BatteryState.CHARGING);
        },
      );
    };
    configurarBateria();
    return () => {
      levelSubscription?.remove();
      stateSubscription?.remove();
    };
  }, []);

  return { nivelBateria, estaCarregando, isLow };
};
