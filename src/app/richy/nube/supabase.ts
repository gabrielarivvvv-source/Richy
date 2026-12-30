// Conexión con Supabase (cuentas de usuario y datos en la nube).
// Las llaves NO van en el código: se leen de variables de entorno
// (archivo .env en tu compu, o "Secrets" en GitHub para la versión publicada).
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

// Si todavía no hay llaves, la app sigue funcionando sin cuentas (todo en el celular).
export const supabase: SupabaseClient | null = url && anonKey ? createClient(url, anonKey) : null;
export const nubeActiva = supabase !== null;

function traducir(msg: string): string {
  const m = msg.toLowerCase();
  if (m.includes("already registered") || m.includes("already exists")) return "Ese correo ya tiene una cuenta. Prueba iniciar sesión.";
  if (m.includes("invalid login")) return "Correo o contraseña incorrectos.";
  if (m.includes("password")) return "La contraseña debe tener al menos 6 caracteres.";
  if (m.includes("email") && m.includes("invalid")) return "Ese correo no parece válido.";
  if (m.includes("not confirmed")) return "Revisa tu correo y confirma tu cuenta primero.";
  if (m.includes("rate limit")) return "Demasiados intentos. Espera unos minutos.";
  if (m.includes("fetch") || m.includes("network")) return "No hay conexión. Revisa tu internet.";
  return "Algo salió mal. Intenta de nuevo.";
}

export type Resultado = { ok: true; confirmar?: boolean } | { ok: false; error: string };

export async function crearCuenta(email: string, password: string, nombre: string): Promise<Resultado> {
  if (!supabase) return { ok: true };
  const { data, error } = await supabase.auth.signUp({ email, password, options: { data: { nombre } } });
  if (error) return { ok: false, error: traducir(error.message) };
  return { ok: true, confirmar: !data.session };
}

export async function iniciarSesion(email: string, password: string): Promise<Resultado> {
  if (!supabase) return { ok: false, error: "Las cuentas todavía no están activadas." };
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { ok: false, error: traducir(error.message) };
  return { ok: true };
}

export async function cerrarSesion() {
  if (supabase) await supabase.auth.signOut();
}
