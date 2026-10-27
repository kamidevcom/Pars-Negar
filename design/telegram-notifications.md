# Telegram request notifications

After a form submission is saved successfully in PostgreSQL, the server sends the submitted fields and tracking reference to the configured Telegram chat. Telegram delivery is best-effort: a Telegram outage does not undo the database write or mark the form as failed. Notification errors are logged without form contents or credentials.

Configure these **server-only** environment variables in both the local development environment and production hosting:

- `TELEGRAM_BOT_TOKEN`: token from the bot created through Telegram's BotFather.
- `TELEGRAM_CHAT_ID`: the private chat or group ID that should receive new requests.

Start a private chat with the bot and send `/start` before enabling notifications. For a group, add the bot and send a message there. Keep the token private; do not expose it through `NEXT_PUBLIC_*` variables or commit it. Restart the application after changing environment variables.

With either variable missing, form submission continues to work but no Telegram notification is sent. The notification message is plain text and excludes the consent and honeypot fields.
