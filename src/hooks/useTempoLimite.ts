import { useEffect, useState } from 'react'

/** Tempo sem resposta a partir do qual um carregamento passa a oferecer "Tentar novamente". */
export const TEMPO_LIMITE_CARREGAMENTO_MS = 10_000

/**
 * Vira `true` quando `carregando` fica ativo por mais de `limiteMs` sem terminar. Volta a `false` quando o carregamento
 * acaba ou quando `chave` muda (nova requisição ou nova busca: o relógio recomeça).
 */
export function useTempoLimite(carregando: boolean, chave: number | string, limiteMs = TEMPO_LIMITE_CARREGAMENTO_MS): boolean {
    const [expirou, setExpirou] = useState(false)

    useEffect(() => {
        setExpirou(false)
        if (!carregando) return
        const timer = window.setTimeout(() => setExpirou(true), limiteMs)
        return () => window.clearTimeout(timer)
    }, [carregando, chave, limiteMs])

    return expirou
}
