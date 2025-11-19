import jsPDF from 'jspdf';
import { Analysis } from '../components/CustomerAnalysis';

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

// Helper function to draw a minimalist logo
function drawLogo(doc: jsPDF, x: number, y: number, size: number) {
  // Circle with Z letter - minimalist logo
  doc.setDrawColor(30, 41, 59); // Slate-800
  doc.setLineWidth(0.8);
  doc.circle(x, y, size, 'S');
  
  doc.setTextColor(30, 41, 59);
  doc.setFontSize(size * 1.2);
  doc.text('Z', x, y + (size * 0.25), { align: 'center' });
}

// Helper function to draw section divider
function drawDivider(doc: jsPDF, y: number, margin: number = 25) {
  doc.setDrawColor(226, 232, 240); // Slate-200
  doc.setLineWidth(0.3);
  doc.line(margin, y, doc.internal.pageSize.getWidth() - margin, y);
}

// Helper function to draw info row
function drawInfoRow(doc: jsPDF, label: string, value: string, x: number, y: number, maxWidth: number = 75) {
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139); // Slate-500
  doc.text(label.toUpperCase(), x, y);
  
  doc.setFontSize(10);
  doc.setTextColor(30, 41, 59); // Slate-800
  const lines = doc.splitTextToSize(value, maxWidth);
  doc.text(lines, x, y + 5);
  
  return y + 5 + (lines.length * 5);
}

export function generateVendorPDF(analysis: Analysis) {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 25;
  let y = 25;

  // ========== HEADER ==========
  // Logo
  drawLogo(doc, margin + 5, y + 5, 5);
  
  // Company name and document type
  doc.setTextColor(30, 41, 59);
  doc.setFontSize(18);
  doc.text('Zeh Motoca', margin + 16, y + 5);
  
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text('ANÁLISE CADASTRAL', margin + 16, y + 10);

  // Document number and date (right aligned)
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text('RELATÓRIO VENDEDOR', pageWidth - margin, y + 3, { align: 'right' });
  doc.setFontSize(9);
  doc.setTextColor(71, 85, 105);
  doc.text(analysis.date, pageWidth - margin, y + 8, { align: 'right' });
  doc.text(analysis.time, pageWidth - margin, y + 12, { align: 'right' });

  y += 20;
  drawDivider(doc, y);
  y += 12;

  // ========== CLASSIFICATION BADGE ==========
  let categoryColor: [number, number, number] = [100, 100, 100];
  let categoryBgColor: [number, number, number] = [241, 245, 249];
  
  switch (analysis.category) {
    case 'Diamante':
      categoryColor = [30, 64, 175]; // Blue-800
      categoryBgColor = [239, 246, 255]; // Blue-50
      break;
    case 'Ouro':
      categoryColor = [161, 98, 7]; // Yellow-800
      categoryBgColor = [254, 249, 195]; // Yellow-100
      break;
    case 'Prata':
      categoryColor = [71, 85, 105]; // Slate-600
      categoryBgColor = [241, 245, 249]; // Slate-100
      break;
    case 'Negado':
      categoryColor = [153, 27, 27]; // Red-800
      categoryBgColor = [254, 242, 242]; // Red-50
      break;
  }

  // Classification box
  doc.setFillColor(categoryBgColor[0], categoryBgColor[1], categoryBgColor[2]);
  doc.rect(margin, y, pageWidth - (margin * 2), 16, 'F');
  
  doc.setTextColor(categoryColor[0], categoryColor[1], categoryColor[2]);
  doc.setFontSize(11);
  doc.text('CLASSIFICAÇÃO', margin + 4, y + 6);
  
  doc.setFontSize(14);
  doc.text(analysis.category.toUpperCase(), margin + 4, y + 12);
  
  doc.setFontSize(10);
  doc.setTextColor(100, 116, 139);
  doc.text(`${analysis.score} pts`, pageWidth - margin - 4, y + 10, { align: 'right' });

  y += 24;

  // ========== CUSTOMER INFORMATION ==========
  doc.setFontSize(10);
  doc.setTextColor(30, 41, 59);
  doc.text('DADOS DO CLIENTE', margin, y);
  
  y += 8;
  
  // Info grid
  y = drawInfoRow(doc, 'Nome Completo', analysis.customerData.fullName, margin, y, pageWidth - (margin * 2));
  y += 5;
  
  const birthDateFormatted = new Date(analysis.customerData.birthDate).toLocaleDateString('pt-BR');
  drawInfoRow(doc, 'CPF', analysis.customerData.cpf, margin, y, 60);
  drawInfoRow(doc, 'Data de Nascimento', birthDateFormatted, margin + 70, y, 40);
  drawInfoRow(doc, 'Idade', `${analysis.customerData.age} anos`, margin + 120, y, 30);
  
  y += 15;
  y = drawInfoRow(doc, 'Endereço', analysis.customerData.address, margin, y, pageWidth - (margin * 2));
  
  y += 10;
  drawDivider(doc, y);
  y += 12;

  // ========== QUESTIONNAIRE RESPONSES ==========
  doc.setFontSize(10);
  doc.setTextColor(30, 41, 59);
  doc.text('RESPOSTAS DO QUESTIONÁRIO', margin, y);
  
  y += 10;

  // Table header
  doc.setFillColor(248, 250, 252); // Slate-50
  doc.rect(margin, y - 2, pageWidth - (margin * 2), 8, 'F');
  
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text('QUESTÃO', margin + 3, y + 3);
  doc.text('RESPOSTA', pageWidth - margin - 50, y + 3);
  doc.text('PONTOS', pageWidth - margin - 20, y + 3);

  y += 10;

  // Questions and answers
  doc.setFontSize(9);
  questions.forEach((question, index) => {
    const answer = analysis.answers[question.id];
    const pointsEarned = answer ? question.points : 0;

    // Zebra striping
    if (index % 2 === 1) {
      doc.setFillColor(249, 250, 251);
      doc.rect(margin, y - 3, pageWidth - (margin * 2), 7, 'F');
    }

    // Question number and text
    doc.setTextColor(71, 85, 105);
    doc.text(`${(index + 1).toString().padStart(2, '0')}.`, margin + 3, y + 2);
    
    const questionText = doc.splitTextToSize(question.text, 110);
    doc.text(questionText, margin + 10, y + 2);
    
    // Answer
    const answerText = answer ? 'SIM' : 'NÃO';
    const answerColor: [number, number, number] = answer ? [22, 163, 74] : [220, 38, 38];
    doc.setTextColor(answerColor[0], answerColor[1], answerColor[2]);
    doc.text(answerText, pageWidth - margin - 50, y + 2);

    // Points
    doc.setTextColor(100, 116, 139);
    doc.text(`${pointsEarned} / ${question.points}`, pageWidth - margin - 18, y + 2);

    y += 7;

    // Check if we need a new page
    if (y > pageHeight - 60 && index < questions.length - 1) {
      doc.addPage();
      y = 25;
      
      // Repeat header on new page
      drawLogo(doc, margin + 5, y + 5, 5);
      doc.setTextColor(30, 41, 59);
      doc.setFontSize(18);
      doc.text('Zeh Motoca', margin + 16, y + 5);
      
      y += 20;
      drawDivider(doc, y);
      y += 12;
    }
  });

  y += 5;

  // Total score box
  doc.setFillColor(categoryBgColor[0], categoryBgColor[1], categoryBgColor[2]);
  doc.rect(margin, y, pageWidth - (margin * 2), 12, 'F');
  
  doc.setTextColor(categoryColor[0], categoryColor[1], categoryColor[2]);
  doc.setFontSize(10);
  doc.text('PONTUAÇÃO TOTAL', margin + 4, y + 8);
  
  doc.setFontSize(12);
  doc.text(`${analysis.score} pontos`, pageWidth - margin - 4, y + 8, { align: 'right' });

  y += 20;

  // ========== RECOMMENDATIONS ==========
  if (y > pageHeight - 80) {
    doc.addPage();
    y = 25;
  }

  drawDivider(doc, y);
  y += 12;

  if (analysis.category !== 'Negado') {
    doc.setFontSize(10);
    doc.setTextColor(30, 41, 59);
    doc.text('MOTOCICLETAS LIBERADAS', margin, y);
    
    y += 10;

    const motorcycles = getMotorcycles(analysis.category);
    doc.setFontSize(9);
    doc.setTextColor(71, 85, 105);
    
    motorcycles.forEach((moto) => {
      doc.setDrawColor(226, 232, 240);
      doc.circle(margin + 3, y - 1, 0.8);
      doc.text(moto, margin + 7, y);
      y += 6;
    });

    y += 6;

    // Conditions box
    doc.setFillColor(240, 249, 255); // Sky-50
    const conditions = getConditions(analysis.category);
    const conditionsLines = doc.splitTextToSize(conditions, pageWidth - (margin * 2) - 8);
    const boxHeight = (conditionsLines.length * 5) + 6;
    
    doc.rect(margin, y, pageWidth - (margin * 2), boxHeight, 'F');
    doc.setDrawColor(186, 230, 253); // Sky-200
    doc.setLineWidth(0.5);
    doc.rect(margin, y, pageWidth - (margin * 2), boxHeight, 'S');
    
    doc.setFontSize(9);
    doc.setTextColor(12, 74, 110); // Sky-900
    doc.text(conditionsLines, margin + 4, y + 5);
  } else {
    doc.setFontSize(10);
    doc.setTextColor(30, 41, 59);
    doc.text('RESULTADO DA ANÁLISE', margin, y);
    
    y += 10;
    
    doc.setFillColor(254, 242, 242); // Red-50
    doc.rect(margin, y, pageWidth - (margin * 2), 12, 'F');
    doc.setDrawColor(254, 202, 202); // Red-200
    doc.setLineWidth(0.5);
    doc.rect(margin, y, pageWidth - (margin * 2), 12, 'S');
    
    doc.setFontSize(9);
    doc.setTextColor(153, 27, 27);
    doc.text('Análise não aprovada. Pontuação insuficiente.', margin + 4, y + 7);
  }

  // ========== FOOTER ==========
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    
    const footerY = pageHeight - 15;
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.3);
    doc.line(margin, footerY, pageWidth - margin, footerY);
    
    doc.setFontSize(7);
    doc.setTextColor(148, 163, 184);
    doc.text(
      `Documento gerado em ${new Date().toLocaleDateString('pt-BR')} às ${new Date().toLocaleTimeString('pt-BR')}`,
      margin,
      footerY + 5
    );
    doc.text(`Página ${i} de ${totalPages}`, pageWidth - margin, footerY + 5, { align: 'right' });
  }

  // Save
  doc.save(`Analise_Vendedor_${analysis.customerData.fullName.replace(/\s+/g, '_')}.pdf`);
}

export function generateClientPDF(analysis: Analysis) {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 25;
  let y = 25;

  // ========== HEADER ==========
  // Logo
  drawLogo(doc, margin + 5, y + 5, 5);
  
  // Company name
  doc.setTextColor(30, 41, 59);
  doc.setFontSize(18);
  doc.text('Zeh Motoca', margin + 16, y + 5);
  
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text('ANÁLISE CADASTRAL', margin + 16, y + 10);

  // Document date (right aligned)
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text('RESULTADO', pageWidth - margin, y + 3, { align: 'right' });
  doc.setFontSize(9);
  doc.setTextColor(71, 85, 105);
  doc.text(analysis.date, pageWidth - margin, y + 8, { align: 'right' });
  doc.text(analysis.time, pageWidth - margin, y + 12, { align: 'right' });

  y += 20;
  drawDivider(doc, y);
  y += 15;

  // ========== CUSTOMER INFORMATION ==========
  doc.setFontSize(10);
  doc.setTextColor(30, 41, 59);
  doc.text('DADOS DO CLIENTE', margin, y);
  
  y += 8;
  
  y = drawInfoRow(doc, 'Nome Completo', analysis.customerData.fullName, margin, y, pageWidth - (margin * 2));
  y += 5;
  
  const birthDateFormatted = new Date(analysis.customerData.birthDate).toLocaleDateString('pt-BR');
  drawInfoRow(doc, 'CPF', analysis.customerData.cpf, margin, y, 60);
  drawInfoRow(doc, 'Data de Nascimento', birthDateFormatted, margin + 70, y, 60);
  
  y += 20;
  drawDivider(doc, y);
  y += 15;

  // ========== RESULT ==========
  const isApproved = analysis.category !== 'Negado';
  
  // Result badge
  let resultColor: [number, number, number];
  let resultBgColor: [number, number, number];
  let resultText: string;

  if (isApproved) {
    resultColor = [21, 128, 61]; // Green-700
    resultBgColor = [240, 253, 244]; // Green-50
    resultText = 'ANÁLISE APROVADA';
  } else {
    resultColor = [153, 27, 27]; // Red-800
    resultBgColor = [254, 242, 242]; // Red-50
    resultText = 'ANÁLISE NÃO APROVADA';
  }

  // Large result box
  doc.setFillColor(resultBgColor[0], resultBgColor[1], resultBgColor[2]);
  doc.rect(margin, y, pageWidth - (margin * 2), 24, 'F');
  
  if (isApproved) {
    doc.setDrawColor(187, 247, 208); // Green-200
  } else {
    doc.setDrawColor(254, 202, 202); // Red-200
  }
  doc.setLineWidth(1);
  doc.rect(margin, y, pageWidth - (margin * 2), 24, 'S');
  
  doc.setTextColor(resultColor[0], resultColor[1], resultColor[2]);
  doc.setFontSize(14);
  doc.text(resultText, pageWidth / 2, y + 10, { align: 'center' });
  
  if (isApproved) {
    doc.setFontSize(11);
    doc.text(`Categoria ${analysis.category}`, pageWidth / 2, y + 18, { align: 'center' });
  }

  y += 32;

  // ========== INFORMATION ==========
  if (isApproved) {
    doc.setFontSize(10);
    doc.setTextColor(30, 41, 59);
    doc.text('PRÓXIMOS PASSOS', margin, y);
    
    y += 10;

    const motorcycles = getMotorcycles(analysis.category);
    
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.text('Motocicletas disponíveis para você:', margin, y);
    y += 7;
    
    doc.setFontSize(9);
    doc.setTextColor(71, 85, 105);
    
    motorcycles.forEach((moto) => {
      doc.setDrawColor(226, 232, 240);
      doc.circle(margin + 3, y - 1, 0.8);
      doc.text(moto, margin + 7, y);
      y += 6;
    });

    y += 8;

    // Conditions
    const conditions = getConditions(analysis.category);
    const conditionsLines = doc.splitTextToSize(conditions, pageWidth - (margin * 2) - 8);
    const boxHeight = (conditionsLines.length * 5) + 6;
    
    doc.setFillColor(240, 249, 255);
    doc.rect(margin, y, pageWidth - (margin * 2), boxHeight, 'F');
    doc.setDrawColor(186, 230, 253);
    doc.setLineWidth(0.5);
    doc.rect(margin, y, pageWidth - (margin * 2), boxHeight, 'S');
    
    doc.setFontSize(9);
    doc.setTextColor(12, 74, 110);
    doc.text(conditionsLines, margin + 4, y + 5);
    
    y += boxHeight + 8;
  } else {
    doc.setFontSize(10);
    doc.setTextColor(30, 41, 59);
    doc.text('INFORMAÇÃO', margin, y);
    
    y += 10;
    
    const message = 'Infelizmente sua análise cadastral não atingiu os critérios mínimos necessários para aprovação neste momento. Entre em contato conosco para mais informações sobre como podemos ajudá-lo.';
    const messageLines = doc.splitTextToSize(message, pageWidth - (margin * 2) - 8);
    const boxHeight = (messageLines.length * 5) + 6;
    
    doc.setFillColor(254, 242, 242);
    doc.rect(margin, y, pageWidth - (margin * 2), boxHeight, 'F');
    doc.setDrawColor(254, 202, 202);
    doc.setLineWidth(0.5);
    doc.rect(margin, y, pageWidth - (margin * 2), boxHeight, 'S');
    
    doc.setFontSize(9);
    doc.setTextColor(127, 29, 29);
    doc.text(messageLines, margin + 4, y + 5);
    
    y += boxHeight + 8;
  }

  // ========== VALIDITY WARNING ==========
  const validityLines = doc.splitTextToSize('Esta análise tem validade de 48 horas a partir da data e hora de emissão. Após este período, uma nova análise deverá ser solicitada.', pageWidth - (margin * 2) - 8);
  const validityBoxHeight = (validityLines.length * 5) + 6;
  
  doc.setFillColor(254, 249, 195); // Yellow-100
  doc.rect(margin, y, pageWidth - (margin * 2), validityBoxHeight, 'F');
  doc.setDrawColor(253, 224, 71); // Yellow-300
  doc.setLineWidth(0.5);
  doc.rect(margin, y, pageWidth - (margin * 2), validityBoxHeight, 'S');
  
  doc.setFontSize(9);
  doc.setTextColor(113, 63, 18); // Yellow-900
  doc.text(validityLines, margin + 4, y + 5);

  // ========== FOOTER ==========
  const footerY = pageHeight - 15;
  doc.setDrawColor(226, 232, 240);
  doc.setLineWidth(0.3);
  doc.line(margin, footerY, pageWidth - margin, footerY);
  
  doc.setFontSize(7);
  doc.setTextColor(148, 163, 184);
  doc.text(
    `Documento gerado em ${new Date().toLocaleDateString('pt-BR')} às ${new Date().toLocaleTimeString('pt-BR')}`,
    pageWidth / 2,
    footerY + 5,
    { align: 'center' }
  );

  // Save
  doc.save(`Analise_Cliente_${analysis.customerData.fullName.replace(/\s+/g, '_')}.pdf`);
}

function getMotorcycles(category: string): string[] {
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
}

function getConditions(category: string): string {
  switch (category) {
    case 'Diamante':
      return 'Condições especiais: Margem de negociação na entrada permitida. Boleto semanal disponível.';
    case 'Ouro':
      return 'Condições: Margem de negociação na entrada permitida. Motocicletas 0KM sujeitas à aprovação do vendedor.';
    case 'Prata':
      return 'Condições: Sem margem de negociação da entrada.';
    default:
      return '';
  }
}

export function generateDailyReportPDF(analyses: Analysis[], date: string) {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 25;
  let y = 25;

  // ========== HEADER ==========
  drawLogo(doc, margin + 5, y + 5, 5);
  
  doc.setTextColor(30, 41, 59);
  doc.setFontSize(18);
  doc.text('Zeh Motoca', margin + 16, y + 5);
  
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text('RELATÓRIO DIÁRIO', margin + 16, y + 10);

  // Date (right aligned)
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text('DATA DO RELATÓRIO', pageWidth - margin, y + 3, { align: 'right' });
  doc.setFontSize(9);
  doc.setTextColor(71, 85, 105);
  doc.text(date, pageWidth - margin, y + 8, { align: 'right' });

  y += 20;
  drawDivider(doc, y);
  y += 12;

  // ========== SUMMARY STATISTICS ==========
  doc.setFontSize(10);
  doc.setTextColor(30, 41, 59);
  doc.text('RESUMO DO DIA', margin, y);
  y += 8;

  const stats = {
    total: analyses.length,
    diamond: analyses.filter((a) => a.category === 'Diamante').length,
    gold: analyses.filter((a) => a.category === 'Ouro').length,
    silver: analyses.filter((a) => a.category === 'Prata').length,
    denied: analyses.filter((a) => a.category === 'Negado').length,
  };

  // Stats boxes
  doc.setFillColor(248, 250, 252);
  doc.rect(margin, y, pageWidth - (margin * 2), 30, 'F');

  doc.setFontSize(9);
  doc.setTextColor(100, 116, 139);
  
  const statsY = y + 8;
  doc.text('Total de Análises', margin + 5, statsY);
  doc.setFontSize(16);
  doc.setTextColor(30, 41, 59);
  doc.text(stats.total.toString(), margin + 5, statsY + 8);

  doc.setFontSize(9);
  doc.setTextColor(30, 64, 175);
  doc.text('Diamante', margin + 45, statsY);
  doc.setFontSize(16);
  doc.text(stats.diamond.toString(), margin + 45, statsY + 8);

  doc.setFontSize(9);
  doc.setTextColor(161, 98, 7);
  doc.text('Ouro', margin + 80, statsY);
  doc.setFontSize(16);
  doc.text(stats.gold.toString(), margin + 80, statsY + 8);

  doc.setFontSize(9);
  doc.setTextColor(71, 85, 105);
  doc.text('Prata', margin + 110, statsY);
  doc.setFontSize(16);
  doc.text(stats.silver.toString(), margin + 110, statsY + 8);

  doc.setFontSize(9);
  doc.setTextColor(153, 27, 27);
  doc.text('Negados', margin + 140, statsY);
  doc.setFontSize(16);
  doc.text(stats.denied.toString(), margin + 140, statsY + 8);

  y += 38;
  drawDivider(doc, y);
  y += 12;

  // ========== ANALYSES LIST ==========
  doc.setFontSize(10);
  doc.setTextColor(30, 41, 59);
  doc.text('ANÁLISES REALIZADAS', margin, y);
  y += 8;

  // Sort analyses by time
  const sortedAnalyses = [...analyses].sort((a, b) => b.id.localeCompare(a.id));

  sortedAnalyses.forEach((analysis, index) => {
    // Check if we need a new page
    if (y > pageHeight - 50) {
      doc.addPage();
      y = 25;
      
      // Repeat header on new page
      drawLogo(doc, margin + 5, y + 5, 5);
      doc.setTextColor(30, 41, 59);
      doc.setFontSize(18);
      doc.text('Zeh Motoca', margin + 16, y + 5);
      
      y += 20;
      drawDivider(doc, y);
      y += 12;
    }

    // Analysis box
    let categoryColor: [number, number, number];
    let categoryBgColor: [number, number, number];

    switch (analysis.category) {
      case 'Diamante':
        categoryColor = [30, 64, 175];
        categoryBgColor = [239, 246, 255];
        break;
      case 'Ouro':
        categoryColor = [161, 98, 7];
        categoryBgColor = [254, 249, 195];
        break;
      case 'Prata':
        categoryColor = [71, 85, 105];
        categoryBgColor = [241, 245, 249];
        break;
      default:
        categoryColor = [153, 27, 27];
        categoryBgColor = [254, 242, 242];
    }

    // Background
    doc.setFillColor(categoryBgColor[0], categoryBgColor[1], categoryBgColor[2]);
    doc.rect(margin, y, pageWidth - (margin * 2), 18, 'F');

    // Number
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.text(`#${(index + 1).toString().padStart(2, '0')}`, margin + 3, y + 5);

    // Name
    doc.setFontSize(10);
    doc.setTextColor(30, 41, 59);
    doc.text(analysis.customerData.fullName, margin + 3, y + 11);

    // CPF
    doc.setFontSize(8);
    doc.setTextColor(71, 85, 105);
    doc.text(analysis.customerData.cpf, margin + 3, y + 16);

    // Category badge
    doc.setFontSize(8);
    doc.setTextColor(categoryColor[0], categoryColor[1], categoryColor[2]);
    doc.text(analysis.category.toUpperCase(), pageWidth - margin - 35, y + 7);

    // Score
    doc.setFontSize(10);
    doc.text(`${analysis.score} pts`, pageWidth - margin - 35, y + 14);

    // Time
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.text(analysis.time, pageWidth - margin - 3, y + 11, { align: 'right' });

    y += 22;
  });

  // ========== FOOTER ==========
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    
    const footerY = pageHeight - 15;
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.3);
    doc.line(margin, footerY, pageWidth - margin, footerY);
    
    doc.setFontSize(7);
    doc.setTextColor(148, 163, 184);
    doc.text(
      `Documento gerado em ${new Date().toLocaleDateString('pt-BR')} às ${new Date().toLocaleTimeString('pt-BR')}`,
      margin,
      footerY + 5
    );
    doc.text(`Página ${i} de ${totalPages}`, pageWidth - margin, footerY + 5, { align: 'right' });
  }

  // Save
  doc.save(`Relatorio_Diario_${date.replace(/\//g, '-')}.pdf`);
}
