import { useCallback, useEffect, useState } from 'react'
import * as postagemService from '../services/postagemService'
import { getErrorMessage, getErrorStatus } from '../lib/errors'
import { useTempoLimite } from './useTempoLimite'
import { useToast } from './useToast'
import type { Postagem } from '../types/api'

/**
 * Postagem da página de detalhe e a sua cadeia de pais (`GET /{id}/ancestrais`, da mais antiga à mais próxima, só as
 * visíveis). 404 (inexistente ou sem permissão) vira `naoEncontrada`, sem toast. `falhou` indica erro ou demora acima do
 * limite: a tela oferece `recarregar`.
 */
export function usePostagemDetalhe(id: string) {
    const toast = useToast()
    const [postagem, setPostagem] = useState<Postagem | null>(null)
    const [ancestrais, setAncestrais] = useState<Postagem[]>([])
    const [naoEncontrada, setNaoEncontrada] = useState(false)
    const [versaoRespostas, setVersaoRespostas] = useState(0)
    const [erro, setErro] = useState(false)
    const [tentativa, setTentativa] = useState(0)
    const carregando = postagem === null && !naoEncontrada && !erro
    const expirou = useTempoLimite(carregando, tentativa)

    useEffect(() => {
        let ignore = false
        setPostagem(null)
        setAncestrais([])
        setNaoEncontrada(false)
        setErro(false)

        postagemService
            .buscar(id)
            .then(async (resultado) => {
                if (ignore) return
                setPostagem(resultado)
                if (!resultado.pai) return
                const cadeia = await postagemService.buscarAncestrais(id)
                if (!ignore) setAncestrais(cadeia)
            })
            .catch((error: unknown) => {
                if (ignore) return
                if (getErrorStatus(error) === 404) {
                    setNaoEncontrada(true)
                } else {
                    setErro(true)
                    toast.error(getErrorMessage(error))
                }
            })

        return () => {
            ignore = true
        }
    }, [id, toast, tentativa])

    const recarregarRespostas = useCallback(() => setVersaoRespostas((atual) => atual + 1), [])
    const recarregar = useCallback(() => setTentativa((atual) => atual + 1), [])

    return {
        postagem,
        ancestrais,
        setAncestrais,
        naoEncontrada,
        carregando,
        falhou: erro || expirou,
        recarregar,
        versaoRespostas,
        recarregarRespostas,
    }
}
