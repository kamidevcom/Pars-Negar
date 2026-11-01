"use client";

import { createContext, useContext, type ReactNode } from "react";
import { contactConfig } from "@/data/site-config";
import type { ContactConfiguration } from "@/lib/types";

const SiteContactContext = createContext<ContactConfiguration>(contactConfig);

export function SiteContactProvider({ contact, children }: { contact: ContactConfiguration; children: ReactNode }) {
  return <SiteContactContext value={contact}>{children}</SiteContactContext>;
}

export function usePrimaryPhone() {
  return useContext(SiteContactContext).channels.find((channel) => channel.href?.startsWith("tel:"));
}
