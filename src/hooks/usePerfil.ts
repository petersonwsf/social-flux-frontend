import { useCallback, useEffect, useState } from 'react'
import * as usuarioService from '../services/usuarioService'
import { getErrorMessage, getErrorStatus } from '../lib/errors'
import { useTempoLimite } from './useTempoLimite'
import { useToast } from './useToast'
import type { Usuario } from '../types/api'

/**
 * Carrega o perfil de um usuário pelo username (`naoEncontrado` quando a API responde 404). `falhou` indica erro ou
 * demora acima do limite: a tela oferece `recarregar`.
 */
export function usePerfil(username: string) {
    const toast = useToast()
    const [perfil, setPerfil] = useState<Usuario | null>(null)
    const [naoEncontrado, setNaoEncontrado] = useState(false)
    const [erro, setErro] = useState(false)
    const [tentativa, setTentativa] = useState(0)
    const carregando = perfil === null && !naoEncontrado && !erro
    const expirou = useTempoLimite(carregando, tentativa)

    useEffect(() => {
        let ignore = false
        setPerfil(null)
        setNaoEncontrado(false)
        setErro(false)

        usuarioService
            .buscarPorUsername(username)
            .then((usuario) => {
                if (!ignore) setPerfil(usuario)
            })
            .catch((error: unknown) => {
                if (ignore) return
                if (getErrorStatus(error) === 404) {
                    setNaoEncontrado(true)
                } else {
                    setErro(true)
                    toast.error(getErrorMessage(error))
                }
            })

        return () => {
            ignore = true
        }
    }, [username, toast, tentativa])

    const recarregar = useCallback(() => setTentativa((atual) => atual + 1), [])

    return { perfil, naoEncontrado, falhou: erro || expirou, recarregar }
}
