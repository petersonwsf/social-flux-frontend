import { useCallback, useEffect, useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import * as usuarioService from '../services/usuarioService'
import { getErrorMessage } from '../lib/errors'
import { useCurrentUser } from './useAuth'
import { useTempoLimite } from './useTempoLimite'
import { useToast } from './useToast'
import type { Usuario } from '../types/api'

const DEBOUNCE_MS = 300
const DEZ_MINUTOS_MS = 10 * 60_000
const SEM_RESULTADOS: Usuario[] = []

const chavePesquisa = (idUsuario: string, termo: string) => ['pesquisa', idUsuario, termo.toLowerCase()] as const

/**
 * Pesquisa de usuários com debounce, para não disparar uma requisição a cada tecla; basta 1 caractere. Cada termo fica em
 * cache (`['pesquisa', usuário, termo]`): ao digitar um termo já pesquisado, os resultados dele aparecem na hora (sem
 * esperar o debounce) e são atualizados em segundo plano. `resultados` são sempre os do termo digitado, nunca os de outro.
 * `carregando` vale da digitação até a resposta e, com resultados na tela, mostra esqueletos embaixo deles. `falhou`
 * indica erro ou demora acima do limite; `recarregar` repete a busca atual.
 */
export function usePesquisaUsuarios(debounceMs: number = DEBOUNCE_MS) {
    const toast = useToast()
    const queryClient = useQueryClient()
    const { id: idUsuario } = useCurrentUser()
    const [busca, setBusca] = useState('')
    /** Termo cuja busca já está liberada (depois do debounce, ou na hora quando há cache dele). */
    const [termoBuscado, setTermoBuscado] = useState('')
    const [tentativa, setTentativa] = useState(0)
    const termo = busca.trim()

    useEffect(() => {
        if (!termo) {
            setTermoBuscado('')
            return
        }
        if (queryClient.getQueryData(chavePesquisa(idUsuario, termo)) !== undefined) {
            setTermoBuscado(termo)
            return
        }
        const timer = window.setTimeout(() => setTermoBuscado(termo), debounceMs)
        return () => window.clearTimeout(timer)
    }, [termo, debounceMs, idUsuario, queryClient])

    const consulta = useQuery({
        queryKey: chavePesquisa(idUsuario, termoBuscado),
        queryFn: () => usuarioService.pesquisar(termoBuscado),
        enabled: termoBuscado !== '',
        gcTime: DEZ_MINUTOS_MS,
    })

    const buscaAtual = termo !== '' && termoBuscado === termo
    const doCache = buscaAtual ? consulta.data : queryClient.getQueryData<Usuario[]>(chavePesquisa(idUsuario, termo))
    const resultados = termo === '' ? SEM_RESULTADOS : (doCache ?? SEM_RESULTADOS)
    const carregando = termo !== '' && (!buscaAtual || consulta.isFetching)
    const erro = buscaAtual && consulta.isError
    const expirou = useTempoLimite(carregando, `${tentativa}|${termo}`)

    useEffect(() => {
        if (erro) toast.error(getErrorMessage(consulta.error))
    }, [erro, consulta.error, toast])

    const { refetch } = consulta
    const recarregar = useCallback(() => {
        setTentativa((atual) => atual + 1)
        if (buscaAtual) void refetch()
        else setTermoBuscado(termo)
    }, [buscaAtual, refetch, termo])

    return { busca, setBusca, resultados, carregando, falhou: erro || expirou, recarregar }
}
