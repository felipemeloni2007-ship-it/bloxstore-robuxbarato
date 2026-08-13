import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Loader2, Mail, Lock, User as UserIcon, Phone, ArrowLeft } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import robuxAsset from "@/assets/robux.png.asset.json";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Entrar ou criar conta — BloxStore" },
      {
        name: "description",
        content:
          "Acesse sua conta BloxStore para acompanhar suas compras de Robux, VP, Diamantes e Gemas com histórico salvo.",
      },
      { property: "og:title", content: "Entrar ou criar conta — BloxStore" },
      {
        property: "og:description",
        content: "Faça login na BloxStore e veja o histórico completo dos seus pedidos.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!loading && user) navigate({ to: "/", replace: true });
  }, [user, loading, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!email.includes("@")) return setError("Informe um e-mail válido.");
    if (password.length < 8)
      return setError("A senha precisa ter ao menos 8 caracteres (use letras e números).");
    if (mode === "signup" && fullName.trim().length < 3) return setError("Informe seu nome completo.");
    if (mode === "signup" && phone.replace(/\D/g, "").length < 10)
      return setError("Informe um telefone/WhatsApp válido com DDD.");

    setBusy(true);
    try {
      if (mode === "signup") {
        const { error: signUpError } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            emailRedirectTo: window.location.origin,
            data: { full_name: fullName.trim(), phone: phone.trim() },
          },
        });
        if (signUpError) throw signUpError;
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (signInError) throw signInError;
      }
      navigate({ to: "/", replace: true });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Não foi possível continuar.";
      const lower = message.toLowerCase();
      setError(
        lower.includes("invalid login credentials")
          ? "E-mail ou senha incorretos."
          : lower.includes("already registered") || lower.includes("already been registered")
            ? "Este e-mail já possui conta. Faça login."
            : lower.includes("weak") || lower.includes("password")
              ? "Senha muito fraca. Use ao menos 8 caracteres com letras e números."
              : lower.includes("email address") && lower.includes("invalid")
                ? "E-mail inválido. Confira e tente novamente."
                : lower.includes("rate limit") || lower.includes("too many")
                  ? "Muitas tentativas. Aguarde alguns minutos e tente de novo."
                  : lower.includes("fetch") || lower.includes("network")
                    ? "Falha de conexão. Verifique sua internet e tente novamente."
                    : message,
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0910] text-gray-100 flex flex-col items-center justify-center px-4 py-10">
      <Link
        to="/"
        className="mb-6 inline-flex items-center gap-2 text-xs font-bold text-purple-300 hover:text-purple-200"
      >
        <ArrowLeft className="w-4 h-4" /> Voltar para a loja
      </Link>

      <div className="w-full max-w-md bg-[#14121c] border border-purple-900/40 rounded-3xl p-7 shadow-[0_8px_40px_rgba(124,58,237,0.18)]">
        <div className="flex items-center gap-2 mb-6">
          <div className="bg-gradient-to-tr from-purple-600 to-indigo-500 p-2.5 rounded-2xl">
            <img src={robuxAsset.url} alt="Robux" className="w-5 h-5 object-contain" />
          </div>
          <div>
            <span className="font-extrabold text-lg tracking-tight bg-gradient-to-r from-white via-purple-300 to-indigo-400 bg-clip-text text-transparent">
              BLOX<span className="text-purple-500">STORE</span>
            </span>
            <div className="text-[9px] text-purple-400 font-bold tracking-widest uppercase">
              Área do Cliente
            </div>
          </div>
        </div>

        <h1 className="text-xl font-extrabold text-white">
          {mode === "login" ? "Entrar na sua conta" : "Criar sua conta"}
        </h1>
        <p className="text-xs text-gray-400 mt-1 mb-5">
          Suas compras ficam salvas e você acompanha o status de cada pedido.
        </p>

        <form onSubmit={handleSubmit} className="space-y-3">
          {mode === "signup" && (
            <>
              <Field icon={<UserIcon className="w-4 h-4" />}>
                <input
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Nome completo"
                  maxLength={100}
                  className="w-full bg-transparent text-sm outline-none placeholder:text-gray-600"
                />
              </Field>
              <Field icon={<Phone className="w-4 h-4" />}>
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Telefone / WhatsApp (com DDD)"
                  maxLength={20}
                  className="w-full bg-transparent text-sm outline-none placeholder:text-gray-600"
                />
              </Field>
            </>
          )}

          <Field icon={<Mail className="w-4 h-4" />}>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="seu@email.com"
              maxLength={255}
              autoComplete="email"
              className="w-full bg-transparent text-sm outline-none placeholder:text-gray-600"
            />
          </Field>

          <Field icon={<Lock className="w-4 h-4" />}>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Senha (mín. 8 caracteres)"
              maxLength={72}
              autoComplete={mode === "login" ? "current-password" : "new-password"}
              className="w-full bg-transparent text-sm outline-none placeholder:text-gray-600"
            />
          </Field>

          {error && (
            <p className="text-[11px] font-semibold text-red-400 bg-red-950/40 border border-red-900/40 rounded-xl px-3 py-2">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={busy}
            className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 disabled:opacity-60 text-white font-bold py-3 rounded-xl text-sm flex items-center justify-center gap-2"
          >
            {busy && <Loader2 className="w-4 h-4 animate-spin" />}
            {mode === "login" ? "Entrar" : "Criar conta"}
          </button>
        </form>

        <button
          type="button"
          onClick={() => {
            setMode(mode === "login" ? "signup" : "login");
            setError("");
          }}
          className="w-full mt-4 text-xs text-gray-400 hover:text-purple-300"
        >
          {mode === "login" ? (
            <>
              Não tem conta? <strong className="text-purple-400">Cadastre-se</strong>
            </>
          ) : (
            <>
              Já tem conta? <strong className="text-purple-400">Entrar</strong>
            </>
          )}
        </button>
      </div>
    </div>
  );
}

function Field({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-2 bg-[#0A0910] border border-purple-900/40 rounded-xl px-3 py-3 text-gray-200 focus-within:border-purple-600">
      <span className="text-purple-500">{icon}</span>
      {children}
    </div>
  );
}
