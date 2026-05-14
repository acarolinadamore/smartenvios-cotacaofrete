import axios from "axios"

jest.mock("axios")
const mockedAxios = axios as jest.Mocked<typeof axios>

async function calcularFrete(
  cepOrigem: string,
  cepDestino: string,
  volumes: object[],
  amount: number,
) {
  const { data } = await axios.post("/api/calcular-frete", {
    token: "vY5FvqbFwJoCgPRCihhkylyykset2yfn",
    zip_code_start: cepOrigem.replace(/\D/g, ""),
    zip_code_end: cepDestino.replace(/\D/g, ""),
    volumes,
    amount,
  })
  return data
}

const mockCotacoes = [
  { id: "1", name: "Carriers", price: 32.5, deadline: 3, logo_url: "", rating: 4.34, document: "NF/DC", delivery_date: "16/05/26" },
  { id: "2", name: "Carriers", price: 48.9, deadline: 5, logo_url: "", rating: 4.1, document: "NF/DC", delivery_date: "18/05/26" },
]

const volume = { quantity: 1, length: 10, height: 10, weight: 1, width: 10, price: 100 }

describe("calcularFrete", () => {
  afterEach(() => jest.clearAllMocks())

  it("retorna lista de cotações com sucesso", async () => {
    mockedAxios.post.mockResolvedValueOnce({ data: mockCotacoes })

    const result = await calcularFrete("13660-088", "79100-380", [volume], 100)

    expect(result).toEqual(mockCotacoes)
    expect(mockedAxios.post).toHaveBeenCalledWith(
      "/api/calcular-frete",
      expect.objectContaining({
        zip_code_start: "13660088",
        zip_code_end: "79100380",
        amount: 100,
      }),
    )
  })

  it("remove hífen do CEP antes de enviar", async () => {
    mockedAxios.post.mockResolvedValueOnce({ data: mockCotacoes })

    await calcularFrete("13660-088", "79100-380", [volume], 100)

    expect(mockedAxios.post).toHaveBeenCalledWith(
      "/api/calcular-frete",
      expect.objectContaining({
        zip_code_start: "13660088",
        zip_code_end: "79100380",
      }),
    )
  })

  it("inclui o token no payload", async () => {
    mockedAxios.post.mockResolvedValueOnce({ data: mockCotacoes })

    await calcularFrete("13660088", "79100380", [volume], 100)

    expect(mockedAxios.post).toHaveBeenCalledWith(
      "/api/calcular-frete",
      expect.objectContaining({ token: "vY5FvqbFwJoCgPRCihhkylyykset2yfn" }),
    )
  })

  it("lança erro quando a API falha", async () => {
    mockedAxios.post.mockRejectedValueOnce(new Error("Network Error"))

    await expect(
      calcularFrete("13660088", "79100380", [volume], 100)
    ).rejects.toThrow("Network Error")
  })
})
