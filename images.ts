// The standalone document embeds these assets. The hosted site loads them on demand.
export function imageUrl(id: string) {
  const pictures = (window as Window & { pics?: Record<string, string> }).pics
  return pictures?.[id] ?? import.meta.env.BASE_URL + id + '.webp'
}
