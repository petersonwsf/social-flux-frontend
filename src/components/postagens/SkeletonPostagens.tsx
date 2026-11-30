import FalhaCarregamento from '../common/FalhaCarregamento'

interface SkeletonPostagensProps {
    quantidade?: number
    /** O carregamento demorou ou falhou: o efeito pulse para e aparece o botão de tentar de novo. */
    falhou?: boolean
    onRecarregar?: () => void
}

/** Esqueleto de um card de postagem (mesmo layout de `PostSecondary`): avatar, nome, texto e ações. */
function SkeletonPostagem({ animado }: { animado: boolean }) {
    return (
        <>
            <div className={`d-flex ps-2 ps-lg-4 pe-2 pt-2 pb-1 ${animado ? 'placeholder-glow' : ''}`}>
                <span className="placeholder rounded-circle foto-perfil-postagem skeleton-avatar flex-shrink-0"></span>
                <div className="d-flex flex-column w-100 ps-2">
                    <span className="placeholder col-5 mb-2"></span>
                    <span className="placeholder col-12 mb-1"></span>
                    <span className="placeholder col-9 mb-3"></span>
                    <span className="placeholder col-3"></span>
                </div>
            </div>
            <hr />
        </>
    )
}

/** Lista de esqueletos de postagem; mostra "Tentar novamente" quando `falhou`. */
function SkeletonPostagens({ quantidade = 3, falhou = false, onRecarregar }: SkeletonPostagensProps) {
    return (
        <div aria-busy={!falhou} aria-label="Carregando postagens">
            {Array.from({ length: quantidade }, (_, indice) => (
                <SkeletonPostagem key={indice} animado={!falhou} />
            ))}
            {falhou && onRecarregar && <FalhaCarregamento onRecarregar={onRecarregar} />}
        </div>
    )
}

export default SkeletonPostagens
