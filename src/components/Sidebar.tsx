import { useState } from "react"
import Link from "next/link"
import Image from "next/image"
import styles from "./Sidebar.module.css"

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false)

  return (
    <aside className={`${styles.sidebar} ${collapsed ? styles.sidebarColapsada : ""}`}>
      <div className={styles.logoContainer}>
        {collapsed ? (
          <Image src="/icons/logo-mini.png" alt="SmartEnvios" width={32} height={32} />
        ) : (
          <div className={styles.logo}>
            <Image src="/icons/logo.png" alt="SmartEnvios" width={120} height={32} />
          </div>
        )}
        <button
          className={styles.btnColapsar}
          onClick={() => setCollapsed(!collapsed)}
        >
          <Image
            src="/icons/seta.png"
            alt="colapsar"
            width={14}
            height={14}
            className={collapsed ? styles.setaRotacionada : ""}
          />
        </button>
      </div>

      {!collapsed && (
        <div className={styles.perfil}>
          <p className={styles.ola}>
            Olá, <span>Rafael Pereira</span>
          </p>
        </div>
      )}

      <nav className={styles.menu}>
        {!collapsed && <p className={styles.menuTitulo}>FERRAMENTAS</p>}
        <Link href="/" className={styles.menuItem}>
          <Image src="/icons/Calculator.png" alt="Calculadora" width={16} height={16} />
          {!collapsed && "Calculadora de frete"}
        </Link>
      </nav>
    </aside>
  )
}
