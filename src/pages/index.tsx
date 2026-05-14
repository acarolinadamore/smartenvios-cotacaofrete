import { useState } from "react"
import { Input, Button } from "antd"
import Image from "next/image"
import { useRouter } from "next/router"
import Layout from "@/components/Layout"
import { useFrete } from "@/contexts/FreteContext"
import { calcularFrete } from "@/services/freteService"
import type { Cotacao } from "@/contexts/FreteContext"
import styles from "@/styles/Cotacao.module.css"

interface Volume {
  quantity: number
  length: number
  height: number
  weight: number
  width: number
  price: number
}

const volumeInicial: Volume = {
  quantity: 0,
  length: 0,
  height: 0,
  weight: 0,
  width: 0,
  price: 0,
}

export default function Cotacao() {
  const router = useRouter()
  const {
    setCotacoes,
    setCepOrigem,
    setCepDestino,
    setVolumes,
    setCotacaoSelecionada,
  } = useFrete()
  const [cepOrigem, setCepOrigemLocal] = useState("13660088")
  const [cepDestino, setCepDestinoLocal] = useState("")
  const [volumes, setVolumesLocal] = useState<Volume[]>([{ ...volumeInicial }])
  const [resultados, setResultados] = useState<Cotacao[]>([])
  const [carregando, setCarregando] = useState(false)
  const [erro, setErro] = useState("")

  function adicionarVolume() {
    setVolumesLocal([...volumes, { ...volumeInicial }])
  }

  function removerVolume(index: number) {
    setVolumesLocal(volumes.filter((_, i) => i !== index))
  }

  function atualizarVolume(index: number, campo: keyof Volume, valor: string) {
    const novos = [...volumes]
    novos[index] = { ...novos[index], [campo]: Number(valor) }
    setVolumesLocal(novos)
  }

  async function realizarCotacao() {
    setErro("")
    setCarregando(true)
    try {
      const amount = volumes.reduce((acc, v) => acc + v.price, 0)
      const data = await calcularFrete(cepOrigem, cepDestino, volumes, amount)
      setResultados(data)
      setCotacoes(data)
      setCepOrigem(cepOrigem)
      setCepDestino(cepDestino)
      setVolumes(volumes)
    } catch (e: unknown) {
      const err = e as { response?: { data?: { message?: string }; status?: number } }
      const mensagem =
        err?.response?.data?.message ||
        "Erro ao conectar com a API. Verifique o console para mais detalhes."
      console.error("Erro na API:", err?.response ?? e)
      setErro(mensagem)
    } finally {
      setCarregando(false)
    }
  }

  function selecionarCotacao(cotacao: Cotacao) {
    setCotacaoSelecionada(cotacao)
    router.push("/contratacao")
  }

  return (
    <Layout>
      <div className={styles.pagina}>
        <p className={styles.breadcrumb}>
          <span className={styles.breadcrumbAtual}>
            <Image src="/icons/calculadora-preta.png" alt="" width={14} height={14} style={{ width: 14, height: 14, opacity: 1, transform: "rotate(0deg)" }} />
            Cotação de frete
          </span>
        </p>
        {/* CEPs */}
        <div className={styles.cardCep}>
          <div className={styles.cepContainer}>
            <div className={styles.campo}>
              <label>
                Seu CEP <span className={styles.obrigatorio}>*</span>
              </label>
              <input
                placeholder="00000-000"
                value={cepOrigem}
                onChange={(e) => setCepOrigemLocal(e.target.value)}
              />
            </div>
            <Image src="/icons/seta-colorida.png" alt="" width={24} height={24} style={{ width: 24, height: 24, transform: "rotate(0deg)", opacity: 1 }} />
            <div className={styles.campo}>
              <label>
                CEP do comprador <span className={styles.obrigatorio}>*</span>
              </label>
              <input
                placeholder="00000-000"
                value={cepDestino}
                onChange={(e) => setCepDestinoLocal(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Volumes */}
        {volumes.map((vol, index) => (
          <div key={index} className={styles.cardVolume}>
            <div className={styles.volumeHeader}>
              <span className={styles.volumeTitulo}>Volume #{index + 1}</span>
              <button
                className={styles.remover}
                onClick={() => removerVolume(index)}
              >
                <Image src="/icons/remover.png" alt="" width={16} height={16} />
                Remover volume
              </button>
            </div>
            <div className={styles.inputsContainer}>
              <div className={styles.grid3}>
                <div className={styles.campo}>
                  <label>
                    Quantidade <span className={styles.obrigatorio}>*</span>
                  </label>
                  <Input
                    variant="borderless"
                    type="number"
                    placeholder="0"
                    value={vol.quantity || ""}
                    onChange={(e) =>
                      atualizarVolume(index, "quantity", e.target.value)
                    }
                  />
                </div>
                <div className={styles.campo}>
                  <label>
                    Peso <span className={styles.obrigatorio}>*</span>
                  </label>
                  <Input
                    variant="borderless"
                    type="number"
                    placeholder="0kg"
                    value={vol.weight || ""}
                    onChange={(e) =>
                      atualizarVolume(index, "weight", e.target.value)
                    }
                  />
                </div>
                <div className={styles.campo}>
                  <label>
                    Valor total da nota{" "}
                    <span className={styles.obrigatorio}>*</span>
                  </label>
                  <Input
                    variant="borderless"
                    type="number"
                    placeholder="R$ 00,00"
                    value={vol.price || ""}
                    onChange={(e) =>
                      atualizarVolume(index, "price", e.target.value)
                    }
                  />
                </div>
              </div>
              <div className={styles.grid3}>
                <div className={styles.campo}>
                  <label>
                    Altura <span className={styles.obrigatorio}>*</span>
                  </label>
                  <Input
                    variant="borderless"
                    type="number"
                    placeholder="00cm"
                    value={vol.height || ""}
                    onChange={(e) =>
                      atualizarVolume(index, "height", e.target.value)
                    }
                  />
                </div>
                <div className={styles.campo}>
                  <label>
                    Largura <span className={styles.obrigatorio}>*</span>
                  </label>
                  <Input
                    variant="borderless"
                    type="number"
                    placeholder="00cm"
                    value={vol.width || ""}
                    onChange={(e) =>
                      atualizarVolume(index, "width", e.target.value)
                    }
                  />
                </div>
                <div className={styles.campo}>
                  <label>
                    Comprimento <span className={styles.obrigatorio}>*</span>
                  </label>
                  <Input
                    variant="borderless"
                    type="number"
                    placeholder="00cm"
                    value={vol.length || ""}
                    onChange={(e) =>
                      atualizarVolume(index, "length", e.target.value)
                    }
                  />
                </div>
              </div>
            </div>
          </div>
        ))}

        {/* Ações */}
        <div className={styles.acoes}>
          <Button className={styles.btnAdicionar} onClick={adicionarVolume}>
            <Image src="/icons/botao-mais.png" alt="" width={16} height={16} />
            Adicionar outro volume
          </Button>
          <Button
            className={styles.btnCotar}
            onClick={realizarCotacao}
            disabled={carregando}
          >
            <Image src="/icons/calculadora-branca.png" alt="" width={16} height={16} />
            {carregando ? "Cotando..." : "Realizar cotação"}
          </Button>
        </div>

        {/* Resultados */}
        {resultados.length > 0 && (
          <>
            <div className={styles.cardResultado}>
              {resultados.map((r: Cotacao, i: number) => (
                <div key={i} className={styles.resultado}>
                  <div className={styles.transportadora}>
                    {r.logo_url ? (
                      <Image src={r.logo_url} alt={r.name} width={40} height={40} />
                    ) : (
                      <Image src="/icons/Carriers.png" alt={r.name} width={40} height={40} />
                    )}
                    <div>
                      <span className={styles.transportadoraNome}>{r.name}</span>
                      <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                        <Image src="/icons/star.png" alt="star" width={12} height={12} />
                        <span style={{ fontSize: 12 }}>{r.rating}</span>
                      </div>
                    </div>
                  </div>
                  <div className={styles.info}>
                    <small>Valor</small>
                    <strong>R$ {r.price}</strong>
                  </div>
                  <div className={styles.info}>
                    <small>Prazo</small>
                    <strong>{r.deadline} dias úteis</strong>
                  </div>
                  <div className={styles.info}>
                    <small>Documento</small>
                    <strong>{r.document}</strong>
                  </div>
                  <div className={styles.info}>
                    <small>Previsão</small>
                    <strong>{r.delivery_date}</strong>
                  </div>
                  <Button
                    className={styles.btnSelecionar}
                    onClick={() => selecionarCotacao(r)}
                  >
                    Selecionar
                  </Button>
                </div>
              ))}
            </div>
            <p className={styles.notaTransporte}>
              *Os serviços de transporte serão atualizados automáticamente em caso de alterarações nas configurações da cotação. (Implementação Opcional)
            </p>
          </>
        )}

        {erro && <p className={styles.erro}>{erro}</p>}
      </div>
    </Layout>
  )
}
