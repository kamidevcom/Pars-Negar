"use client";

import { SimpleRequestForm } from "@/components/forms/simple-request-form";
import type { ServiceCategory } from "@/lib/types";

interface ContactFormProps {
  categories: ServiceCategory[];
}

export function ContactForm({ categories }: ContactFormProps) {
  return <SimpleRequestForm variant="contact" categories={categories} />;
}
