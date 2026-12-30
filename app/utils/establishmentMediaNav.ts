/**
 * Política de menu da galeria administrativa.
 * Quem acessa o cardápio também vê /admin/galeria. Super admin mantém o atalho.
 */

export const GALLERY_HREF = "/admin/galeria";
export const CARDAPIO_HREF = "/admin/cardapio";

export function canSeeGalleryNav(options: {
  canAccessCardapio: boolean;
  isSuperAdmin: boolean;
  navHrefs?: readonly string[];
}): boolean {
  if (options.isSuperAdmin) return true;
  if (options.canAccessCardapio) return true;
  return Array.isArray(options.navHrefs) && options.navHrefs.includes(CARDAPIO_HREF);
}

export function withGalleryNavLink<T extends { href: string }>(
  links: T[],
  galleryLink: T,
  visible: boolean,
): T[] {
  if (!visible) return links.filter((link) => link.href !== GALLERY_HREF);
  if (links.some((link) => link.href === GALLERY_HREF)) return links;
  const cardapioIdx = links.findIndex((link) => link.href === CARDAPIO_HREF);
  const insertAt = cardapioIdx >= 0 ? cardapioIdx + 1 : links.length;
  return [...links.slice(0, insertAt), galleryLink, ...links.slice(insertAt)];
}
