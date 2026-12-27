/** En el plan gratis de Sanity la escuela también entra como administradora. Quien hace la web entra con GitHub: solo a esa cuenta se le enseña el modo avanzado. */
export const esJefe = (u?: { provider?: string; roles?: { name: string }[] } | null) => u?.provider === 'github' && !!u.roles?.some((r) => r.name === 'administrator')
