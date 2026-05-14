export function validarEmail(email: string): boolean {
  return /\S+@\S+\.\S+/.test(email)
}

interface CamposFormulario {
  remDocumento: string
  remNome: string
  destDocumento: string
  destNome: string
  destEmail: string
  destCelular: string
  destNumero: string
  destComplemento: string
}

export function validarFormulario(campos: Partial<CamposFormulario>): Record<string, string> {
  const erros: Record<string, string> = {}
  if (!campos.remDocumento) erros.remDocumento = "Obrigatório"
  if (!campos.remNome) erros.remNome = "Obrigatório"
  if (!campos.destDocumento) erros.destDocumento = "Obrigatório"
  if (!campos.destNome) erros.destNome = "Obrigatório"
  if (!validarEmail(campos.destEmail || "")) erros.destEmail = "E-mail inválido"
  if (!campos.destCelular) erros.destCelular = "Obrigatório"
  if (!campos.destNumero) erros.destNumero = "Obrigatório"
  if (!campos.destComplemento) erros.destComplemento = "Obrigatório"
  return erros
}
