"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  BUSINESS_CARD_MATERIALS,
  type BusinessCardMaterial,
  type BusinessCardMaterialId,
} from "@/components/services/business-card-materials-data";
import { formatServicePrice } from "@/lib/format";

type MaterialPriceContextValue = {
  selected: BusinessCardMaterial;
  selectedId: BusinessCardMaterialId;
  setSelectedId: (id: BusinessCardMaterialId) => void;
  priceLabel: string;
};

const MaterialPriceContext = createContext<MaterialPriceContextValue | null>(null);

export function BusinessCardMaterialPriceProvider({ children }: { children: ReactNode }) {
  const [selectedId, setSelectedId] = useState<BusinessCardMaterialId>(
    BUSINESS_CARD_MATERIALS[0].id,
  );

  const selected =
    BUSINESS_CARD_MATERIALS.find((material) => material.id === selectedId) ??
    BUSINESS_CARD_MATERIALS[0];

  const setId = useCallback((id: BusinessCardMaterialId) => {
    setSelectedId(id);
  }, []);

  const value = useMemo(
    () => ({
      selected,
      selectedId,
      setSelectedId: setId,
      priceLabel: formatServicePrice(
        {
          priceType: "from",
          priceAmount: selected.priceAmount,
        },
        { omitFromPrefix: true },
      ),
    }),
    [selected, selectedId, setId],
  );

  return (
    <MaterialPriceContext.Provider value={value}>
      {children}
    </MaterialPriceContext.Provider>
  );
}

export function useBusinessCardMaterialPrice() {
  const context = useContext(MaterialPriceContext);
  if (!context) {
    throw new Error("useBusinessCardMaterialPrice must be used within BusinessCardMaterialPriceProvider");
  }
  return context;
}

export function BusinessCardMaterialPriceText({ className }: { className?: string }) {
  const { priceLabel } = useBusinessCardMaterialPrice();
  return <p className={className}>{priceLabel}</p>;
}
