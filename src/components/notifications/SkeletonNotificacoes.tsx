import FalhaCarregamento from '../common/FalhaCarregamento'

interface SkeletonNotificacoesProps {
    quantidade?: number
    /** Mostra dois botões redondos no fim de cada linha (layout das solicitações de seguir). */
    comAcoes?: boolean
    /** O carregamento demorou ou falhou: o efeito pulse para e aparece o botão de tentar de novo. */
    falhou?: boolean
    onRecarregar?: () => void
}

/** Esqueleto de uma notificação (mesmo layout de `Notification`): ícone, avatares e o texto em duas linhas. */
function SkeletonNotificacao({ animado, comAcoes }: { animado: boolean; comAcoes: boolean }) {
    return (
        <div className={`d-flex align-items-center border-bottom py-2 pe-3 ${animado ? 'placeholder-glow' : ''}`}>
            <div className="flex-grow-1 min-w-0 ps-3">
                <div className="d-flex align-items-center mb-1">
                    <span className="placeholder rounded-circle skeleton-icone-notificacao me-3"></span>
                    <span className="placeholder rounded-circle skeleton-avatar-notificacao"></span>
                </div>
                <div className="notification-legenda">
                    <span className="placeholder col-10 d-block mb-1"></span>
                    <span className="placeholder col-5 d-block"></span>
                </div>
            </div>
            {comAcoes && (
                <div className="d-flex gap-1 ms-2 flex-shrink-0">
                    <span className="placeholder rounded-circle skeleton-botao-notificacao"></span>
                    <span className="placeholder rounded-circle skeleton-botao-notificacao"></span>
                </div>
            )}
        </div>
    )
}

/** Lista de esqueletos de notificação; mostra "Tentar novamente" quando `falhou`. */
function SkeletonNotificacoes({ quantidade = 5, comAcoes = false, falhou = false, onRecarregar }: SkeletonNotificacoesProps) {
    return (
        <div aria-busy={!falhou} aria-label="Carregando notificações">
            {Array.from({ length: quantidade }, (_, indice) => (
                <SkeletonNotificacao key={indice} animado={!falhou} comAcoes={comAcoes} />
            ))}
            {falhou && onRecarregar && <FalhaCarregamento onRecarregar={onRecarregar} />}
        </div>
    )
}

export default SkeletonNotificacoes
