import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { getLoginUrl } from "@/const";
import { ArrowRight, Ticket, Zap, Shield } from "lucide-react";

export default function Home() {
  const { isAuthenticated } = useAuth();

  if (isAuthenticated) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000" />
      </div>

      <div className="relative">
        <nav className="flex items-center justify-between px-6 py-6 max-w-7xl mx-auto">
          <div className="flex items-center gap-3">
            <img
              src="https://d2xsxph8kpxj0f.cloudfront.net/310419663032340589/gfv5Qh5b3L5qweQFG4UPZz/carrera-logo_f72920f9.png"
              alt="Carrera Logo"
              className="h-10 w-auto"
            />
            <span className="text-white font-bold text-xl">Suporte Portais</span>
          </div>
          <a href={getLoginUrl()} className="text-white hover:text-blue-400 transition">
            Login
          </a>
        </nav>

        <div className="max-w-7xl mx-auto px-6 py-20">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h1 className="text-5xl md:text-6xl font-bold text-white mb-6 leading-tight">
                Gerencie seus tickets com
                <span className="bg-gradient-to-r from-blue-400 to-blue-600 bg-clip-text text-transparent"> elegância</span>
              </h1>
              <p className="text-xl text-slate-300 mb-8 leading-relaxed">
                Sistema moderno de gerenciamento de tickets com geração automática de códigos, status inteligentes e filtros poderosos. Tudo que você precisa para organizar seu suporte.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <a href={getLoginUrl()}>
                  <Button className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white text-lg px-8 py-6 gap-2">
                    Começar Agora
                    <ArrowRight className="w-5 h-5" />
                  </Button>
                </a>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6">
              <div className="bg-white bg-opacity-10 backdrop-blur-lg rounded-lg p-6 border border-white border-opacity-20 hover:bg-opacity-20 transition">
                <Ticket className="w-8 h-8 text-blue-400 mb-4" />
                <h3 className="text-white font-bold text-lg mb-2">Códigos Automáticos</h3>
                <p className="text-slate-300">Geração automática de códigos no formato TK-001, TK-002...</p>
              </div>

              <div className="bg-white bg-opacity-10 backdrop-blur-lg rounded-lg p-6 border border-white border-opacity-20 hover:bg-opacity-20 transition">
                <Zap className="w-8 h-8 text-yellow-400 mb-4" />
                <h3 className="text-white font-bold text-lg mb-2">Status Inteligentes</h3>
                <p className="text-slate-300">Controle total com status: Não visualizado, Em andamento, Concluído</p>
              </div>

              <div className="bg-white bg-opacity-10 backdrop-blur-lg rounded-lg p-6 border border-white border-opacity-20 hover:bg-opacity-20 transition">
                <Shield className="w-8 h-8 text-green-400 mb-4" />
                <h3 className="text-white font-bold text-lg mb-2">Seguro e Confiável</h3>
                <p className="text-slate-300">Seus dados salvos com segurança em nosso banco de dados</p>
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-6 py-12 border-t border-white border-opacity-10">
          <div className="text-center">
            <p className="text-slate-400 mb-4">Desenvolvido com ❤️ para o Grupo Carrera</p>
            <p className="text-slate-500 text-sm">© 2026 Suporte Portais. Todos os direitos reservados.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
