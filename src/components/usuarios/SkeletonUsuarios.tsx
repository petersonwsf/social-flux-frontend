import FalhaCarregamento from '../common/FalhaCarregamento'

interface SkeletonUsuariosProps {
    quantidade?: number
    /** A busca demorou ou falhou: o efeito pulse para e aparece o botão de tentar de novo. */
    falhou?: boolean
    onRecarregar?: () => void
}

/** Esqueleto de um resultado de pesquisa (mesmo layout de `CardUsuarioSearch`): foto, username e nome. */
function SkeletonUsuario({ animado }: { animado: boolean }) {
    return (
        <li className={`my-1 nav-link d-flex align-items-center ${animado ? 'placeholder-glow' : ''}`}>
            <span className="placeholder rounded-circle foto-search skeleton-avatar-busca me-3 flex-shrink-0"></span>
            <div className="d-flex flex-column w-50">
                <span className="placeholder col-8 mb-2"></span>
                <span className="placeholder col-6"></span>
            </div>
        </li>
    )
}

/** Lista de esqueletos de usuário para a pesquisa; mostra "Tentar novamente" quando `falhou`. */
function SkeletonUsuarios({ quantidade = 4, falhou = false, onRecarregar }: SkeletonUsuariosProps) {
    return (
        <div aria-busy={!falhou} aria-label="Buscando usuários">
            <ul className="nav nav-pills flex-column">
                {Array.from({ length: quantidade }, (_, indice) => (
                    <SkeletonUsuario key={indice} animado={!falhou} />
                ))}
            </ul>
            {falhou && onRecarregar && <FalhaCarregamento onRecarregar={onRecarregar} />}
        </div>
    )
}

export default SkeletonUsuarios
