/** Avatar do usuário: usa a foto (dataURL) ou as iniciais do nome. */
export default function Avatar({ nome = '', foto = '', size = 36 }) {
  const iniciais = nome
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase()

  if (foto) {
    return (
      <img
        src={foto}
        alt={nome}
        style={{ width: size, height: size }}
        className="rounded-full object-cover"
      />
    )
  }
  return (
    <div
      style={{ width: size, height: size, fontSize: size * 0.4 }}
      className="flex items-center justify-center rounded-full bg-gradient-to-br from-brand-blue to-brand-green font-bold text-white"
    >
      {iniciais || '?'}
    </div>
  )
}
