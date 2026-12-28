export type TFunction = (key: string) => string;

export function localizeError(error: unknown, t: TFunction): string {
  const message = error instanceof Error ? error.message : typeof error === "string" ? error : "";
  const code = typeof error === "object" && error !== null && "code" in error ? (error as { code?: unknown }).code : undefined;

  if (code === 4001 || /user rejected|user denied|rejected the request/i.test(message)) {
    return t("errors.txRejected");
  }
  if (/no injected wallet|no wallet found|install metamask/i.test(message)) {
    return t("errors.noWalletProvider");
  }
  if (/end time must be in the future/i.test(message)) {
    return t("errors.endTimeFuture");
  }
  if (/proposalcreated event not found/i.test(message)) {
    return t("errors.proposalEventNotFound");
  }
  if (/unexpected event/i.test(message)) {
    return t("errors.unexpectedEvent");
  }
  if (/transaction reverted|execution reverted/i.test(message)) {
    return t("errors.txReverted");
  }

  return t("errors.generic");
}
