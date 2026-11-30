import logoClara from '../../assets/img/logo_social_flux.png'
import logoEscura from '../../assets/img/logo_social_flux_dark.png'

/** Logo da marca (com o nome) que troca de versão conforme o tema: azul-marinho no claro, branca no escuro. */
function LogoMarca({ className = '' }: { className?: string }) {
    return (
        <>
            <img src={logoClara} alt="Social Flux" className={`logo-marca logo-marca-clara ${className}`.trim()} />
            <img src={logoEscura} alt="" aria-hidden="true" className={`logo-marca logo-marca-escura ${className}`.trim()} />
        </>
    )
}

export default LogoMarca
