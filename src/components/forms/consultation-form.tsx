"use client";

import { SimpleRequestForm } from "@/components/forms/simple-request-form";

interface ConsultationFormProps {
  businessTypes: string[];
}

export function ConsultationForm({ businessTypes }: ConsultationFormProps) {
  return <SimpleRequestForm variant="consultation" businessTypes={businessTypes} />;
}
