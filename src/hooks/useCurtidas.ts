import { useCallback, useState } from 'react'
import * as postagemService from '../services/postagemService'
import { atualizarPostagemNoCache } from '../lib/cacheConteudo'
import { getErrorMessage } from '../lib/errors'
import { useToast } from './useToast'
import type { Postagem } from '../types/api'

/**
 * Curtida de uma postagem para o usuário logado. O estado (`curtido`, `curtidas`) vem da própria postagem, que vive no
 * cache; curtir/descurtir são idempotentes no servidor e devolvem o estado real, que é gravado no cache (e por isso
 * aparece igual em todas as telas que mostram a mesma postagem, inclusive as que ainda estão só em cache).
 */
export function useCurtidas(postagem: Postagem) {
    const toast = useToast()
    const [enviando, setEnviando] = useState(false)

    const alternar = useCallback(async () => {
        if (enviando) return
        setEnviando(true)
        try {
            const estado = postagem.curtido
                ? await postagemService.descurtir(postagem.id)
                : await postagemService.curtir(postagem.id)
            atualizarPostagemNoCache(postagem.id, (atual) => ({ ...atual, curtido: estado.curtido, curtidas: estado.curtidas }))
        } catch (error) {
            toast.error(getErrorMessage(error))
        } finally {
            setEnviando(false)
        }
    }, [postagem.curtido, postagem.id, enviando, toast])

    return { curtido: postagem.curtido, total: postagem.curtidas, alternar }
}
