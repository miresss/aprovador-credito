interface CPFBlock {
  cpf: string;
  timestamp: number;
  expiresAt: number;
}

const BLOCK_DURATION = 48 * 60 * 60 * 1000; // 48 horas em milissegundos
const STORAGE_KEY = 'cpf_blocks';

export function checkCPFBlock(cpf: string): { blocked: boolean; hoursRemaining?: number } {
  const blocks: CPFBlock[] = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
  const now = Date.now();

  // Limpar bloqueios expirados
  const activeBlocks = blocks.filter(block => block.expiresAt > now);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(activeBlocks));

  // Verificar se o CPF está bloqueado
  const cpfBlock = activeBlocks.find(block => block.cpf === cpf);
  
  if (cpfBlock) {
    const hoursRemaining = Math.ceil((cpfBlock.expiresAt - now) / (1000 * 60 * 60));
    return { blocked: true, hoursRemaining };
  }

  return { blocked: false };
}

export function blockCPF(cpf: string): void {
  const blocks: CPFBlock[] = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
  const now = Date.now();

  // Remover bloqueio antigo do mesmo CPF se existir
  const filteredBlocks = blocks.filter(block => block.cpf !== cpf);

  // Adicionar novo bloqueio
  const newBlock: CPFBlock = {
    cpf,
    timestamp: now,
    expiresAt: now + BLOCK_DURATION,
  };

  filteredBlocks.push(newBlock);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(filteredBlocks));
}

export function formatHoursRemaining(hours: number): string {
  if (hours < 1) {
    return 'menos de 1 hora';
  } else if (hours === 1) {
    return '1 hora';
  } else if (hours < 24) {
    return `${hours} horas`;
  } else {
    const days = Math.floor(hours / 24);
    const remainingHours = hours % 24;
    
    if (remainingHours === 0) {
      return days === 1 ? '1 dia' : `${days} dias`;
    } else {
      return days === 1 
        ? `1 dia e ${remainingHours}h` 
        : `${days} dias e ${remainingHours}h`;
    }
  }
}
