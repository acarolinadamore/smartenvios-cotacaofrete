import type { NextApiRequest, NextApiResponse } from "next"
import axios from "axios"

const API_URL = "https://staging.smartenvios.tec.br/quote/api/v2/quotes/calculate-freight"
const TOKEN = "vY5FvqbFwJoCgPRCihhkylyykset2yfn"

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") {
    return res.status(405).json({ message: "Method not allowed" })
  }

  const payload = {
    token: TOKEN,
    zip_code_start: req.body.zip_code_start,
    zip_code_end: req.body.zip_code_end,
    volumes: req.body.volumes,
    amount: req.body.amount,
  }

  console.log("→ Payload:", JSON.stringify(payload, null, 2))

  try {
    const { data } = await axios.post(API_URL, payload, {
      headers: {
        "Content-Type": "application/json",
        token: TOKEN,
      },
    })
    console.log("← Resposta:", data)
    return res.status(200).json(data)
  } catch (e: unknown) {
    const err = e as { response?: { status?: number; data?: unknown } }
    console.error("← Erro:", err?.response?.status, err?.response?.data)
    const status = err?.response?.status ?? 500
    const data = err?.response?.data ?? { message: "Erro ao calcular frete" }
    return res.status(status).json(data)
  }
}
