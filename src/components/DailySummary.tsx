import { useState, useEffect } from 'react';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Analysis } from './CustomerAnalysis';
import { Trophy, Award, Medal, XCircle, Download, FileText, Calendar, Eye, FileStack } from 'lucide-react';
import { generateVendorPDF, generateClientPDF, generateDailyReportPDF } from '../utils/pdfGenerator';
import { toast } from 'sonner@2.0.3';
import { AnalysisDetailsDialog } from './AnalysisDetailsDialog';

export function DailySummary() {
  const [analyses, setAnalyses] = useState<Analysis[]>([]);
  const [selectedDate, setSelectedDate] = useState(new Date().toLocaleDateString('pt-BR'));
  const [selectedAnalysis, setSelectedAnalysis] = useState<Analysis | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  useEffect(() => {
    loadAnalyses();
  }, []);

  const loadAnalyses = () => {
    const stored = localStorage.getItem('analyses');
    if (stored) {
      const allAnalyses = JSON.parse(stored);
      setAnalyses(allAnalyses);
    }
  };

  const todayAnalyses = analyses.filter((a) => a.date === selectedDate);

  const stats = {
    total: todayAnalyses.length,
    diamond: todayAnalyses.filter((a) => a.category === 'Diamante').length,
    gold: todayAnalyses.filter((a) => a.category === 'Ouro').length,
    silver: todayAnalyses.filter((a) => a.category === 'Prata').length,
    denied: todayAnalyses.filter((a) => a.category === 'Negado').length,
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'Diamante':
        return <Trophy className="h-5 w-5" />;
      case 'Ouro':
        return <Award className="h-5 w-5" />;
      case 'Prata':
        return <Medal className="h-5 w-5" />;
      default:
        return <XCircle className="h-5 w-5" />;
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

  const handleDownloadVendorPDF = (analysis: Analysis) => {
    try {
      generateVendorPDF(analysis);
      toast.success('PDF do vendedor gerado com sucesso!');
    } catch (error) {
      toast.error('Erro ao gerar PDF do vendedor');
    }
  };

  const handleDownloadClientPDF = (analysis: Analysis) => {
    try {
      generateClientPDF(analysis);
      toast.success('PDF do cliente gerado com sucesso!');
    } catch (error) {
      toast.error('Erro ao gerar PDF do cliente');
    }
  };

  const handleViewDetails = (analysis: Analysis) => {
    setSelectedAnalysis(analysis);
    setDialogOpen(true);
  };

  const handleGenerateDailyReport = () => {
    if (todayAnalyses.length === 0) {
      toast.error('Nenhuma análise disponível para gerar relatório');
      return;
    }

    try {
      generateDailyReportPDF(todayAnalyses, selectedDate);
      toast.success('Relatório diário gerado com sucesso!');
    } catch (error) {
      toast.error('Erro ao gerar relatório diário');
    }
  };

  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <Card className="p-6 bg-white rounded-2xl shadow-sm border border-gray-200">
          <div className="text-center">
            <p className="text-sm text-gray-500 mb-1">Total</p>
            <p className="text-3xl text-gray-900">{stats.total}</p>
          </div>
        </Card>

        <Card className="p-6 bg-blue-50 rounded-2xl shadow-sm border border-blue-200">
          <div className="text-center">
            <Trophy className="h-6 w-6 text-blue-600 mx-auto mb-1" />
            <p className="text-sm text-blue-700 mb-1">Diamante</p>
            <p className="text-3xl text-blue-900">{stats.diamond}</p>
          </div>
        </Card>

        <Card className="p-6 bg-yellow-50 rounded-2xl shadow-sm border border-yellow-200">
          <div className="text-center">
            <Award className="h-6 w-6 text-yellow-600 mx-auto mb-1" />
            <p className="text-sm text-yellow-700 mb-1">Ouro</p>
            <p className="text-3xl text-yellow-900">{stats.gold}</p>
          </div>
        </Card>

        <Card className="p-6 bg-gray-50 rounded-2xl shadow-sm border border-gray-200">
          <div className="text-center">
            <Medal className="h-6 w-6 text-gray-600 mx-auto mb-1" />
            <p className="text-sm text-gray-700 mb-1">Prata</p>
            <p className="text-3xl text-gray-900">{stats.silver}</p>
          </div>
        </Card>

        <Card className="p-6 bg-red-50 rounded-2xl shadow-sm border border-red-200">
          <div className="text-center">
            <XCircle className="h-6 w-6 text-red-600 mx-auto mb-1" />
            <p className="text-sm text-red-700 mb-1">Negados</p>
            <p className="text-3xl text-red-900">{stats.denied}</p>
          </div>
        </Card>
      </div>

      {/* Date Selector and Actions */}
      <Card className="p-4 bg-white rounded-2xl shadow-sm border border-gray-200">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-3">
            <Calendar className="h-5 w-5 text-gray-500" />
            <span className="text-sm text-gray-600">Exibindo análises do dia:</span>
            <span className="text-sm text-gray-900">{selectedDate}</span>
          </div>
          {todayAnalyses.length > 0 && (
            <Button
              onClick={handleGenerateDailyReport}
              className="bg-blue-600 hover:bg-blue-700"
              size="sm"
            >
              <FileStack className="h-4 w-4 mr-2" />
              Gerar Relatório do Dia
            </Button>
          )}
        </div>
      </Card>

      {/* Analysis List */}
      {todayAnalyses.length === 0 ? (
        <Card className="p-12 bg-white rounded-2xl shadow-sm border border-gray-200 text-center">
          <p className="text-gray-500">Nenhuma análise realizada hoje</p>
        </Card>
      ) : (
        <div className="space-y-4">
          {todayAnalyses
            .sort((a, b) => b.id.localeCompare(a.id))
            .map((analysis) => (
              <Card
                key={analysis.id}
                className="p-6 bg-white rounded-2xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow"
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-3">
                      <Badge
                        className={`flex items-center gap-2 px-3 py-1 border ${getCategoryColor(
                          analysis.category
                        )}`}
                      >
                        {getCategoryIcon(analysis.category)}
                        <span>{analysis.category}</span>
                      </Badge>
                      <span className="text-sm text-gray-500">
                        {analysis.score} pontos
                      </span>
                    </div>

                    <h3 className="text-lg text-gray-900 mb-1">
                      {analysis.customerData.fullName}
                    </h3>
                    <div className="flex flex-wrap gap-4 text-sm text-gray-500">
                      <span>CPF: {analysis.customerData.cpf}</span>
                      <span>Idade: {analysis.customerData.age} anos</span>
                      <span>Hora: {analysis.time}</span>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Button
                      onClick={() => handleViewDetails(analysis)}
                      variant="outline"
                      size="sm"
                      className="h-9"
                    >
                      <Eye className="h-4 w-4 md:mr-2" />
                      <span className="hidden md:inline">Ver Detalhes</span>
                    </Button>
                    <Button
                      onClick={() => handleDownloadVendorPDF(analysis)}
                      variant="outline"
                      size="sm"
                      className="h-9"
                    >
                      <FileText className="h-4 w-4 md:mr-2" />
                      <span className="hidden md:inline">Vendedor</span>
                    </Button>
                    <Button
                      onClick={() => handleDownloadClientPDF(analysis)}
                      variant="outline"
                      size="sm"
                      className="h-9"
                    >
                      <Download className="h-4 w-4 md:mr-2" />
                      <span className="hidden md:inline">Cliente</span>
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
        </div>
      )}

      {/* Analysis Details Dialog */}
      <AnalysisDetailsDialog
        analysis={selectedAnalysis}
        open={dialogOpen}
        onOpenChange={setDialogOpen}
      />
    </div>
  );
}
