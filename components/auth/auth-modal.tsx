"use client";
import { useAuth } from "@/context/auth-context";

export function LoginModal({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const { login } = useAuth();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-900/20 p-4 backdrop-blur-md">
      <div className="w-full max-w-md rounded-2xl border border-stone-200 bg-white p-8 shadow-xl shadow-black/30 backdrop-blur-md">
        <h2 className="mb-4 font-serif text-3xl font-medium text-zinc-900">
          Iniciar Sesión
        </h2>
        <p className="mb-6 text-stone-600">
          Selecciona un rol para probar la navegación:
        </p>

        <div className="flex flex-col gap-3">
          <button
            onClick={() => {
              login("client");
              onClose();
            }}
            className="rounded-xl border border-rose-200 bg-rose-600 py-3 font-medium text-rose-50 transition-all duration-300 ease-out hover:bg-rose-500"
          >
            Entrar como Cliente
          </button>
          <button
            onClick={() => {
              login("admin");
              onClose();
            }}
            className="rounded-xl border border-stone-200 py-3 font-medium text-zinc-900 transition-all duration-300 ease-out hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
          >
            Entrar como Administrador
          </button>
          <button
            onClick={onClose}
            className="mt-4 text-sm text-stone-600 transition-all duration-300 ease-out hover:text-zinc-900"
          >
            Cancelar
          </button>
        </div>
      </div>
    </div>
  );
}
