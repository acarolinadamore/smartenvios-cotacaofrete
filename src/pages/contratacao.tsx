import { useState, useEffect } from "react"
import { useRouter } from "next/router"
import { Input, Button } from "antd"
import Layout from "@/components/Layout"
import { useFrete } from "@/contexts/FreteContext"
import { maskCpfCnpj, maskCelular } from "@/utils/masks"
import { validarFormulario } from "@/utils/validations"
import styles from "@/styles/Contratacao.module.css"
import Image from "next/image"

export default function Contratacao() {
  const router = useRouter()
  const {
    cotacaoSelecionada,
    cotacoes,
    setCotacoes,
    setCotacaoSelecionada,
    volumes,
    setVolumes,
    cepOrigem,
    setCepOrigem,
    cepDestino,
    setCepDestino,
  } = useFrete()

  const [remetente, setRemetente] = useState({ documento: "", nome: "" })
  const [destinatario, setDestinatario] = useState({
    documento: "",
    nome: "",
    email: "",
    celular: "",
    cep: cepDestino,
    logradouro: "",
    numero: "",
    complemento: "",
    bairro: "",
    cidade: "",
    observacao: "",
  })
  const [mostrarOutros, setMostrarOutros] = useState(false)
  const [erros, setErros] = useState<Record<string, string>>({})

  const pesoTotal = volumes.reduce((acc, v) => acc + v.weight * v.quantity, 0)
  const valorTotal = volumes.reduce((acc, v) => acc + v.price, 0)

  const [valoresDeclarados, setValoresDeclarados] = useState<number[]>(
    volumes.map((v) => v.price)
  )
  const somaDeclarada = valoresDeclarados.reduce((acc, v) => acc + v, 0)
  const temDivergencia = Math.abs(somaDeclarada - valorTotal) > 0.01

  useEffect(() => {
    const cep = cepDestino.replace(/\D/g, "")
    if (cep.length !== 8) return
    fetch(`https://viacep.com.br/ws/${cep}/json/`)
      .then((r) => r.json())
      .then((data) => {
        if (!data.erro) {
          setDestinatario((prev) => ({
            ...prev,
            cep: cepDestino,
            logradouro: data.logradouro || "",
            bairro: data.bairro || "",
            cidade: data.localidade || "",
          }))
        }
      })
      .catch(() => {})
  }, [cepDestino])

  function validar(): boolean {
    const e = validarFormulario({
      remDocumento: remetente.documento,
      remNome: remetente.nome,
      destDocumento: destinatario.documento,
      destNome: destinatario.nome,
      destEmail: destinatario.email,
      destCelular: destinatario.celular,
      destNumero: destinatario.numero,
      destComplemento: destinatario.complemento,
    })
    setErros(e)
    return Object.keys(e).length === 0
  }

  function criarPedido() {
    if (!validar()) return
    const pedido = {
      quote_service_id: cotacaoSelecionada?.id || "",
      customer_id: "",
      type: "",
      freightContentStatement: {
        documentType:
          remetente.documento.replace(/\D/g, "").length <= 11 ? "CPF" : "CNPJ",
        destiny_document: destinatario.documento,
        destiny_name: destinatario.nome,
        destiny_email: destinatario.email,
        destiny_zipcode: destinatario.cep,
        destiny_street: destinatario.logradouro,
        destiny_number: destinatario.numero,
        destiny_neighborhood: destinatario.bairro,
        destiny_city: destinatario.cidade,
        items: valoresDeclarados.map((price, i) => ({
          amount: volumes[i]?.quantity ?? 0,
          weight: volumes[i]?.weight ?? 0,
          height: volumes[i]?.height ?? 0,
          width: volumes[i]?.width ?? 0,
          length: volumes[i]?.length ?? 0,
          description: "",
          unit_price: price,
          total_price: price * (volumes[i]?.quantity ?? 0),
        })),
        sender_document: remetente.documento,
        sender_name: remetente.nome,
        sender_email: "",
        sender_phone: "",
        sender_zipcode: cepOrigem,
        sender_number: "",
        sender_city: "",
        sender_neighborhood: "",
        sender_street: "",
        sender_state: "",
        sender_complement: "",
        destiny_phone: destinatario.celular,
        destiny_complement: destinatario.complemento,
        observation: destinatario.observacao,
      },
    }
    console.log("Pedido:", pedido)
    alert("Pedido criado! Veja o console.")
  }

  function novaCotacao() {
    setCotacoes([])
    setCotacaoSelecionada(null)
    setVolumes([])
    setCepOrigem("")
    setCepDestino("")
    router.push("/")
  }

  return (
    <Layout>
      <div className={styles.pagina}>
        <p className={styles.breadcrumb}>
          <span onClick={() => router.push("/")} className={styles.breadcrumbLink}>
            <Image src="/icons/Calculadora.png" alt="" width={14} height={14} style={{ width: 14, height: 14, opacity: 1, transform: "rotate(0deg)" }} />
            Cotação de Frete
          </span>
          {" / "}
          <span className={styles.breadcrumbAtual}>
            <Image src="/icons/Send.png" alt="" width={14} height={14} style={{ width: 14, height: 14, opacity: 1, transform: "rotate(0deg)" }} />
            Contratação
          </span>
        </p>

        <p className={styles.secaoTitulo}>Cotação Selecionada</p>

        <div className={styles.card}>
          <div className={styles.origemDestino}>
            <Image src="/icons/Flag.png" alt="" width={36} height={36} style={{ width: 36, height: 36, opacity: 1, transform: "rotate(0deg)" }} />
            <div>
              <small>Origem</small>
              <strong>{cepOrigem || "—"}</strong>
            </div>
            <div className={styles.linha} />
            <Image src="/icons/Flag.png" alt="" width={36} height={36} style={{ width: 36, height: 36, opacity: 1, transform: "rotate(0deg)" }} />
            <div>
              <small>Destino</small>
              <strong>{cepDestino || "—"}</strong>
            </div>
          </div>

          <div className={styles.transportadoras}>
            {(mostrarOutros ? cotacoes : cotacoes.slice(0, 1)).map((c, i) => (
              <div
                key={i}
                className={`${styles.itemTransportadora} ${cotacaoSelecionada?.id === c.id ? styles.selecionado : ""}`}
              >
                <div className={styles.transportadoraInfo}>
                  <Image src="/icons/Carriers.png" alt={c.name} width={40} height={40} />
                  <div>
                    <span className={styles.transportadoraNome}>{c.name}</span>
                    <span>⭐ {c.rating}</span>
                  </div>
                </div>
                <div className={styles.info}>
                  <small>Valor</small>
                  <strong>R$ {c.price}</strong>
                </div>
                <div className={styles.info}>
                  <small>Prazo</small>
                  <strong>{c.deadline} dias úteis</strong>
                </div>
                <div className={styles.info}>
                  <small>Documento</small>
                  <strong>{c.document}</strong>
                </div>
                <div className={styles.info}>
                  <small>Previsão</small>
                  <strong>{c.delivery_date}</strong>
                </div>
                <Button
                  className={cotacaoSelecionada?.id === c.id ? styles.btnSelecionado : styles.btnSelecionar}
                  onClick={() => setCotacaoSelecionada(c)}
                >
                  {cotacaoSelecionada?.id === c.id ? "Selecionado" : "Selecionar"}
                </Button>
              </div>
            ))}
          </div>

          <Button className={styles.btnMostrarOutros} onClick={() => setMostrarOutros(!mostrarOutros)}>
            {mostrarOutros ? "▲ Mostrar menos" : "▼ Mostrar outros transportes"}
          </Button>

          <table className={styles.tabela}>
            <thead>
              <tr>
                <th></th>
                <th>Quantidade</th>
                <th>Dimensões (cm)</th>
                <th>Peso (kg)</th>
                <th>Valor *</th>
                <th>Declaração *</th>
              </tr>
            </thead>
            <tbody>
              {volumes.map((v, i) => (
                <tr key={i}>
                  <td>Volume {i + 1}</td>
                  <td>{v.quantity}</td>
                  <td>{v.length} x {v.width} x {v.height}</td>
                  <td>{v.weight} kg</td>
                  <td>
                    <Input
                      variant="borderless"
                      className={styles.inputTabela}
                      value={valoresDeclarados[i] ?? v.price}
                      onChange={(e) => {
                        const novos = [...valoresDeclarados]
                        novos[i] = Number(e.target.value.replace(/[^0-9.]/g, ""))
                        setValoresDeclarados(novos)
                      }}
                    />
                  </td>
                  <td>
                    <Input
                      variant="borderless"
                      className={styles.inputTabela}
                      placeholder="Ex: Camisa e Sapato"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className={styles.totais}>
            <span>Peso total do envio: <strong>{pesoTotal}kg</strong></span>
            <span>Valor total: <strong>R$ {valorTotal.toFixed(2)}</strong></span>
          </div>
          {temDivergencia && (
            <p className={styles.msgDivergencia}>
              Em caso de divergência entre a soma dos valores dos volumes e o valor total da nota, o valor total da nota prevalecerá.
            </p>
          )}

          <Button className={styles.btnEditar} onClick={() => router.push("/")}>
            <Image src="/icons/editar.png" alt="" width={14} height={14} />
            Editar
          </Button>
        </div>

        <p className={styles.secaoTituloEnvio}>Informações de envio</p>

        <div className={styles.card}>
          <p className={styles.subTitulo}>Remetente</p>
          <div className={styles.grid2}>
            <div className={styles.campo}>
              <label>CNPJ/CPF <span className={styles.obrigatorio}>*</span></label>
              <Input
                variant="borderless"
                placeholder="Digite aqui"
                value={remetente.documento}
                onChange={(e) => setRemetente({ ...remetente, documento: maskCpfCnpj(e.target.value) })}
              />
              {erros.remDocumento && <span className={styles.erroField}>{erros.remDocumento}</span>}
            </div>
            <div className={styles.campo}>
              <label>Nome <span className={styles.obrigatorio}>*</span></label>
              <Input
                variant="borderless"
                placeholder="Digite aqui"
                value={remetente.nome}
                onChange={(e) => setRemetente({ ...remetente, nome: e.target.value })}
              />
              {erros.remNome && <span className={styles.erroField}>{erros.remNome}</span>}
            </div>
          </div>

          <p className={styles.subTitulo}>Destinatário</p>
          <div className={styles.grid4}>
            <div className={styles.campo}>
              <label>CNPJ/CPF <span className={styles.obrigatorio}>*</span></label>
              <Input
                variant="borderless"
                placeholder="Digite aqui"
                value={destinatario.documento}
                onChange={(e) => setDestinatario({ ...destinatario, documento: maskCpfCnpj(e.target.value) })}
              />
              {erros.destDocumento && <span className={styles.erroField}>{erros.destDocumento}</span>}
            </div>
            <div className={styles.campo}>
              <label>Nome <span className={styles.obrigatorio}>*</span></label>
              <Input
                variant="borderless"
                placeholder="Digite aqui"
                value={destinatario.nome}
                onChange={(e) => setDestinatario({ ...destinatario, nome: e.target.value })}
              />
              {erros.destNome && <span className={styles.erroField}>{erros.destNome}</span>}
            </div>
            <div className={styles.campo}>
              <label>E-mail <span className={styles.obrigatorio}>*</span></label>
              <Input
                variant="borderless"
                placeholder="nome@email.com"
                value={destinatario.email}
                onChange={(e) => setDestinatario({ ...destinatario, email: e.target.value })}
              />
              {erros.destEmail && <span className={styles.erroField}>{erros.destEmail}</span>}
            </div>
            <div className={styles.campo}>
              <label>Celular <span className={styles.obrigatorio}>*</span></label>
              <Input
                variant="borderless"
                placeholder="(00) 00000-0000"
                value={destinatario.celular}
                onChange={(e) => setDestinatario({ ...destinatario, celular: maskCelular(e.target.value) })}
              />
              {erros.destCelular && <span className={styles.erroField}>{erros.destCelular}</span>}
            </div>
          </div>
          <div className={styles.grid4}>
            <div className={styles.campo}>
              <label>CEP <span className={styles.obrigatorio}>*</span></label>
              <Input variant="borderless" placeholder="Autopreenchido" disabled value={destinatario.cep} />
            </div>
            <div className={styles.campo}>
              <label>Logradouro <span className={styles.obrigatorio}>*</span></label>
              <Input variant="borderless" placeholder="Autopreenchido" disabled value={destinatario.logradouro} />
            </div>
            <div className={styles.campo}>
              <label>Número <span className={styles.obrigatorio}>*</span></label>
              <Input
                variant="borderless"
                placeholder="123"
                value={destinatario.numero}
                onChange={(e) => setDestinatario({ ...destinatario, numero: e.target.value.replace(/\D/g, "") })}
              />
              {erros.destNumero && <span className={styles.erroField}>{erros.destNumero}</span>}
            </div>
            <div className={styles.campo}>
              <label>Complemento <span className={styles.obrigatorio}>*</span></label>
              <Input
                variant="borderless"
                placeholder="Digite o complemento"
                value={destinatario.complemento}
                onChange={(e) => setDestinatario({ ...destinatario, complemento: e.target.value })}
              />
              {erros.destComplemento && <span className={styles.erroField}>{erros.destComplemento}</span>}
            </div>
          </div>
          <div className={styles.grid3}>
            <div className={styles.campo}>
              <label>Bairro <span className={styles.obrigatorio}>*</span></label>
              <Input variant="borderless" placeholder="Autopreenchido" disabled value={destinatario.bairro} />
            </div>
            <div className={styles.campo}>
              <label>Cidade <span className={styles.obrigatorio}>*</span></label>
              <Input variant="borderless" placeholder="Autopreenchido" disabled value={destinatario.cidade} />
            </div>
            <div className={styles.campo}>
              <label>Observação</label>
              <Input
                variant="borderless"
                placeholder="Digite a observação"
                value={destinatario.observacao}
                onChange={(e) => setDestinatario({ ...destinatario, observacao: e.target.value })}
              />
            </div>
          </div>
        </div>

        <div className={styles.acoes}>
          <Button className={styles.btnNovaCotacao} onClick={novaCotacao}>
            <Image src="/icons/calculadora-colorida.png" alt="" width={16} height={16} />
            Realizar nova cotação
          </Button>
          <Button className={styles.btnCriarPedido} onClick={criarPedido}>
            <Image src="/icons/seta-branca.png" alt="" width={16} height={16} />
            Criar pedido de frete
          </Button>
        </div>
      </div>
    </Layout>
  )
}
