import { QueryClient, type Query } from '@tanstack/react-query'
import { createSyncStoragePersister } from '@tanstack/query-sync-storage-persister'
import type { PersistQueryClientProviderProps } from '@tanstack/react-query-persist-client'
import { getErrorStatus } from './errors'

const UMA_HORA_MS = 60 * 60 * 1000
const CHAVE_STORAGE = 'socialflux-cache'
/** Muda quando o formato dos dados em cache muda: o cache antigo é descartado. */
const VERSAO_CACHE = 'v1'

/**
 * Cliente único do TanStack Query. Os dados ficam "frescos" por 30 s (nesse intervalo voltar a uma tela não busca nada);
 * depois disso a tela mostra o que está em cache e atualiza em segundo plano (stale-while-revalidate). Erros 4xx não
 * são repetidos; os demais, uma vez.
 */
export const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            staleTime: 30_000,
            gcTime: UMA_HORA_MS,
            retry: (tentativas, error) => {
                const status = getErrorStatus(error)
                if (status !== null && status >= 400 && status < 500) return false
                return tentativas < 1
            },
        },
    },
})

function sessionStorageSeguro(): Storage | undefined {
    try {
        return window.sessionStorage
    } catch {
        // Armazenamento bloqueado (ex.: navegação privada restrita): o cache vale só em memória.
        return undefined
    }
}

/** Persistência no `sessionStorage`: some ao fechar a aba e nunca é compartilhada entre abas ou contas. */
const persister = createSyncStoragePersister({ storage: sessionStorageSeguro(), key: CHAVE_STORAGE, throttleTime: 1_000 })

/** Primeiro item de uma lista infinita guardado no storage: o resto é buscado sob demanda. */
function cortarPrimeiraPagina(dados: unknown): unknown {
    if (typeof dados !== 'object' || dados === null) return dados
    const { pages, pageParams } = dados as { pages?: unknown; pageParams?: unknown }
    if (!Array.isArray(pages) || !Array.isArray(pageParams)) return dados
    return { pages: pages.slice(0, 1), pageParams: pageParams.slice(0, 1) }
}

/** Só vai para o storage a consulta que pediu (`meta: { persistir: true }`) e já deu certo. */
function devePersistir(consulta: Query): boolean {
    return consulta.state.status === 'success' && consulta.meta?.persistir === true
}

export const opcoesPersistencia: PersistQueryClientProviderProps['persistOptions'] = {
    persister,
    maxAge: UMA_HORA_MS,
    buster: VERSAO_CACHE,
    dehydrateOptions: { shouldDehydrateQuery: devePersistir, serializeData: cortarPrimeiraPagina },
}

/** Apaga todo o cache (memória e storage). Chamado ao encerrar a sessão, para nada de um usuário aparecer para outro. */
export function limparCache(): void {
    queryClient.clear()
    persister.removeClient()
}
