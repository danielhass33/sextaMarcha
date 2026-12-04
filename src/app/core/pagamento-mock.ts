/** Valor de tela. Não é cobrado, não vai ao Firebase e não entra na matrícula. */
export const VALOR_MOCK_CENTAVOS = 1000;

export interface PagamentoMock {
  valorCentavos: number;
  moeda: "BRL";
  confirmado: true;
}

/** Confirma só na memória. Não chama gateway. */
export function confirmarPagamentoMock(): PagamentoMock {
  if (!Number.isSafeInteger(VALOR_MOCK_CENTAVOS) || VALOR_MOCK_CENTAVOS <= 0) {
    throw new Error("Valor simulado inválido.");
  }
  return {
    valorCentavos: VALOR_MOCK_CENTAVOS,
    moeda: "BRL",
    confirmado: true,
  };
}
