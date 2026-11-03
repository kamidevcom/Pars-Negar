"use client";

import { RadioGroupField, TextField } from "@/components/forms/fields";
import { preferredContactLabels } from "@/data/site-config";
import type { MessageChannel, PreferredContactMethod } from "@/lib/types";
import { messageChannels } from "@/lib/validation";
import { cn } from "@/lib/utils";

export const contactMethodOptions = [
  { value: "phone", label: preferredContactLabels.phone },
  { value: "message", label: preferredContactLabels.message },
];

export const DEFAULT_MESSAGE_CHANNEL: MessageChannel = "sms";

interface ContactPreferenceFieldsProps {
  idPrefix: string;
  name: string;
  contactValue: string;
  preferredContact: PreferredContactMethod;
  messageChannel: MessageChannel;
  errors?: {
    name?: string;
    contactValue?: string;
    messageChannel?: string;
  };
  onNameChange: (value: string) => void;
  onContactValueChange: (value: string) => void;
  onPreferredContactChange: (value: PreferredContactMethod) => void;
  onMessageChannelChange: (value: MessageChannel) => void;
  nameFieldClassName?: string;
  showName?: boolean;
  showContactValue?: boolean;
}

export function ContactPreferenceFields({
  idPrefix,
  name,
  contactValue,
  preferredContact,
  messageChannel,
  errors = {},
  onNameChange,
  onContactValueChange,
  onPreferredContactChange,
  onMessageChannelChange,
  nameFieldClassName,
  showName = true,
  showContactValue = true,
}: ContactPreferenceFieldsProps) {
  return (
    <div className="flex flex-col gap-5">
      {showName ? (
        <TextField
          id={`${idPrefix}-name`}
          label="نام و نام خانوادگی"
          required
          autoComplete="name"
          className={nameFieldClassName}
          value={name}
          error={errors.name}
          onChange={(event) => onNameChange(event.target.value)}
        />
      ) : null}

      <div className="flex flex-col gap-2.5">
        <RadioGroupField
          legend="روش تماس ترجیحی"
          name={`${idPrefix}-preferred-contact`}
          required
          options={contactMethodOptions}
          value={preferredContact}
          onChange={(value) => onPreferredContactChange(value as PreferredContactMethod)}
        />

        {preferredContact === "message" ? (
          <div
            id={`${idPrefix}-messageChannel`}
            role="group"
            aria-label="پیام‌رسان ترجیحی"
            aria-describedby={errors.messageChannel ? `${idPrefix}-messageChannel-error` : undefined}
            className="flex flex-wrap gap-2"
          >
            {messageChannels.map((channel) => {
              const selected = messageChannel === channel.value;
              return (
                <button
                  key={channel.value}
                  type="button"
                  aria-pressed={selected}
                  aria-label={channel.label}
                  onClick={() => onMessageChannelChange(channel.value)}
                  className={cn(
                    "inline-flex min-w-22 flex-col items-center gap-1.5 rounded-xl border px-3 py-2.5 text-xs font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40",
                    selected
                      ? "border-primary bg-primary-soft text-primary shadow-sm"
                      : "border-border-strong bg-white text-secondary-foreground hover:border-primary/50",
                  )}
                >
                  <MessageChannelIcon channel={channel.value} />
                  {channel.label}
                </button>
              );
            })}
          </div>
        ) : null}

        {errors.messageChannel ? (
          <p id={`${idPrefix}-messageChannel-error`} role="alert" className="text-xs font-medium leading-6 text-danger">
            {errors.messageChannel}
          </p>
        ) : null}
      </div>

      {showContactValue ? (
        <TextField
          id={`${idPrefix}-contactValue`}
          label="شماره تماس"
          required
          dir="rtl"
          inputMode="tel"
          autoComplete="tel"
          placeholder="۰۹۱۲۳۴۵۶۷۸۹"
          value={contactValue}
          error={errors.contactValue}
          onChange={(event) => onContactValueChange(event.target.value)}
        />
      ) : null}
    </div>
  );
}

export function formatPreferredContactLabel(
  preferredContact: PreferredContactMethod,
  messageChannel?: MessageChannel | "",
) {
  if (preferredContact === "message" && messageChannel) {
    const channel = messageChannels.find((item) => item.value === messageChannel);
    return `${preferredContactLabels.message} — ${channel?.label ?? messageChannel}`;
  }
  return preferredContactLabels[preferredContact] ?? preferredContact;
}

function MessageChannelIcon({ channel }: { channel: MessageChannel }) {
  const common = "size-5";
  switch (channel) {
    case "sms":
      return (
        <svg className={common} viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v7A2.5 2.5 0 0 1 17.5 16H10l-4 3.2V16H6.5A2.5 2.5 0 0 1 4 13.5v-7Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M8 9h8M8 12h5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case "telegram":
      return (
        <svg className={common} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M21.5 4.4 3.7 11.2c-1.2.45-1.18 1.15-.22 1.45l4.55 1.42 1.75 5.35c.22.67.39.9.9.9.5 0 .72-.23 1-.58l2.35-2.55 4.88 3.6c.9.5 1.55.24 1.78-.83L22.9 5.7c.3-1.2-.43-1.72-1.4-1.3Z" />
        </svg>
      );
    case "whatsapp":
      return (
        <svg className={common} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12.04 2a9.9 9.9 0 0 0-8.5 14.9L2 22l5.25-1.38A9.94 9.94 0 1 0 12.04 2Zm0 1.8a8.12 8.12 0 0 1 6.84 12.5 8.1 8.1 0 0 1-7.12 2.9 8.07 8.07 0 0 1-3.86-1l-.28-.16-3.12.82.83-3.04-.18-.3a8.1 8.1 0 0 1 7.0-11.72Zm4.66 10.9c-.08.22-.45.42-.94.47-.32.03-.73.06-1.2-.08-.28-.08-.64-.19-1.1-.37-1.93-.74-3.19-2.47-3.29-2.58-.1-.12-.82-1.1-.82-2.1 0-1 .52-1.49.7-1.7.18-.2.4-.25.53-.25h.39c.12 0 .29-.05.45.34.17.41.57 1.4.62 1.5.05.1.08.22.02.35-.07.14-.1.22-.2.34-.1.12-.21.26-.3.35-.1.1-.2.2-.09.4.12.2.52.86 1.12 1.39.77.69 1.42.9 1.62 1 .2.1.32.08.44-.05.12-.12.5-.58.64-.78.13-.2.27-.16.45-.1.18.07 1.15.54 1.35.64.2.1.33.15.38.23.05.08.05.47-.03.69Z" />
        </svg>
      );
    case "eitaa":
      return (
        <svg className={common} viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.8" />
          <path d="M8.2 14.8c1.1 1.3 2.4 1.9 3.8 1.9 2.6 0 4.6-1.8 4.6-4.5S14.6 7.7 12 7.7c-1.5 0-2.8.6-3.7 1.7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="12" cy="12" r="1.3" fill="currentColor" />
        </svg>
      );
    case "bale":
      return (
        <svg className={common} viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M7 4.8h6.2c2.9 0 5 1.9 5 4.6 0 1.9-1.1 3.4-2.8 4.1L18.8 19h-2.5l-2.9-4.8H9.2V19H7V4.8Zm2.2 2.1v5.2h3.8c1.7 0 2.8-1 2.8-2.6s-1.1-2.6-2.8-2.6H9.2Z" fill="currentColor" />
        </svg>
      );
    default:
      return null;
  }
}
