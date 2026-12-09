// Capa de acceso al backend .NET para autenticación.
// Recomendación: que la API emita el JWT (UserId, CompanyId, Role) en una cookie httpOnly,
// así el token no queda expuesto a JavaScript. Por eso usamos credentials: "include".

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "";
const MOCK = process.env.NEXT_PUBLIC_MOCK_AUTH === "true";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function post<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const data = await res.json().catch(() => null);
    throw new Error(data?.message ?? "No pudimos completar la solicitud. Intenta de nuevo.");
  }
  return res.json() as Promise<T>;
}

export type LoginInput = { email: string; password: string };
export type RegisterInput = { fullName: string; companyName: string; email: string; password: string };

export async function login(input: LoginInput) {
  if (MOCK) return sleep(700);
  return post("/auth/login", input);
}

// El registro crea la empresa (tenant) y al usuario como Owner.
export async function register(input: RegisterInput) {
  if (MOCK) return sleep(900);
  return post("/auth/register", input);
}
