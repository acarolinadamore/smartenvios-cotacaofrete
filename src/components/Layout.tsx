import Sidebar from "./Sidebar"
import styles from "./Layout.module.css"
import { ReactNode } from "react"

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <div className={styles.container}>
      <Sidebar />
      <main className={styles.conteudo}>{children}</main>
    </div>
  )
}
