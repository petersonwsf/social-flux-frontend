import CardUsuarioSearch from './CardUsuarioSearch'
import SkeletonUsuarios from './SkeletonUsuarios'
import type { Usuario } from '../../types/api'

interface ResultadosPesquisaProps {
    busca: string
    resultados: Usuario[]
    /** Digitando (debounce) ou aguardando a resposta: mostra o esqueleto. */
    carregando?: boolean
    /** A busca falhou ou demorou: esqueleto parado + "Tentar novamente" (`onRecarregar`). */
    falhou?: boolean
    onRecarregar?: () => void
}

/** Lista de usuários encontrados (ou a mensagem de nenhum resultado); esqueleto enquanto a busca não responde. */
function ResultadosPesquisa({ busca, resultados, carregando = false, falhou = false, onRecarregar }: ResultadosPesquisaProps) {
    if (carregando || falhou) return <SkeletonUsuarios falhou={falhou} onRecarregar={onRecarregar} />

    if (busca.trim().length > 0 && resultados.length === 0) {
        return (
            <p className="lead text-center text-break fs-6">
                Não foi encontrado nenhum usuário com &apos;{busca}&apos;
            </p>
        )
    }

    return (
        <ul className="nav nav-pills flex-column">
            {resultados.map((usuario) => (
                <CardUsuarioSearch key={usuario.id} userSearched={usuario} />
            ))}
        </ul>
    )
}

export default ResultadosPesquisa
