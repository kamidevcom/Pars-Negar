/**
 * Online checkout / payment gateway is off until Zarinpal (or another provider)
 * is connected. Set NEXT_PUBLIC_ONLINE_CHECKOUT_ENABLED=true to re-enable.
 */
export function isOnlineCheckoutEnabled() {
  return process.env.NEXT_PUBLIC_ONLINE_CHECKOUT_ENABLED === "true";
}
