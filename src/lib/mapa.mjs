// El mapa y «Cómo llegar». Con el punto exacto (lat, lng) sale ese. Si la escuela cambia la dirección en el panel, el punto se borra y Google busca la dirección nueva.
/** @param {any} k @param {string} [lang] @returns {{ punto: { lat: number, lng: number } | null, mapa: string, comoLlegar: string }} */
export function mapas(k, lang = 'es') {
  const dir = `${k.calle ?? ''}, ${k.codigoPostal ?? ''} ${k.localidad ?? ''}`, punto = typeof k.lat === 'number' && typeof k.lng === 'number' ? { lat: k.lat, lng: k.lng } : null;
  return { punto, mapa: `https://maps.google.com/maps?q=${encodeURIComponent(punto ? `${punto.lat},${punto.lng}` : dir)}&z=16&hl=${lang}&output=embed`, comoLlegar: punto && k.comoLlegarUrl ? k.comoLlegarUrl : `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(dir)}` };
}
