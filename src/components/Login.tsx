import { useState } from 'react';
import { toast } from 'sonner@2.0.3';
import { LogIn } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';

interface LoginProps {
  onLogin: (vendorCode: string) => void;
}

export function Login({ onLogin }: LoginProps) {
  const [code, setCode] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (code === '1001' || code === '1002') {
      toast.success('Login realizado com sucesso!');
      onLogin(code);
    } else {
      toast.error('Código de acesso inválido');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-blue-600 to-blue-800 rounded-2xl mb-4 shadow-lg">
            <span className="text-white text-3xl">Z</span>
          </div>
          <h1 className="text-3xl text-gray-900 mb-2">Zeh Motoca</h1>
          <p className="text-gray-500">Sistema de Análise Cadastral</p>
        </div>

        {/* Login Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8">
          <div className="mb-6">
            <h2 className="text-xl text-gray-900 mb-1">Acesso do Vendedor</h2>
            <p className="text-sm text-gray-500">Digite seu código de acesso</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Input
                type="text"
                placeholder="Código de acesso"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className="h-12 text-center text-lg tracking-wider"
                maxLength={4}
              />
            </div>

            <Button type="submit" className="w-full h-12 bg-blue-600 hover:bg-blue-700">
              <LogIn className="mr-2 h-5 w-5" />
              Entrar
            </Button>
          </form>

          <div className="mt-6 pt-6 border-t border-gray-200">
            <p className="text-xs text-gray-400 text-center">
              Vendedor 1: 1001 | Vendedor 2: 1002
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
