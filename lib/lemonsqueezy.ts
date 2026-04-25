export function getHostedCheckoutLink() {
  return process.env.NEXT_PUBLIC_STRIPE_PAYMENT_LINK;
}

export function getPublishableKey() {
  return process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;
}
