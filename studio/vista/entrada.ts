// Las pantallas para entrar son de Sanity: solo están en inglés y no deja cambiarlas. Aquí se ponen en español según aparecen; el dibujo está en vista.css, en «La entrada».
// Si Sanity cambia una frase, esa frase sale en inglés y no se rompe nada.
const DICE: Record<string, string> = {
  'Choose login provider': 'Entra en tu panel', 'Last used': 'Como la última vez', OR: 'O si no',
  'Request access': 'Pedir permiso', 'Your account': 'Esta cuenta', 'doesn’t have access to this content.': 'no puede entrar en el panel.', 'Your account doesn’t have access to this content.': 'Esta cuenta no puede entrar en el panel.',
  'Send a request to the project admin(s).': 'Pide permiso y le llega a quien os lleva la web.', 'Message (optional)': 'Mensaje, si quieres', Message: 'Mensaje',
  'Wrong account?': '¿Te has equivocado de cuenta?', 'Sign out': 'Entrar con otra', 'Try again': 'Probar otra vez',
  'Not authorized': 'Esta cuenta no puede entrar', 'You are not authorized to access this studio. Please contact someone with access to invite you to this project.': 'Habla con quien os lleva la web para que te dé permiso.',
  'If you think this is an error, verify that you are signed in with the correct account. You are currently signed in as': 'Mira si te has equivocado de cuenta. Has entrado con', 'through Sanity': 'y contraseña',
  'Access request sent': 'Permiso pedido', 'Your request has been sent. You will receive a notification if access is approved.': 'Te llega un aviso cuando te lo den.', 'Your request to access this content is pending approval.': 'Ya lo has pedido. Falta que te lo den.',
  'Access request declined': 'No te han dado permiso', 'Your request to access this content has been declined.': 'Habla con quien os lleva la web.', 'Your previous request has expired. You may request access again below.': 'Lo que pediste ha caducado. Puedes pedirlo otra vez aquí.',
  'Access request couldn’t be sent': 'No se ha podido pedir', 'There was a problem submitting your request. Please try again.': 'Algo ha fallado. Vuelve a probar.', 'You’ve reached the limit for access requests across all projects. Please wait before submitting more requests, or contact an admin.': 'Lo has pedido demasiadas veces. Espera un rato o habla con quien os lleva la web.',
  'Access request unavailable': 'Ahora no se puede pedir', 'We couldn’t check whether access can be requested. Please try again later.': 'Vuelve a probar dentro de un rato.',
  'You’re already a member': 'Ya tienes permiso', 'Your account is already a member, but it may not have access to this content. Check that you’re using the right account, or contact an administrator for help.': 'Si no te deja entrar, habla con quien os lleva la web.',
}
const di = (t: string | null) => { const k = t?.trim() ?? ''; return Object.hasOwn(DICE, k) ? t!.replace(k, () => DICE[k]) : null }
function pon(n: Node) {
  const w = document.createTreeWalker(n, NodeFilter.SHOW_TEXT)
  for (let t: Node | null = n.nodeType === 3 ? n : w.nextNode(); t; t = w.nextNode()) { const es = di(t.nodeValue); if (es) t.nodeValue = es }
  if (n instanceof Element) for (const e of [n, ...n.querySelectorAll('textarea')]) for (const a of ['placeholder', 'aria-label']) { const es = di(e.getAttribute(a)); if (es) e.setAttribute(a, es) }
}
if (typeof MutationObserver === 'function' && globalThis.document?.body) { pon(document.body); new MutationObserver((l) => { for (const m of l) m.addedNodes.forEach(pon) }).observe(document.body, { childList: true, subtree: true }) }
export {}
