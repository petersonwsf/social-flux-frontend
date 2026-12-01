import CardUsuarioSearch from './CardUsuarioSearch'
import SkeletonUsuarios from './SkeletonUsuarios'
import type { Usuario } from '../../types/api'

interface ResultadosPesquisaProps {
    busca: string
    resultados: Usuario[]
    /** Digitando (debounce) ou aguardando a resposta: mostra o esqueleto (embaixo dos resultados em cache, se houver). */
    carregando?: boolean
    /** A busca falhou ou demorou: esqueleto parado + "Tentar novamente" (`onRecarregar`). */
    falhou?: boolean
    onRecarregar?: () => void
}

/**
 * Lista de usuários encontrados (ou a mensagem de nenhum resultado). Com resultados em cache para a busca, eles aparecem
 * na hora e os esqueletos de carregamento ficam embaixo deles; sem nada em cache, só os esqueletos.
 */
function ResultadosPesquisa({ busca, resultados, carregando = false, falhou = false, onRecarregar }: ResultadosPesquisaProps) {
    const pendente = carregando || falhou

    if (resultados.length === 0 && pendente) return <SkeletonUsuarios falhou={falhou} onRecarregar={onRecarregar} />

    if (resultados.length === 0 && busca.trim().length > 0) {
        return (
            <p className="lead text-center text-break fs-6">
                Não foi encontrado nenhum usuário com &apos;{busca}&apos;
            </p>
        )
    }

    return (
        <>
            <ul className="nav nav-pills flex-column">
                {resultados.map((usuario) => (
                    <CardUsuarioSearch key={usuario.id} userSearched={usuario} />
                ))}
            </ul>
            {pendente && <SkeletonUsuarios quantidade={2} falhou={falhou} onRecarregar={onRecarregar} />}
        </>
    )
}

export default ResultadosPesquisa
