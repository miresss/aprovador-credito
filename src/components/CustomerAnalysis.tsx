import { useState } from 'react';
import { PersonalInfo } from './analysis/PersonalInfo';
import { Questionnaire } from './analysis/Questionnaire';
import { AnalysisResult } from './analysis/AnalysisResult';
import { toast } from 'sonner@2.0.3';
import { blockCPF } from '../utils/cpfBlocker';

interface CustomerAnalysisProps {
  vendorCode: string;
}

export interface CustomerData {
  fullName: string;
  cpf: string;
  birthDate: string;
  address: string;
  age: number;
}

export interface QuestionnaireAnswers {
  [key: string]: boolean | null;
}

export interface Analysis {
  id: string;
  vendorCode: string;
  customerData: CustomerData;
  answers: QuestionnaireAnswers;
  score: number;
  category: 'Diamante' | 'Ouro' | 'Prata' | 'Negado';
  date: string;
  time: string;
}

export function CustomerAnalysis({ vendorCode }: CustomerAnalysisProps) {
  const [step, setStep] = useState<'form' | 'questionnaire' | 'result'>('form');
  const [customerData, setCustomerData] = useState<CustomerData | null>(null);
  const [currentAnalysis, setCurrentAnalysis] = useState<Analysis | null>(null);

  const handlePersonalInfoSubmit = (data: CustomerData) => {
    setCustomerData(data);
    setStep('questionnaire');
  };

  const handleQuestionnaireComplete = (answers: QuestionnaireAnswers, score: number) => {
    if (!customerData) return;

    let category: 'Diamante' | 'Ouro' | 'Prata' | 'Negado';
    if (score >= 10) {
      category = 'Diamante';
    } else if (score >= 8) {
      category = 'Ouro';
    } else if (score >= 6) {
      category = 'Prata';
    } else {
      category = 'Negado';
    }

    const now = new Date();
    const analysis: Analysis = {
      id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      vendorCode,
      customerData,
      answers,
      score,
      category,
      date: now.toLocaleDateString('pt-BR'),
      time: now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
    };

    // Save to localStorage
    const existingAnalyses = JSON.parse(localStorage.getItem('analyses') || '[]');
    localStorage.setItem('analyses', JSON.stringify([...existingAnalyses, analysis]));

    // Bloquear CPF por 48 horas
    blockCPF(customerData.cpf);

    setCurrentAnalysis(analysis);
    setStep('result');
  };

  const handleNewAnalysis = () => {
    setStep('form');
    setCustomerData(null);
    setCurrentAnalysis(null);
  };

  return (
    <div>
      {step === 'form' && (
        <PersonalInfo onSubmit={handlePersonalInfoSubmit} />
      )}
      
      {step === 'questionnaire' && customerData && (
        <Questionnaire
          customerData={customerData}
          onComplete={handleQuestionnaireComplete}
          onBack={() => setStep('form')}
        />
      )}
      
      {step === 'result' && currentAnalysis && (
        <AnalysisResult
          analysis={currentAnalysis}
          onNewAnalysis={handleNewAnalysis}
        />
      )}
    </div>
  );
}
