import { useCallback, useEffect, useState, type Dispatch, type SetStateAction } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import * as postagemService from '../services/postagemService'
import { getErrorMessage, getErrorStatus } from '../lib/errors'
import { useCurrentUser } from './useAuth'
import { useTempoLimite } from './useTempoLimite'
import { useToast } from './useToast'
import type { Postagem } from '../types/api'

/**
 * Postagem da página de detalhe e a sua cadeia de pais (`GET /{id}/ancestrais`, da mais antiga à mais próxima, só as
 * visíveis), ambas em cache: ao voltar à página, aparecem na hora e são atualizadas em segundo plano. 404 (inexistente
 * ou sem permissão) vira `naoEncontrada`, sem toast. `falhou` indica erro (sem nada em cache) ou demora acima do limite:
 * a tela oferece `recarregar`.
 */
export function usePostagemDetalhe(id: string) {
    const toast = useToast()
    const queryClient = useQueryClient()
    const { id: idUsuario } = useCurrentUser()
    const [tentativa, setTentativa] = useState(0)

    const detalhe = useQuery({
        queryKey: ['postagem', idUsuario, id],
        queryFn: () => postagemService.buscar(id),
        meta: { persistir: true },
    })
    const cadeia = useQuery({
        queryKey: ['ancestrais', idUsuario, id],
        queryFn: () => postagemService.buscarAncestrais(id),
        enabled: Boolean(detalhe.data?.pai),
        meta: { persistir: true },
    })

    const naoEncontrada = detalhe.isError && getErrorStatus(detalhe.error) === 404
    const erro = detalhe.isError && !naoEncontrada && detalhe.data === undefined
    const expirou = useTempoLimite(detalhe.isPending, tentativa)

    useEffect(() => {
        if (erro) toast.error(getErrorMessage(detalhe.error))
    }, [erro, detalhe.error, toast])

    const setAncestrais = useCallback<Dispatch<SetStateAction<Postagem[]>>>(
        (valor) => {
            queryClient.setQueryData<Postagem[]>(['ancestrais', idUsuario, id], (lista) =>
                typeof valor === 'function' ? valor(lista ?? []) : valor,
            )
        },
        [queryClient, idUsuario, id],
    )

    /** Depois de comentar: busca de novo as respostas desta postagem. */
    const recarregarRespostas = useCallback(() => {
        void queryClient.invalidateQueries({ queryKey: ['postagens', idUsuario, 'respostas', id] })
    }, [queryClient, idUsuario, id])

    const { refetch } = detalhe
    const recarregar = useCallback(() => {
        setTentativa((atual) => atual + 1)
        void refetch()
    }, [refetch])

    return {
        postagem: naoEncontrada ? null : (detalhe.data ?? null),
        ancestrais: naoEncontrada ? [] : (cadeia.data ?? []),
        setAncestrais,
        naoEncontrada,
        carregando: detalhe.isPending,
        falhou: erro || expirou,
        recarregar,
        recarregarRespostas,
    }
}
