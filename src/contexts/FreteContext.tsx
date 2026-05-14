import { createContext, useContext, useState, ReactNode } from "react"

export interface Volume {
  quantity: number
  length: number
  height: number
  weight: number
  width: number
  price: number
}

export interface Cotacao {
  id: string
  name: string
  price: number
  deadline: number
  logo_url: string
  rating: number
  document: string
  delivery_date: string
}

interface FreteContextData {
  volumes: Volume[]
  setVolumes: (v: Volume[]) => void
  cotacoes: Cotacao[]
  setCotacoes: (c: Cotacao[]) => void
  cotacaoSelecionada: Cotacao | null
  setCotacaoSelecionada: (c: Cotacao | null) => void
  cepOrigem: string
  setCepOrigem: (s: string) => void
  cepDestino: string
  setCepDestino: (s: string) => void
}

const FreteContext = createContext<FreteContextData>({} as FreteContextData)

export function FreteProvider({ children }: { children: ReactNode }) {
  const [volumes, setVolumes] = useState<Volume[]>([])
  const [cotacoes, setCotacoes] = useState<Cotacao[]>([])
  const [cotacaoSelecionada, setCotacaoSelecionada] = useState<Cotacao | null>(
    null,
  )
  const [cepOrigem, setCepOrigem] = useState("")
  const [cepDestino, setCepDestino] = useState("")

  return (
    <FreteContext.Provider
      value={{
        volumes,
        setVolumes,
        cotacoes,
        setCotacoes,
        cotacaoSelecionada,
        setCotacaoSelecionada,
        cepOrigem,
        setCepOrigem,
        cepDestino,
        setCepDestino,
      }}
    >
      {children}
    </FreteContext.Provider>
  )
}

export const useFrete = () => useContext(FreteContext)
