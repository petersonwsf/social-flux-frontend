import SkeletonNotificacoes from '../../notifications/SkeletonNotificacoes'
import ListaRelacoesNaoAceitas from '../../relacoes/ListaRelacoesNaoAceitas'
import SidebarBackLink from './SidebarBackLink'
import type { ItemRelacao } from '../../../types/api'

interface SidebarRelacoesProps {
    solicitacoes: ItemRelacao[]
    temMais: boolean
    onVoltar: () => void
    onCarregarMais: () => void
    onAceitar: (solicitacao: ItemRelacao) => void
    onRecusar: (solicitacao: ItemRelacao) => void
    /** Primeira página ainda a caminho: mostra o esqueleto. */
    carregandoInicial?: boolean
    /** A primeira página falhou ou demorou: esqueleto parado + "Tentar novamente" (`onRecarregar`). */
    falhou?: boolean
    onRecarregar?: () => void
}

function SidebarRelacoes({
    solicitacoes,
    temMais,
    onVoltar,
    onCarregarMais,
    onAceitar,
    onRecusar,
    carregandoInicial = false,
    falhou = false,
    onRecarregar,
}: SidebarRelacoesProps) {
    if (carregandoInicial || falhou) {
        return (
            <div>
                <SidebarBackLink onClick={onVoltar} />
                <SkeletonNotificacoes comAcoes falhou={falhou} onRecarregar={onRecarregar} />
            </div>
        )
    }

    return (
        <div>
            <SidebarBackLink onClick={onVoltar} />
            <ListaRelacoesNaoAceitas
                solicitacoes={solicitacoes}
                temMais={temMais}
                onCarregarMais={onCarregarMais}
                onAceitar={onAceitar}
                onRecusar={onRecusar}
            />
        </div>
    )
}

export default SidebarRelacoes
