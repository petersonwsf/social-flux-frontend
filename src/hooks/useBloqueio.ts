import { useCallback } from 'react'
import { emitirUsuarioBloqueado } from '../lib/eventosBloqueio'
import { getErrorMessage } from '../lib/errors'
import * as relacaoService from '../services/relacaoService'
import { useToast } from './useToast'
import type { UsuarioResumo } from '../types/api'

/**
 * Bloquear e desbloquear usuários. Ambas devolvem se deu certo (para o chamador navegar ou atualizar a lista) e mostram o
 * toast de sucesso ou de erro (ex.: limite de bloqueios). Ao bloquear, avisa as listas de postagens abertas
 * (`emitirUsuarioBloqueado`) para que o conteúdo da pessoa saia delas na hora.
 */
export function useBloqueio() {
    const toast = useToast()

    const bloquear = useCallback(
        async (usuario: UsuarioResumo): Promise<boolean> => {
            try {
                await relacaoService.bloquear(usuario.id)
                emitirUsuarioBloqueado(usuario.id)
                toast.success(`@${usuario.username} foi bloqueado`)
                return true
            } catch (error) {
                toast.error(getErrorMessage(error))
                return false
            }
        },
        [toast],
    )

    const desbloquear = useCallback(
        async (usuario: UsuarioResumo): Promise<boolean> => {
            try {
                await relacaoService.desbloquear(usuario.id)
                toast.success(`@${usuario.username} foi desbloqueado`)
                return true
            } catch (error) {
                toast.error(getErrorMessage(error))
                return false
            }
        },
        [toast],
    )

    return { bloquear, desbloquear }
}
