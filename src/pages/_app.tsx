import "@/styles/globals.scss"
import type { AppProps } from "next/app"
import { FreteProvider } from "@/contexts/FreteContext"

export default function App({ Component, pageProps }: AppProps) {
  return (
    <FreteProvider>
      <Component {...pageProps} />
    </FreteProvider>
  )
}
