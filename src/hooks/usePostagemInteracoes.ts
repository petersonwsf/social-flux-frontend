import { useCallback, useState } from 'react'
import { atualizarPostagemNoCache } from '../lib/cacheConteudo'
import { useCurtidas } from './useCurtidas'
import { useCriarPostagem } from './usePostagemActions'
import type { CriarPostagemPayload, Postagem } from '../types/api'

/**
 * Curtidas, contagem de respostas e formulário de comentário de um card de postagem. Os contadores já vêm na postagem
 * (nenhuma chamada extra por card); comentar soma 1 localmente.
 */
export function usePostagemInteracoes(postagem: Postagem, onResposta?: () => void) {
    const curtidas = useCurtidas(postagem)
    const [comentando, setComentando] = useState(false)

    const handleCriada = useCallback(() => {
        atualizarPostagemNoCache(postagem.id, (atual) => ({ ...atual, respostas: atual.respostas + 1 }))
        setComentando(false)
        onResposta?.()
    }, [postagem.id, onResposta])

    const { criarPostagem } = useCriarPostagem(handleCriada)

    const comentar = useCallback(
        async (values: CriarPostagemPayload) => {
            await criarPostagem(values, postagem)
        },
        [criarPostagem, postagem],
    )

    return {
        curtidas,
        respostas: { total: postagem.respostas },
        comentando,
        alternarComentario: () => setComentando((atual) => !atual),
        comentar,
    }
}
