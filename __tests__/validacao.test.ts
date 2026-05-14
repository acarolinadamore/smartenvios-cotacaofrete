import { maskCpfCnpj, maskCelular } from "@/utils/masks"
import { validarEmail, validarFormulario } from "@/utils/validations"

describe("Máscara CPF/CNPJ", () => {
  it("formata CPF corretamente", () => {
    expect(maskCpfCnpj("12345678901")).toBe("123.456.789-01")
  })

  it("formata CNPJ corretamente", () => {
    expect(maskCpfCnpj("12345678000195")).toBe("12.345.678/0001-95")
  })

  it("ignora caracteres não numéricos", () => {
    expect(maskCpfCnpj("123.456.789-01")).toBe("123.456.789-01")
  })

  it("limita a 14 dígitos", () => {
    expect(maskCpfCnpj("123456789012345")).toBe("12.345.678/9012-34")
  })

  it("retorna vazio para string vazia", () => {
    expect(maskCpfCnpj("")).toBe("")
  })
})

describe("Máscara Celular", () => {
  it("formata celular com 11 dígitos", () => {
    expect(maskCelular("11999998888")).toBe("(11) 99999-8888")
  })

  it("formata celular parcial", () => {
    expect(maskCelular("11999")).toBe("(11) 999")
  })

  it("ignora caracteres não numéricos", () => {
    expect(maskCelular("(11) 99999-8888")).toBe("(11) 99999-8888")
  })

  it("retorna vazio para string vazia", () => {
    expect(maskCelular("")).toBe("")
  })
})

describe("Validação de e-mail", () => {
  it("aceita e-mail válido", () => {
    expect(validarEmail("teste@email.com")).toBe(true)
  })

  it("rejeita e-mail sem @", () => {
    expect(validarEmail("testeemail.com")).toBe(false)
  })

  it("rejeita e-mail sem domínio", () => {
    expect(validarEmail("teste@")).toBe(false)
  })

  it("rejeita string vazia", () => {
    expect(validarEmail("")).toBe(false)
  })
})

describe("Validação de campos obrigatórios", () => {
  const validar = validarFormulario

  it("retorna erros quando todos os campos estão vazios", () => {
    const erros = validar({})
    expect(Object.keys(erros).length).toBeGreaterThan(0)
  })

  it("não retorna erros com todos os campos preenchidos corretamente", () => {
    const erros = validar({
      remDocumento: "123.456.789-01",
      remNome: "João Silva",
      destDocumento: "987.654.321-00",
      destNome: "Maria Souza",
      destEmail: "maria@email.com",
      destCelular: "(11) 99999-8888",
      destNumero: "42",
      destComplemento: "Apto 3",
    })
    expect(erros).toEqual({})
  })

  it("aponta e-mail inválido mesmo com outros campos preenchidos", () => {
    const erros = validar({
      remDocumento: "123.456.789-01",
      remNome: "João",
      destDocumento: "987.654.321-00",
      destNome: "Maria",
      destEmail: "email-invalido",
      destCelular: "(11) 99999-8888",
      destNumero: "42",
      destComplemento: "Apto 3",
    })
    expect(erros.destEmail).toBe("E-mail inválido")
    expect(Object.keys(erros).length).toBe(1)
  })
})
