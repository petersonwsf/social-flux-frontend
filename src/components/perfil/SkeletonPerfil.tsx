/** Esqueleto do cabeçalho do perfil (mesmo layout de `InfoPerfil`): foto, username, nome e contadores. */
function SkeletonPerfil({ animado = true }: { animado?: boolean }) {
    return (
        <div className={`row g-0 px-2 px-lg-5 py-3 ${animado ? 'placeholder-glow' : ''}`} aria-busy={animado}>
            <div className="col-3 d-flex justify-content-center align-items-start">
                <span className="placeholder rounded-circle skeleton-avatar-perfil"></span>
            </div>
            <div className="col-9 d-flex justify-content-between align-items-start ps-2 ps-lg-4">
                <div className="d-flex flex-column w-50">
                    <span className="placeholder col-8 mb-2"></span>
                    <span className="placeholder col-6"></span>
                </div>
                <div className="d-flex gap-3">
                    <span className="placeholder numero-relacoes-placeholder"></span>
                    <span className="placeholder numero-relacoes-placeholder"></span>
                </div>
            </div>
        </div>
    )
}

export default SkeletonPerfil
