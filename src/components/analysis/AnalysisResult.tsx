import { useState } from 'react';
import { Button } from '../ui/button';
import { Card } from '../ui/card';
import { Analysis } from '../CustomerAnalysis';
import { CheckCircle2, XCircle, Trophy, Award, Medal, Download, FileText } from 'lucide-react';
import { motion } from 'motion/react';
import { generateVendorPDF, generateClientPDF } from '../../utils/pdfGenerator';
import { toast } from 'sonner@2.0.3';

interface AnalysisResultProps {
  analysis: Analysis;
  onNewAnalysis: () => void;
}

export function AnalysisResult({ analysis, onNewAnalysis }: AnalysisResultProps) {
  const [showSuccess, setShowSuccess] = useState(true);

  const getCategoryConfig = (category: string) => {
    switch (category) {
      case 'Diamante':
        return {
          color: 'from-blue-600 to-blue-800',
          bgColor: 'bg-blue-50',
          borderColor: 'border-blue-200',
          textColor: 'text-blue-900',
          icon: <Trophy className="h-12 w-12 text-blue-600" />,
          motorcycles: [
            'Honda Start 2025 (0KM)',
            'Honda Start 2024 (0KM)',
            'Yamaha Factor 2025 (0KM)',
            'Yamaha Factor 2024 (0KM)',
          ],
          conditions: 'Margem de negociação na entrada permitida. Boleto semanal disponível.',
        };
      case 'Ouro':
        return {
          color: 'from-yellow-500 to-yellow-700',
          bgColor: 'bg-yellow-50',
          borderColor: 'border-yellow-200',
          textColor: 'text-yellow-900',
          icon: <Award className="h-12 w-12 text-yellow-600" />,
          motorcycles: [
            'Honda Start 2024 (aprovação do vendedor para 0KM)',
            'Yamaha Factor 2025 (aprovação do vendedor para 0KM)',
            'Yamaha Factor 2024 (aprovação do vendedor para 0KM)',
          ],
          conditions: 'Margem de negociação na entrada permitida.',
        };
      case 'Prata':
        return {
          color: 'from-gray-500 to-gray-700',
          bgColor: 'bg-gray-50',
          borderColor: 'border-gray-200',
          textColor: 'text-gray-900',
          icon: <Medal className="h-12 w-12 text-gray-600" />,
          motorcycles: ['Yamaha Factor 2024 (Seminova)'],
          conditions: 'Sem margem de negociação da entrada.',
        };
      default:
        return {
          color: 'from-red-500 to-red-700',
          bgColor: 'bg-red-50',
          borderColor: 'border-red-200',
          textColor: 'text-red-900',
          icon: <XCircle className="h-12 w-12 text-red-600" />,
          motorcycles: [],
          conditions: 'Análise não aprovada. Pontuação insuficiente.',
        };
    }
  };

  const config = getCategoryConfig(analysis.category);
  const isApproved = analysis.category !== 'Negado';

  const handleDownloadVendorPDF = () => {
    try {
      generateVendorPDF(analysis);
      toast.success('PDF do vendedor gerado com sucesso!');
    } catch (error) {
      toast.error('Erro ao gerar PDF do vendedor');
    }
  };

  const handleDownloadClientPDF = () => {
    try {
      generateClientPDF(analysis);
      toast.success('PDF do cliente gerado com sucesso!');
    } catch (error) {
      toast.error('Erro ao gerar PDF do cliente');
    }
  };

  if (showSuccess) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-2xl mx-auto"
      >
        <Card className="p-12 bg-white rounded-2xl shadow-sm border border-gray-200 text-center">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
          >
            <div className={`w-24 h-24 bg-gradient-to-br ${isApproved ? 'from-green-500 to-green-700' : 'from-red-500 to-red-700'} rounded-full mx-auto mb-6 flex items-center justify-center`}>
              {isApproved ? (
                <CheckCircle2 className="h-14 w-14 text-white" />
              ) : (
                <XCircle className="h-14 w-14 text-white" />
              )}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <h2 className="text-3xl text-gray-900 mb-3">
              {isApproved ? 'Análise Concluída!' : 'Análise Não Aprovada'}
            </h2>
            <p className="text-gray-600 mb-8">
              {isApproved
                ? 'O cadastro foi processado com sucesso'
                : 'O cadastro não atingiu a pontuação mínima necessária'}
            </p>

            <Button
              onClick={() => setShowSuccess(false)}
              className={`h-12 px-8 ${isApproved ? 'bg-blue-600 hover:bg-blue-700' : 'bg-red-600 hover:bg-red-700'}`}
            >
              Ver Resultado Detalhado
            </Button>
          </motion.div>
        </Card>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="max-w-4xl mx-auto space-y-6"
    >
      {/* Category Card */}
      <Card className={`p-8 rounded-2xl shadow-sm border-2 ${config.borderColor} ${config.bgColor}`}>
        <div className="text-center">
          <div className="mb-4">{config.icon}</div>
          <h2 className="text-3xl mb-2">
            <span className={config.textColor}>Cliente {analysis.category}</span>
          </h2>
          <p className="text-gray-600">
            Pontuação: <span className={config.textColor}>{analysis.score} pontos</span>
          </p>
        </div>
      </Card>

      {/* Customer Info */}
      <Card className="p-8 rounded-2xl shadow-sm border border-gray-200">
        <h3 className="text-xl text-gray-900 mb-4">Informações do Cliente</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <p className="text-sm text-gray-500">Nome Completo</p>
            <p className="text-gray-900">{analysis.customerData.fullName}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">CPF</p>
            <p className="text-gray-900">{analysis.customerData.cpf}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Data de Nascimento</p>
            <p className="text-gray-900">{new Date(analysis.customerData.birthDate).toLocaleDateString('pt-BR')}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Idade</p>
            <p className="text-gray-900">{analysis.customerData.age} anos</p>
          </div>
          <div className="md:col-span-2">
            <p className="text-sm text-gray-500">Endereço</p>
            <p className="text-gray-900">{analysis.customerData.address}</p>
          </div>
        </div>
      </Card>

      {/* Recommendations */}
      {isApproved && (
        <Card className="p-8 rounded-2xl shadow-sm border border-gray-200">
          <h3 className="text-xl text-gray-900 mb-4">Motocicletas Liberadas</h3>
          <div className="space-y-3 mb-6">
            {config.motorcycles.map((moto, index) => (
              <div key={index} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                <CheckCircle2 className="h-5 w-5 text-green-600 flex-shrink-0" />
                <span className="text-gray-900">{moto}</span>
              </div>
            ))}
          </div>
          <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
            <p className="text-sm text-blue-900">{config.conditions}</p>
          </div>
        </Card>
      )}

      {!isApproved && (
        <Card className="p-8 rounded-2xl shadow-sm border border-red-200 bg-red-50">
          <p className="text-center text-red-900">{config.conditions}</p>
        </Card>
      )}

      {/* Actions */}
      <div className="flex flex-col sm:flex-row gap-3">
        <Button
          onClick={handleDownloadVendorPDF}
          variant="outline"
          className="flex-1 h-12 border-2"
        >
          <FileText className="mr-2 h-4 w-4" />
          PDF Vendedor (Completo)
        </Button>
        <Button
          onClick={handleDownloadClientPDF}
          variant="outline"
          className="flex-1 h-12 border-2"
        >
          <Download className="mr-2 h-4 w-4" />
          PDF Cliente (Resumo)
        </Button>
        <Button
          onClick={onNewAnalysis}
          className="flex-1 h-12 bg-blue-600 hover:bg-blue-700"
        >
          Nova Análise
        </Button>
      </div>
    </motion.div>
  );
}
