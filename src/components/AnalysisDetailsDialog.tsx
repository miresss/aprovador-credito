import { Analysis } from './CustomerAnalysis';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';
import { Badge } from './ui/badge';
import { Trophy, Award, Medal, XCircle, CheckCircle2 } from 'lucide-react';
import { Button } from './ui/button';
import { generateVendorPDF, generateClientPDF } from '../utils/pdfGenerator';
import { toast } from 'sonner@2.0.3';

interface AnalysisDetailsDialogProps {
  analysis: Analysis | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const questions = [
  { id: 'q1', text: 'CNH digital definitiva' },
  { id: 'q2', text: 'Já trabalha com App?' },
  { id: 'q3', text: 'Possui boa avaliação no App?' },
  { id: 'q4', text: 'Já é ou foi cliente da concorrência?' },
  { id: 'q5', text: 'Tempo de residência superior a 6 meses' },
  { id: 'q6', text: 'A moto é para complemento de renda?' },
  { id: 'q7', text: 'Trabalha formalmente (CLT)?' },
  { id: 'q8', text: 'É casado e tem filhos?' },
  { id: 'q9', text: 'Possui habilidades com tecnologia?' },
  { id: 'q10', text: 'Escolaridade concluída ou cursando?' },
];

export function AnalysisDetailsDialog({ analysis, open, onOpenChange }: AnalysisDetailsDialogProps) {
  if (!analysis) return null;

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'Diamante':
        return <Trophy className="h-6 w-6" />;
      case 'Ouro':
        return <Award className="h-6 w-6" />;
      case 'Prata':
        return <Medal className="h-6 w-6" />;
      default:
        return <XCircle className="h-6 w-6" />;
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'Diamante':
        return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'Ouro':
        return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      case 'Prata':
        return 'bg-gray-100 text-gray-700 border-gray-200';
      default:
        return 'bg-red-100 text-red-700 border-red-200';
    }
  };

  const getMotorcycles = (category: string) => {
    switch (category) {
      case 'Diamante':
        return [
          'Honda Start 2025 (0KM)',
          'Honda Start 2024 (0KM)',
          'Yamaha Factor 2025 (0KM)',
          'Yamaha Factor 2024 (0KM)',
        ];
      case 'Ouro':
        return [
          'Honda Start 2024',
          'Yamaha Factor 2025',
          'Yamaha Factor 2024',
        ];
      case 'Prata':
        return ['Yamaha Factor 2024 (Seminova)'];
      default:
        return [];
    }
  };

  const getConditions = (category: string) => {
    switch (category) {
      case 'Diamante':
        return 'Margem de negociação na entrada permitida. Boleto semanal disponível.';
      case 'Ouro':
        return 'Margem de negociação na entrada permitida. Motos 0KM sujeitas à aprovação do vendedor.';
      case 'Prata':
        return 'Sem margem de negociação da entrada.';
      default:
        return '';
    }
  };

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

  const isApproved = analysis.category !== 'Negado';
  const motorcycles = getMotorcycles(analysis.category);
  const conditions = getConditions(analysis.category);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl">Detalhes da Análise</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Category Badge */}
          <div className="flex items-center justify-between">
            <Badge
              className={`flex items-center gap-2 px-4 py-2 border text-base ${getCategoryColor(
                analysis.category
              )}`}
            >
              {getCategoryIcon(analysis.category)}
              <span>{analysis.category}</span>
            </Badge>
            <div className="text-sm text-gray-500">
              <div>{analysis.date}</div>
              <div>{analysis.time}</div>
            </div>
          </div>

          {/* Customer Info */}
          <div className="bg-gray-50 rounded-xl p-4">
            <h3 className="text-sm text-gray-500 mb-3">Informações do Cliente</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <p className="text-xs text-gray-500">Nome Completo</p>
                <p className="text-sm text-gray-900">{analysis.customerData.fullName}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">CPF</p>
                <p className="text-sm text-gray-900">{analysis.customerData.cpf}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Data de Nascimento</p>
                <p className="text-sm text-gray-900">
                  {new Date(analysis.customerData.birthDate).toLocaleDateString('pt-BR')}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Idade</p>
                <p className="text-sm text-gray-900">{analysis.customerData.age} anos</p>
              </div>
              <div className="md:col-span-2">
                <p className="text-xs text-gray-500">Endereço</p>
                <p className="text-sm text-gray-900">{analysis.customerData.address}</p>
              </div>
            </div>
          </div>

          {/* Score */}
          <div className="bg-blue-50 rounded-xl p-4 border border-blue-200">
            <div className="flex items-center justify-between">
              <span className="text-sm text-blue-900">Pontuação Total</span>
              <span className="text-2xl text-blue-900">{analysis.score} pontos</span>
            </div>
          </div>

          {/* Questionnaire Answers */}
          <div>
            <h3 className="text-sm text-gray-500 mb-3">Respostas do Questionário</h3>
            <div className="mb-3 p-3 bg-blue-50 rounded-lg border border-blue-200">
              <p className="text-xs text-blue-900">
                ✓ Pré-requisito atendido: Cliente tem 21 anos ou mais (requisito eliminatório)
              </p>
            </div>
            <div className="space-y-2">
              {questions.map((question) => {
                const answer = analysis.answers[question.id];
                return (
                  <div
                    key={question.id}
                    className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                  >
                    <span className="text-sm text-gray-700">{question.text}</span>
                    <div className="flex items-center gap-2">
                      {answer ? (
                        <>
                          <CheckCircle2 className="h-4 w-4 text-green-600" />
                          <span className="text-sm text-green-700">Sim</span>
                        </>
                      ) : (
                        <>
                          <XCircle className="h-4 w-4 text-red-600" />
                          <span className="text-sm text-red-700">Não</span>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Recommendations */}
          {isApproved && (
            <div>
              <h3 className="text-sm text-gray-500 mb-3">Motocicletas Liberadas</h3>
              <div className="space-y-2 mb-4">
                {motorcycles.map((moto, index) => (
                  <div key={index} className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg">
                    <CheckCircle2 className="h-4 w-4 text-green-600 flex-shrink-0" />
                    <span className="text-sm text-gray-900">{moto}</span>
                  </div>
                ))}
              </div>
              <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
                <p className="text-xs text-blue-900">{conditions}</p>
              </div>
            </div>
          )}

          {!isApproved && (
            <div className="p-4 bg-red-50 rounded-xl border border-red-200">
              <p className="text-sm text-red-900 text-center">
                Análise não aprovada. Pontuação insuficiente.
              </p>
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3 pt-4 border-t">
            <Button
              onClick={handleDownloadVendorPDF}
              variant="outline"
              className="flex-1"
            >
              PDF Vendedor
            </Button>
            <Button
              onClick={handleDownloadClientPDF}
              variant="outline"
              className="flex-1"
            >
              PDF Cliente
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
