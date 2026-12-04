/** Mesmo valor da tela. A matrícula só segue se este mock estiver confirmado. */
export const VALOR_MOCK_CENTAVOS = 1000;

export function pagamentoMockAceito(value: unknown): boolean {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const pagamento = value as {
    valorCentavos?: unknown;
    moeda?: unknown;
    confirmado?: unknown;
  };
  return (
    pagamento.confirmado === true &&
    pagamento.moeda === "BRL" &&
    pagamento.valorCentavos === VALOR_MOCK_CENTAVOS
  );
}
