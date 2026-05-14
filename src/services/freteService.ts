import axios from "axios"

interface Volume {
  quantity: number
  length: number
  height: number
  weight: number
  width: number
  price: number
}

export async function calcularFrete(
  cepOrigem: string,
  cepDestino: string,
  volumes: Volume[],
  amount: number,
) {
  const { data } = await axios.post("/api/calcular-frete", {
    zip_code_start: cepOrigem,
    zip_code_end: cepDestino,
    volumes,
    amount,
  })
  return data
}
