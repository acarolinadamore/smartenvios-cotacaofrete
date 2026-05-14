import { render, screen, fireEvent, waitFor } from "@testing-library/react"
import { useRouter } from "next/router"
import { useFrete } from "@/contexts/FreteContext"

jest.mock("next/router", () => ({ useRouter: jest.fn() }))
jest.mock("@/contexts/FreteContext")
jest.mock("next/image", () => ({
  __esModule: true,
  default: (props: React.ImgHTMLAttributes<HTMLImageElement>) => <img {...props} />,
}))
jest.mock("@/components/Layout", () => ({
  __esModule: true,
  default: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}))

const mockPush = jest.fn()
const mockContextBase = {
  volumes: [],
  setVolumes: jest.fn(),
  cotacoes: [],
  setCotacoes: jest.fn(),
  cotacaoSelecionada: null,
  setCotacaoSelecionada: jest.fn(),
  cepOrigem: "13660-088",
  setCepOrigem: jest.fn(),
  cepDestino: "79100-380",
  setCepDestino: jest.fn(),
}

beforeEach(() => {
  ;(useRouter as jest.Mock).mockReturnValue({ push: mockPush })
  ;(useFrete as jest.Mock).mockReturnValue(mockContextBase)
  jest.clearAllMocks()
})

describe("Navegação - página de cotação", () => {
  it("botão 'Realizar cotação' existe e está habilitado", async () => {
    const { default: Cotacao } = await import("@/pages/index")
    jest.mock("@/services/freteService", () => ({
      calcularFrete: jest.fn().mockResolvedValue([]),
    }))
    render(<Cotacao />)
    const btn = screen.getByRole("button", { name: /realizar cotação/i })
    expect(btn).toBeInTheDocument()
    expect(btn).not.toBeDisabled()
  })

  it("botão 'Adicionar outro volume' adiciona um volume", async () => {
    const { default: Cotacao } = await import("@/pages/index")
    render(<Cotacao />)
    const btnAdicionar = screen.getByRole("button", { name: /adicionar outro volume/i })
    fireEvent.click(btnAdicionar)
    const volumes = screen.getAllByText(/Volume #/i)
    expect(volumes.length).toBe(2)
  })
})

describe("Navegação - página de contratação", () => {
  it("breadcrumb 'Cotação de Frete' navega para a home ao clicar", async () => {
    const { default: Contratacao } = await import("@/pages/contratacao")
    render(<Contratacao />)
    const link = screen.getByText(/cotação de frete/i)
    fireEvent.click(link)
    expect(mockPush).toHaveBeenCalledWith("/")
  })

  it("botão 'Realizar nova cotação' limpa contexto e vai para home", async () => {
    const { default: Contratacao } = await import("@/pages/contratacao")
    render(<Contratacao />)
    const btn = screen.getByRole("button", { name: /realizar nova cotação/i })
    fireEvent.click(btn)

    await waitFor(() => {
      expect(mockContextBase.setCotacoes).toHaveBeenCalledWith([])
      expect(mockContextBase.setCotacaoSelecionada).toHaveBeenCalledWith(null)
      expect(mockPush).toHaveBeenCalledWith("/")
    })
  })

  it("botão 'Editar' navega de volta para home", async () => {
    const { default: Contratacao } = await import("@/pages/contratacao")
    render(<Contratacao />)
    const btn = screen.getByRole("button", { name: /editar/i })
    fireEvent.click(btn)
    expect(mockPush).toHaveBeenCalledWith("/")
  })

  it("exibe campos de remetente e destinatário", async () => {
    const { default: Contratacao } = await import("@/pages/contratacao")
    render(<Contratacao />)
    expect(screen.getByText(/informações de envio/i)).toBeInTheDocument()
    expect(screen.getByText(/remetente/i)).toBeInTheDocument()
    expect(screen.getByText(/destinatário/i)).toBeInTheDocument()
  })
})
