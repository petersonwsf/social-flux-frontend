import Avatar from '../common/Avatar'

const TEXTO = 'perfil não encontrado'

/** Perfil padrão exibido quando o username não existe: foto padrão e nome/username "perfil não encontrado". */
function PerfilNaoEncontrado() {
    return (
        <div className="row g-0 px-2 px-lg-5 py-3" role="status">
            <div className="col-3 d-flex justify-content-center align-items-start">
                <Avatar className="foto-perfil" alt="Foto de perfil padrão" />
            </div>
            <div className="col-9 d-flex flex-column justify-content-center ps-2 ps-lg-4 min-w-0">
                <p className="perfil-username text-truncate mb-0">{TEXTO}</p>
                <p className="perfil-nome text-secondary text-truncate mb-0">{TEXTO}</p>
            </div>
        </div>
    )
}

export default PerfilNaoEncontrado
