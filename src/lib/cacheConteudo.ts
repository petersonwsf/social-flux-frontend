import type { InfiniteData } from '@tanstack/react-query'
import type { SetStateAction } from 'react'
import { queryClient } from './queryClient'
import type { PaginaPostagens, Postagem } from '../types/api'

/**
 * Operações sobre o cache de conteúdo (listas de postagens, detalhe, ancestrais e perfis). As chaves seguem o formato
 * `[raiz, idDoUsuarioLogado, ...]`, então nada de uma conta aparece em outra:
 * - `['postagens', uid, 'feed' | 'usuario' | 'respostas', ...]` → lista infinita (`ListaPaginada`);
 * - `['postagem', uid, id]` → uma postagem; `['ancestrais', uid, id]` → cadeia de pais; `['perfil', uid, username]`;
 * - `['novidades', uid, 'feed']` → primeira página do feed buscada em segundo plano; `['pesquisa', uid, termo]` → usuários.
 */
export type ListaPaginada = InfiniteData<PaginaPostagens>

const RAIZES_DE_POSTAGEM = ['postagens', 'postagem', 'ancestrais', 'novidades']

function ehPostagem(valor: unknown): valor is Postagem {
    if (typeof valor !== 'object' || valor === null) return false
    const { id, autor } = valor as { id?: unknown; autor?: unknown }
    return typeof id === 'string' && typeof autor === 'object' && autor !== null
}

/** Todas as postagens carregadas, sem repetir (a mesma postagem pode estar em duas páginas após uma atualização). */
export function achatar(dados: ListaPaginada | undefined): Postagem[] {
    if (!dados) return []
    const vistos = new Set<string>()
    return dados.pages.flatMap((pagina) =>
        pagina.itens.filter((postagem) => {
            if (vistos.has(postagem.id)) return false
            vistos.add(postagem.id)
            return true
        }),
    )
}

/** Aplica um `setState`-like sobre a lista achatada e redistribui o resultado nas páginas existentes. */
export function aplicarNaLista(dados: ListaPaginada, valor: SetStateAction<Postagem[]>): ListaPaginada {
    const novo = typeof valor === 'function' ? valor(achatar(dados)) : valor
    const porId = new Map(novo.map((postagem) => [postagem.id, postagem]))
    const usados = new Set<string>()
    const pages = dados.pages.map((pagina) => ({
        ...pagina,
        itens: pagina.itens.flatMap((item) => {
            const atual = porId.get(item.id)
            if (!atual || usados.has(item.id)) return []
            usados.add(item.id)
            return [atual]
        }),
    }))
    const adicionadas = novo.filter((postagem) => !usados.has(postagem.id))
    const [primeira, ...demais] = pages
    if (adicionadas.length === 0 || !primeira) return { ...dados, pages }
    return { ...dados, pages: [{ ...primeira, itens: [...adicionadas, ...primeira.itens] }, ...demais] }
}

function mapearListas(transformar: (itens: Postagem[]) => Postagem[]): void {
    queryClient.setQueriesData<ListaPaginada>({ queryKey: ['postagens'] }, (dados) =>
        dados && { ...dados, pages: dados.pages.map((pagina) => ({ ...pagina, itens: transformar(pagina.itens) })) },
    )
    queryClient.setQueriesData<Postagem[]>({ queryKey: ['ancestrais'] }, (lista) => lista && transformar(lista))
    // Primeira página que o feed consulta em segundo plano ("Ver novas publicações").
    queryClient.setQueriesData<PaginaPostagens>({ queryKey: ['novidades'] }, (pagina) =>
        pagina && { ...pagina, itens: transformar(pagina.itens) },
    )
}

/** Reflete em todo o cache uma mudança numa postagem (curtida, nº de respostas). */
export function atualizarPostagemNoCache(id: string, atualizar: (postagem: Postagem) => Postagem): void {
    mapearListas((itens) => itens.map((postagem) => (postagem.id === id ? atualizar(postagem) : postagem)))
    queryClient.setQueriesData<Postagem>({ queryKey: ['postagem'] }, (postagem) =>
        postagem?.id === id ? atualizar(postagem) : postagem,
    )
}

/** Tira uma postagem excluída de todo o cache (listas, detalhe e respostas dela). */
export function removerPostagemDoCache(id: string): void {
    mapearListas((itens) => itens.filter((postagem) => postagem.id !== id))
    queryClient.removeQueries({
        predicate: (consulta) => {
            const [raiz, , alvo, idPai] = consulta.queryKey
            if (raiz === 'postagem' || raiz === 'ancestrais') return alvo === id
            return raiz === 'postagens' && alvo === 'respostas' && idPai === id
        },
    })
}

/** Depois de bloquear alguém: some do cache o que ele publicou e o perfil dele. */
export function removerConteudoDoAutor(idAutor: string): void {
    mapearListas((itens) => itens.filter((postagem) => postagem.autor.id !== idAutor))
    queryClient.removeQueries({
        queryKey: ['postagem'],
        predicate: (consulta) => ehPostagem(consulta.state.data) && consulta.state.data.autor.id === idAutor,
    })
    queryClient.removeQueries({ queryKey: ['perfil'] })
    queryClient.removeQueries({ queryKey: ['pesquisa'] })
}

/**
 * Marca listas, postagens e perfis em cache como desatualizados sem buscar agora: o que está na tela continua, e o que
 * não está é atualizado quando a tela abrir. Usado quando algo muda quem vê o quê (seguir, privacidade, nova postagem).
 */
export function marcarConteudoComoDesatualizado(): void {
    queryClient.invalidateQueries({
        predicate: (consulta) => [...RAIZES_DE_POSTAGEM, 'perfil'].some((raiz) => consulta.queryKey[0] === raiz),
        refetchType: 'none',
    })
}
