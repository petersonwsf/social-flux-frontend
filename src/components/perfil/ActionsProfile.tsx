import { Link } from 'react-router-dom'
import type { EstadoRelacao } from '../../types/api'

interface ActionsProfileProps {
    ehProprioPerfil: boolean
    estado: EstadoRelacao
    username: string
    onSeguir: () => void
    onCancelarSolicitacao: () => void
    /** Id do modal de confirmação para deixar de seguir. */
    modalDeixarDeSeguirId: string
    /** Id do modal de confirmação para bloquear. */
    modalBloquearId: string
}

interface BotaoRelacaoProps {
    estado: EstadoRelacao
    onSeguir: () => void
    onCancelarSolicitacao: () => void
    modalDeixarDeSeguirId: string
}

/** Botão principal conforme o estado da relação: seguir, solicitado (cancela) ou seguindo (abre a confirmação). */
function BotaoRelacao({ estado, onSeguir, onCancelarSolicitacao, modalDeixarDeSeguirId }: BotaoRelacaoProps) {
    if (estado === 'NENHUM') {
        return (
            <button type="button" className="btn btn-primary d-flex align-items-center" onClick={onSeguir}>
                <ion-icon name="person-add-outline"></ion-icon> Seguir
            </button>
        )
    }

    if (estado === 'SEGUINDO') {
        return (
            <button
                type="button"
                className="btn btn-outline-primary d-flex align-items-center"
                data-bs-toggle="modal"
                data-bs-target={`#${modalDeixarDeSeguirId}`}
            >
                <ion-icon name="people-outline"></ion-icon> Seguindo
            </button>
        )
    }

    return (
        <button type="button" className="btn btn-secondary d-flex align-items-center" onClick={onCancelarSolicitacao}>
            Solicitado
        </button>
    )
}

function ActionsProfile({
    ehProprioPerfil,
    estado,
    username,
    onSeguir,
    onCancelarSolicitacao,
    modalDeixarDeSeguirId,
    modalBloquearId,
}: ActionsProfileProps) {
    if (ehProprioPerfil) {
        return (
            <Link to="/editar" className="btn btn-primary btn-editar-perfil d-inline-flex align-items-center gap-1 px-4">
                <ion-icon name="pencil-outline"></ion-icon> Editar perfil
            </Link>
        )
    }

    return (
        <div className="d-flex align-items-center gap-2">
            <BotaoRelacao
                estado={estado}
                onSeguir={onSeguir}
                onCancelarSolicitacao={onCancelarSolicitacao}
                modalDeixarDeSeguirId={modalDeixarDeSeguirId}
            />
            <div className="dropdown">
                <button
                    type="button"
                    className="btn btn-icon"
                    data-bs-toggle="dropdown"
                    aria-expanded="false"
                    aria-label="Mais ações do perfil"
                >
                    <ion-icon name="ellipsis-vertical-outline"></ion-icon>
                </button>
                <ul className="dropdown-menu dropdown-menu-end p-2">
                    <li>
                        <button
                            type="button"
                            className="dropdown-item d-flex align-items-center text-danger"
                            data-bs-toggle="modal"
                            data-bs-target={`#${modalBloquearId}`}
                        >
                            <ion-icon name="ban-outline"></ion-icon> Bloquear @{username}
                        </button>
                    </li>
                </ul>
            </div>
        </div>
    )
}

export default ActionsProfile
