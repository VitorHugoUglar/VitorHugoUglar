import { useMemo } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { useData } from '../context/DataContext'

/**
 * Regras de acesso por plano.
 *
 *  free / trial → usa a calculadora, NÃO salva, NÃO exporta
 *  starter      → salva até 20 produtos, exporta PDF (não exporta Excel)
 *  pro / anual  → produtos ilimitados, exporta PDF e Excel
 */
const REGRAS = {
  free: { limiteProdutos: 0, pdf: false, excel: false },
  starter: { limiteProdutos: 20, pdf: true, excel: false },
  pro: { limiteProdutos: Infinity, pdf: true, excel: true },
  anual: { limiteProdutos: Infinity, pdf: true, excel: true },
}

export function usePlano() {
  const { profile, planoAtivo, trialAtivo } = useAuth()
  const { products } = useData()

  return useMemo(() => {
    // Plano efetivo: só vale o plano pago se a assinatura estiver ativa.
    const planoEfetivo = planoAtivo && profile?.plano ? profile.plano : 'free'
    const regras = REGRAS[planoEfetivo] || REGRAS.free

    const totalProdutos = products.length
    const limite = regras.limiteProdutos
    const ilimitado = !isFinite(limite)

    const podeSalvar = ilimitado || totalProdutos < limite
    const atingiuLimite = !ilimitado && totalProdutos >= limite
    const produtosRestantes = ilimitado ? Infinity : Math.max(0, limite - totalProdutos)

    return {
      plano: planoEfetivo,
      trialAtivo,
      planoAtivo,
      limiteProdutos: limite,
      ilimitado,
      totalProdutos,
      produtosRestantes,
      podeSalvar,
      atingiuLimite,
      podeExportarPDF: regras.pdf,
      podeExportarExcel: regras.excel,
      // Banner exibido para quem ainda não pode salvar (free/trial)
      exibeBannerAssine: !podeSalvar && limite === 0,
      // Mensagem padronizada ao bloquear uma ação
      mensagemBloqueio: limite === 0
        ? 'Assine um plano para salvar e exportar seus produtos.'
        : `Você atingiu o limite de ${limite} produtos do seu plano. Faça upgrade para continuar.`,
    }
  }, [profile, planoAtivo, trialAtivo, products])
}
