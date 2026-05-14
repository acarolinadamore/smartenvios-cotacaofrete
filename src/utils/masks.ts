export function maskCpfCnpj(v: string): string {
  const d = v.replace(/\D/g, "").slice(0, 14)
  if (d.length <= 11) {
    const p1 = d.slice(0, 3)
    const p2 = d.slice(3, 6)
    const p3 = d.slice(6, 9)
    const p4 = d.slice(9, 11)
    if (d.length <= 3) return p1
    if (d.length <= 6) return `${p1}.${p2}`
    if (d.length <= 9) return `${p1}.${p2}.${p3}`
    return `${p1}.${p2}.${p3}-${p4}`
  }
  const p1 = d.slice(0, 2)
  const p2 = d.slice(2, 5)
  const p3 = d.slice(5, 8)
  const p4 = d.slice(8, 12)
  const p5 = d.slice(12, 14)
  if (d.length <= 2) return p1
  if (d.length <= 5) return `${p1}.${p2}`
  if (d.length <= 8) return `${p1}.${p2}.${p3}`
  if (d.length <= 12) return `${p1}.${p2}.${p3}/${p4}`
  return `${p1}.${p2}.${p3}/${p4}-${p5}`
}

export function maskCelular(v: string): string {
  const d = v.replace(/\D/g, "").slice(0, 11)
  if (!d.length) return ""
  const ddd = d.slice(0, 2)
  const num = d.slice(2)
  if (d.length <= 2) return `(${ddd}`
  if (num.length <= 5) return `(${ddd}) ${num}`
  return `(${ddd}) ${num.slice(0, 5)}-${num.slice(5)}`
}
