import { useState } from 'react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Card } from '../ui/card';
import { toast } from 'sonner@2.0.3';
import { CustomerData } from '../CustomerAnalysis';
import { User, AlertCircle, Clock } from 'lucide-react';
import { checkCPFBlock, formatHoursRemaining } from '../../utils/cpfBlocker';
import { Alert, AlertDescription, AlertTitle } from '../ui/alert';

interface PersonalInfoProps {
  onSubmit: (data: CustomerData) => void;
}

export function PersonalInfo({ onSubmit }: PersonalInfoProps) {
  const [formData, setFormData] = useState({
    fullName: '',
    cpf: '',
    birthDate: '',
    address: '',
  });
  const [cpfBlockInfo, setCpfBlockInfo] = useState<{ blocked: boolean; hoursRemaining?: number } | null>(null);
  const [ageError, setAgeError] = useState(false);

  const calculateAge = (birthDate: string): number => {
    const today = new Date();
    const birth = new Date(birthDate);
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    
    return age;
  };

  const formatCPF = (value: string) => {
    const numbers = value.replace(/\D/g, '');
    return numbers
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d{1,2})/, '$1-$2')
      .replace(/(-\d{2})\d+?$/, '$1');
  };

  const handleCPFChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatCPF(e.target.value);
    setFormData({ ...formData, cpf: formatted });
    setCpfBlockInfo(null); // Resetar aviso ao mudar CPF
  };

  const handleBirthDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newBirthDate = e.target.value;
    setFormData({ ...formData, birthDate: newBirthDate });
    
    // Verificar idade ao mudar data
    if (newBirthDate) {
      const age = calculateAge(newBirthDate);
      setAgeError(age < 21);
    } else {
      setAgeError(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.fullName || !formData.cpf || !formData.birthDate || !formData.address) {
      toast.error('Preencha todos os campos');
      return;
    }

    const age = calculateAge(formData.birthDate);
    
    // QUESTÃO ELIMINATÓRIA: Verificar idade mínima
    if (age < 21) {
      toast.error('Cliente deve ter no mínimo 21 anos para locação');
      setAgeError(true);
      return;
    }

    // Verificar se CPF está bloqueado
    const blockStatus = checkCPFBlock(formData.cpf);
    if (blockStatus.blocked && blockStatus.hoursRemaining) {
      setCpfBlockInfo(blockStatus);
      toast.error(`CPF bloqueado. Tente novamente em ${formatHoursRemaining(blockStatus.hoursRemaining)}`);
      return;
    }
    
    onSubmit({
      ...formData,
      age,
    });
  };

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      {/* Age Error Alert */}
      {ageError && (
        <Alert className="border-red-200 bg-red-50">
          <AlertCircle className="h-4 w-4 text-red-600" />
          <AlertTitle className="text-red-900">Requisito Eliminatório</AlertTitle>
          <AlertDescription className="text-red-800">
            Cliente deve ter no mínimo <strong>21 anos</strong> para ser aprovado na análise de locação.
          </AlertDescription>
        </Alert>
      )}

      {/* CPF Block Alert */}
      {cpfBlockInfo && cpfBlockInfo.blocked && cpfBlockInfo.hoursRemaining && (
        <Alert className="border-amber-200 bg-amber-50">
          <Clock className="h-4 w-4 text-amber-600" />
          <AlertTitle className="text-amber-900">CPF Bloqueado Temporariamente</AlertTitle>
          <AlertDescription className="text-amber-800">
            Este CPF já foi analisado recentemente. Nova análise disponível em{' '}
            <strong>{formatHoursRemaining(cpfBlockInfo.hoursRemaining)}</strong>.
          </AlertDescription>
        </Alert>
      )}

      <Card className="p-8 bg-white rounded-2xl shadow-sm border border-gray-200">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
              <User className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <h2 className="text-2xl text-gray-900">Dados do Cliente</h2>
              <p className="text-sm text-gray-500">Preencha as informações pessoais</p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="fullName">Nome Completo</Label>
            <Input
              id="fullName"
              type="text"
              value={formData.fullName}
              onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
              placeholder="Digite o nome completo"
              className="h-12"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="cpf">CPF</Label>
            <Input
              id="cpf"
              type="text"
              value={formData.cpf}
              onChange={handleCPFChange}
              placeholder="000.000.000-00"
              maxLength={14}
              className="h-12"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="birthDate">Data de Nascimento</Label>
            <Input
              id="birthDate"
              type="date"
              value={formData.birthDate}
              onChange={handleBirthDateChange}
              className={`h-12 ${ageError ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : ''}`}
            />
            {formData.birthDate && (
              <p className={`text-sm ${ageError ? 'text-red-600' : 'text-gray-500'}`}>
                Idade: {calculateAge(formData.birthDate)} anos
                {ageError && ' - Idade mínima: 21 anos'}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="address">Endereço Completo</Label>
            <Input
              id="address"
              type="text"
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              placeholder="Rua, número, bairro, cidade - UF"
              className="h-12"
            />
          </div>

          <Button type="submit" className="w-full h-12 bg-blue-600 hover:bg-blue-700 mt-8">
            Continuar
          </Button>
        </form>
      </Card>
    </div>
  );
}
