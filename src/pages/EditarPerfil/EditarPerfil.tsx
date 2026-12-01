import Avatar from '../../components/common/Avatar'
import ButtonBack from '../../components/common/ButtonBack'
import FormAlterarFotoPerfil from '../../components/forms/FormAlterarFotoPerfil'
import FormEditarPerfil from '../../components/forms/FormEditarPerfil'
import { useCurrentUser } from '../../hooks/useAuth'
import { useConta } from '../../hooks/useConta'

function EditarPerfil() {
    const user = useCurrentUser()
    const { editarPerfil, atualizarFotoPerfil } = useConta()

    return (
        <div className="editar-perfil">
            <ButtonBack />
            <div className="d-flex justify-content-center align-items-center flex-column">
                <button
                    type="button"
                    className="foto-edicao-botao my-2"
                    data-bs-toggle="modal"
                    data-bs-target="#modalFotoDePerfil"
                    aria-label="Alterar foto de perfil"
                >
                    <Avatar user={user} className="foto-edicao" />
                    <span className="foto-edicao-selo" aria-hidden="true">
                        <ion-icon name="camera-outline"></ion-icon>
                    </span>
                </button>
            </div>
            <hr />
            <div className="row g-0 px-3">
                <div className="col-12 mb-3">
                    <FormEditarPerfil user={user} onSubmit={editarPerfil} />
                </div>
            </div>

            <div className="modal fade" id="modalFotoDePerfil" tabIndex={-1} aria-hidden="true">
                <div className="modal-dialog modal-dialog-centered">
                    <div className="modal-content">
                        <div className="modal-body">
                            <p className="fw-semibold text-center">Alterar foto de perfil</p>
                            <FormAlterarFotoPerfil onSubmit={atualizarFotoPerfil} />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default EditarPerfil
