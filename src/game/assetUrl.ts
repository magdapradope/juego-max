export function resolveAssetUrl(assetPath: string): string {
  if (!assetPath || /^(https?:|data:|blob:)/i.test(assetPath)) {
    return assetPath;
  }
  const clean = assetPath.replace(/^\/+/, '');
  let base = './';
  try {
    const metaEnv = (import.meta as unknown as { env?: { BASE_URL?: string } })?.env;
    if (metaEnv?.BASE_URL) {
      base = metaEnv.BASE_URL;
    }
  } catch {
    base = './';
  }
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  return `${normalizedBase}${clean}`;
}
