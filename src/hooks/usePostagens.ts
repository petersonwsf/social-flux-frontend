import { useCallback, useEffect, useMemo, useRef, useState, type Dispatch, type SetStateAction } from 'react'
import { useInfiniteQuery, useQuery, useQueryClient } from '@tanstack/react-query'
import * as postagemService from '../services/postagemService'
import { achatar, aplicarNaLista, type ListaPaginada } from '../lib/cacheConteudo'
import { getErrorMessage } from '../lib/errors'
import { useAoCriarPostagem } from '../lib/eventosPostagem'
import { useCurrentUser } from './useAuth'
import { useTempoLimite } from './useTempoLimite'
import { useToast } from './useToast'
import type { PaginaPostagens, Postagem } from '../types/api'

/** De quanto em quanto tempo o feed aberto confere, em segundo plano, se há publicações novas. */
const CONFERE_NOVAS_MS = 60_000

export interface PostagensPaginadas {
    postagens: Postagem[]
    setPostagens: Dispatch<SetStateAction<Postagem[]>>
    /** Primeira página ainda carregando (sem nada em cache para mostrar). */
    carregando: boolean
    /** Há dados em cache na tela e uma busca em segundo plano os está atualizando. */
    atualizando: boolean
    /** A primeira página falhou ou passou do tempo limite: mostrar "Tentar novamente" (`recarregar`). */
    falhou: boolean
    /** Busca de novo a lista (as páginas já carregadas). */
    recarregar: () => void
    /** Uma página seguinte está sendo buscada. */
    carregandoMais: boolean
    temMais: boolean
    carregarMais: () => void
    /** Só no feed: há publicações mais novas que as da tela (mostrar "Ver novas publicações"). */
    temNovas: boolean
    /** Só no feed: troca a lista pela primeira página atual e volta ao topo. */
    verNovas: () => void
}

/**
 * Lista de postagens paginada por cursor, guardada no cache do TanStack Query (chave `['postagens', usuário, ...chave]`).
 * Ao voltar a uma lista já vista, ela aparece na hora e é atualizada em segundo plano; só a primeira visita mostra o
 * esqueleto. `carregarMais` busca a página seguinte (ignora cliques repetidos enquanto uma busca está em andamento).
 *
 * Com `avisarNovas` (o feed), a lista na tela **não muda sozinha**: uma consulta leve da primeira página
 * (`['novidades', usuário, ...chave]`) roda ao abrir, ao voltar o foco à aba e a cada minuto, e as publicações que ela
 * traz e a tela ainda não tem viram `temNovas`; `verNovas` as aplica.
 */
function usePostagensPaginadas(
    chave: readonly unknown[],
    buscar: (cursor?: string) => Promise<PaginaPostagens>,
    /** Decide se uma postagem recém-criada pelo usuário entra no topo desta lista. */
    aceitaNova?: (postagem: Postagem) => boolean,
    avisarNovas = false,
): PostagensPaginadas {
    const toast = useToast()
    const queryClient = useQueryClient()
    const { id: idUsuario } = useCurrentUser()
    const [tentativa, setTentativa] = useState(0)
    const queryKey = ['postagens', idUsuario, ...chave]
    const queryKeyRef = useRef(queryKey)
    queryKeyRef.current = queryKey
    const chaveTopo = ['novidades', idUsuario, ...chave]
    const chaveTopoRef = useRef(chaveTopo)
    chaveTopoRef.current = chaveTopo
    const aceitaNovaRef = useRef(aceitaNova)
    aceitaNovaRef.current = aceitaNova
    const buscarRef = useRef(buscar)
    buscarRef.current = buscar

    const consulta = useInfiniteQuery({
        queryKey,
        queryFn: async ({ pageParam }) => {
            const pagina = await buscarRef.current(pageParam)
            // A lista acabou de ser montada a partir do servidor: a consulta de novidades parte do mesmo ponto.
            if (avisarNovas && pageParam === undefined) queryClient.setQueryData(chaveTopoRef.current, pagina)
            return pagina
        },
        initialPageParam: undefined as string | undefined,
        getNextPageParam: (ultima) => ultima.proximoCursor ?? undefined,
        meta: { persistir: true },
        // No feed a lista só muda quando o usuário pede (ou ao recarregar): nada de refazer a busca ao focar a aba.
        ...(avisarNovas ? { staleTime: Infinity, refetchOnWindowFocus: false, refetchOnReconnect: false } : {}),
    })

    const topo = useQuery({
        queryKey: chaveTopo,
        queryFn: () => buscarRef.current(undefined),
        enabled: avisarNovas && consulta.data !== undefined,
        refetchInterval: CONFERE_NOVAS_MS,
    })

    const postagens = useMemo(() => achatar(consulta.data), [consulta.data])
    const novas = useMemo(() => {
        if (!avisarNovas || !topo.data) return 0
        const exibidas = new Set(postagens.map((postagem) => postagem.id))
        return topo.data.itens.filter((postagem) => !exibidas.has(postagem.id)).length
    }, [avisarNovas, topo.data, postagens])

    const carregando = consulta.isPending
    const erroSemDados = consulta.isError && consulta.data === undefined
    const expirou = useTempoLimite(carregando, tentativa)

    useEffect(() => {
        if (erroSemDados) toast.error(getErrorMessage(consulta.error))
    }, [erroSemDados, consulta.error, toast])

    const setPostagens = useCallback<Dispatch<SetStateAction<Postagem[]>>>(
        (valor) => {
            queryClient.setQueryData<ListaPaginada>(queryKeyRef.current, (dados) => dados && aplicarNaLista(dados, valor))
        },
        [queryClient],
    )

    const recarregar = useCallback(() => {
        setTentativa((atual) => atual + 1)
        void consulta.refetch()
    }, [consulta])

    const verNovas = useCallback(() => {
        const pagina = queryClient.getQueryData<PaginaPostagens>(chaveTopoRef.current)
        if (!pagina) return
        queryClient.setQueryData<ListaPaginada>(queryKeyRef.current, { pages: [pagina], pageParams: [undefined] })
        window.scrollTo({ top: 0, behavior: 'smooth' })
    }, [queryClient])

    const { hasNextPage, isFetchingNextPage, fetchNextPage } = consulta
    const carregarMais = useCallback(() => {
        if (!hasNextPage || isFetchingNextPage) return
        void fetchNextPage().then((resultado) => {
            if (resultado.isError) toast.error(getErrorMessage(resultado.error))
        })
    }, [hasNextPage, isFetchingNextPage, fetchNextPage, toast])

    useAoCriarPostagem(
        useCallback(
            (criada: Postagem) => {
                if (!aceitaNovaRef.current?.(criada)) return
                setPostagens((lista) => (lista.some((postagem) => postagem.id === criada.id) ? lista : [criada, ...lista]))
            },
            [setPostagens],
        ),
    )

    return {
        postagens,
        setPostagens,
        carregando,
        atualizando: consulta.isFetching && !consulta.isPending && !isFetchingNextPage,
        falhou: erroSemDados || expirou,
        recarregar,
        carregandoMais: isFetchingNextPage,
        temMais: hasNextPage,
        carregarMais,
        temNovas: novas > 0,
        verNovas,
    }
}

/** Postagens das pessoas seguidas pelo usuário logado. Não se atualiza sozinho: avisa das novas ("Ver novas publicações"). */
export function useFeed() {
    return usePostagensPaginadas(
        ['feed'],
        (cursor) => postagemService.buscarFeed(cursor),
        (nova) => nova.pai === null,
        true,
    )
}

/** Postagens de um usuário (`autor` = UUID da conta) conforme a aba. */
export function usePostagensUsuario(autor: string, filtro: postagemService.FiltroPostagensUsuario) {
    return usePostagensPaginadas(
        ['usuario', autor, filtro],
        (cursor) => postagemService.buscarDoUsuario(autor, filtro, cursor),
        (nova) => nova.autor.id === autor && nova.pai === null && (filtro !== 'midia' || nova.imagens.length > 0),
    )
}

/** Respostas de uma postagem. */
export function useRespostas(idPostagem: string) {
    return usePostagensPaginadas(['respostas', idPostagem], (cursor) => postagemService.buscarRespostas(idPostagem, cursor))
}
