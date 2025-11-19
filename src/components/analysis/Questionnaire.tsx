import { useState } from 'react';
import { Button } from '../ui/button';
import { Card } from '../ui/card';
import { Progress } from '../ui/progress';
import { CustomerData, QuestionnaireAnswers } from '../CustomerAnalysis';
import { CheckCircle2, XCircle, ArrowLeft, Loader2 } from 'lucide-react';

interface QuestionnaireProps {
  customerData: CustomerData;
  onComplete: (answers: QuestionnaireAnswers, score: number) => void;
  onBack: () => void;
}

const questions = [
  { id: 'q1', text: 'CNH digital definitiva', points: 2 },
  { id: 'q2', text: 'Já trabalha com App?', points: 2 },
  { id: 'q3', text: 'Possui boa avaliação no App?', points: 1 },
  { id: 'q4', text: 'Já é ou foi cliente da concorrência?', points: 1 },
  { id: 'q5', text: 'Tempo de residência superior a 6 meses', points: 1 },
  { id: 'q6', text: 'A moto é para complemento de renda?', points: 1 },
  { id: 'q7', text: 'Trabalha formalmente (CLT)?', points: 2 },
  { id: 'q8', text: 'É casado e tem filhos?', points: 1 },
  { id: 'q9', text: 'Possui habilidades com tecnologia?', points: 1 },
  { id: 'q10', text: 'Escolaridade concluída ou cursando?', points: 2 },
];

export function Questionnaire({ customerData, onComplete, onBack }: QuestionnaireProps) {
  const [currentQuestion, setCurrentQuestion] = useState(-1); // -1 = intro screen
  const [answers, setAnswers] = useState<QuestionnaireAnswers>({});
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const progress = currentQuestion >= 0 ? ((currentQuestion + 1) / questions.length) * 100 : 0;

  const handleAnswer = (answer: boolean) => {
    const question = questions[currentQuestion];
    const newAnswers = {
      ...answers,
      [question.id]: answer,
    };
    setAnswers(newAnswers);

    // Move to next question or finish
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    } else {
      finishQuestionnaire(newAnswers);
    }
  };

  const finishQuestionnaire = (finalAnswers: QuestionnaireAnswers) => {
    setIsAnalyzing(true);

    // Calculate score
    let totalScore = 0;
    questions.forEach((q) => {
      if (finalAnswers[q.id] === true) {
        totalScore += q.points;
      }
    });

    // Simulate analysis delay
    setTimeout(() => {
      setIsAnalyzing(false);
      onComplete(finalAnswers, totalScore);
    }, 2500);
  };

  const startQuestionnaire = () => {
    setCurrentQuestion(0);
  };

  // Intro screen
  if (currentQuestion === -1) {
    return (
      <div className="max-w-2xl mx-auto">
        <Card className="p-12 bg-white rounded-2xl shadow-sm border border-gray-200 text-center">
          <div className="mb-8">
            <div className="w-20 h-20 bg-gradient-to-br from-blue-600 to-blue-800 rounded-2xl mx-auto mb-6 flex items-center justify-center">
              <span className="text-white text-4xl">📋</span>
            </div>
            <h2 className="text-3xl text-gray-900 mb-3">Questionário de Análise</h2>
            <p className="text-gray-600 mb-2">Olá, {customerData.fullName.split(' ')[0]}!</p>
            <p className="text-gray-500">
              Responda {questions.length} perguntas simples para avaliarmos seu perfil.
            </p>
          </div>

          <div className="bg-gray-50 rounded-xl p-6 mb-8">
            <p className="text-sm text-gray-600 mb-4">Como funciona:</p>
            <ul className="text-sm text-gray-700 space-y-2 text-left max-w-md mx-auto">
              <li className="flex items-start gap-2">
                <span className="text-blue-600 mt-0.5">•</span>
                <span>Uma pergunta por vez</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-600 mt-0.5">•</span>
                <span>Responda com Sim ou Não</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-600 mt-0.5">•</span>
                <span>O resultado será gerado automaticamente</span>
              </li>
            </ul>
          </div>

          <div className="flex gap-3">
            <Button
              onClick={onBack}
              variant="outline"
              className="flex-1 h-12"
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Voltar
            </Button>
            <Button
              onClick={startQuestionnaire}
              className="flex-1 h-12 bg-blue-600 hover:bg-blue-700"
            >
              Iniciar Questionário
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  // Loading/Analyzing screen
  if (isAnalyzing) {
    return (
      <div className="max-w-2xl mx-auto">
        <Card className="p-12 bg-white rounded-2xl shadow-sm border border-gray-200 text-center">
          <div className="mb-8">
            <div className="w-20 h-20 bg-blue-100 rounded-full mx-auto mb-6 flex items-center justify-center animate-pulse">
              <Loader2 className="h-10 w-10 text-blue-600 animate-spin" />
            </div>
            <h2 className="text-2xl text-gray-900 mb-3">Analisando respostas...</h2>
            <p className="text-gray-500">
              Aguarde enquanto processamos suas informações
            </p>
          </div>

          <div className="max-w-md mx-auto">
            <Progress value={66} className="h-2" />
          </div>
        </Card>
      </div>
    );
  }

  // Question screen
  const question = questions[currentQuestion];

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-gray-500">
            Pergunta {currentQuestion + 1} de {questions.length}
          </span>
          <span className="text-sm text-gray-500">
            {Math.round(progress)}%
          </span>
        </div>
        <Progress value={progress} className="h-2" />
      </div>

      <Card className="p-12 bg-white rounded-2xl shadow-sm border border-gray-200">
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 rounded-2xl mb-6">
            <span className="text-3xl">{currentQuestion + 1}</span>
          </div>
          <h2 className="text-3xl text-gray-900 mb-4">{question.text}</h2>
          <p className="text-gray-500">Selecione uma opção</p>
        </div>

        <div className="grid grid-cols-2 gap-4 max-w-lg mx-auto">
          <button
            onClick={() => handleAnswer(true)}
            className="group relative p-8 bg-white border-2 border-gray-200 rounded-2xl hover:border-green-500 hover:bg-green-50 transition-all duration-200"
          >
            <CheckCircle2 className="h-12 w-12 mx-auto mb-4 text-gray-400 group-hover:text-green-600 transition-colors" />
            <span className="text-lg text-gray-700 group-hover:text-green-700">Sim</span>
          </button>

          <button
            onClick={() => handleAnswer(false)}
            className="group relative p-8 bg-white border-2 border-gray-200 rounded-2xl hover:border-red-500 hover:bg-red-50 transition-all duration-200"
          >
            <XCircle className="h-12 w-12 mx-auto mb-4 text-gray-400 group-hover:text-red-600 transition-colors" />
            <span className="text-lg text-gray-700 group-hover:text-red-700">Não</span>
          </button>
        </div>
      </Card>
    </div>
  );
}
