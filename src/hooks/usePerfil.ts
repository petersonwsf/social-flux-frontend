import { useCallback, useEffect, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import * as usuarioService from '../services/usuarioService'
import { getErrorMessage, getErrorStatus } from '../lib/errors'
import { useCurrentUser } from './useAuth'
import { useTempoLimite } from './useTempoLimite'
import { useToast } from './useToast'

/**
 * Carrega o perfil de um usuário pelo username (`naoEncontrado` quando a API responde 404). O perfil fica em cache
 * (`['perfil', usuário, username]`): ao voltar, aparece na hora e é atualizado em segundo plano. `falhou` indica erro
 * (sem nada em cache) ou demora acima do limite: a tela oferece `recarregar`.
 */
export function usePerfil(username: string) {
    const toast = useToast()
    const { id: idUsuario } = useCurrentUser()
    const [tentativa, setTentativa] = useState(0)

    const consulta = useQuery({
        queryKey: ['perfil', idUsuario, username],
        queryFn: () => usuarioService.buscarPorUsername(username),
        meta: { persistir: true },
    })

    const naoEncontrado = consulta.isError && getErrorStatus(consulta.error) === 404
    const erro = consulta.isError && !naoEncontrado && consulta.data === undefined
    const expirou = useTempoLimite(consulta.isPending, tentativa)

    useEffect(() => {
        if (erro) toast.error(getErrorMessage(consulta.error))
    }, [erro, consulta.error, toast])

    const { refetch } = consulta
    const recarregar = useCallback(() => {
        setTentativa((atual) => atual + 1)
        void refetch()
    }, [refetch])

    return { perfil: naoEncontrado ? null : (consulta.data ?? null), naoEncontrado, falhou: erro || expirou, recarregar }
}
