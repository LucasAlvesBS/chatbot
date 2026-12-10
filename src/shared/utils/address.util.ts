export function normalizeAddress(value: string): string | null {
  const address = value.trim().replace(/\s+/g, ' ');

  if (!address || address.length > 300) {
    return null;
  }

  return address;
}
