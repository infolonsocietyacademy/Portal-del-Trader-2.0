// Adapter for a future Supabase Auth client. No backend is configured here.
export const AUTH_PENDING = 'El acceso real aún no está activado. Por ahora puedes explorar la demo.';
export function validateAuth(mode, values) {
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email?.trim() || '')) return 'Escribe un correo electrónico válido.';
  if (mode === 'recover') return '';
  if (mode === 'signup' && (values.name?.trim().length || 0) < 3) return 'Escribe tu nombre y apellido.';
  if (!values.password || (mode === 'signup' && values.password.length < 8)) return mode === 'signup' ? 'Usa una contraseña de al menos 8 caracteres.' : 'Escribe tu contraseña.';
  if (mode === 'signup' && values.password !== values.confirm) return 'Las contraseñas no coinciden.';
  return '';
}
export function createAuthActions(client, redirectTo) {
  return async (mode, values) => {
    if (!client) throw new Error(AUTH_PENDING);
    const invalid = validateAuth(mode, values);
    if (invalid) throw new Error(invalid);
    const email = values.email.trim();
    if (mode === 'login') return client.auth.signInWithPassword({email, password: values.password});
    if (mode === 'signup') return client.auth.signUp({email, password: values.password, options: {emailRedirectTo: redirectTo, data: {full_name: values.name.trim()}}});
    if (mode === 'recover') return client.auth.resetPasswordForEmail(email, {redirectTo});
    throw new Error('Opción de acceso no válida.');
  };
}
