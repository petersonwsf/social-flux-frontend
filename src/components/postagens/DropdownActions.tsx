import { createPortal } from 'react-dom'
import { useBloqueio } from '../../hooks/useBloqueio'
import ModalAction from '../modals/ModalAction'
import type { UsuarioResumo } from '../../types/api'

interface DropdownActionsProps {
    /** Id da postagem: identifica os modais de confirmação. */
    id: string
    autor: UsuarioResumo
    /** A postagem é do usuário logado: o menu oferece excluir; nas dos outros, bloquear o autor. */
    ehAutor: boolean
    onExcluir: () => void
    /** Chamado depois de bloquear o autor (ex.: sair da página da postagem, que deixou de ser visível). */
    aoBloquear?: () => void
}

/**
 * Menu "⋯" da postagem. Do autor: "Excluir postagem". De outra pessoa: "Bloquear @autor". As duas ações abrem um modal de
 * confirmação (renderizado no `body`, fora do card, para não ser afetado pelo layout dele) e só agem ao confirmar.
 */
function DropdownActions({ id, autor, ehAutor, onExcluir, aoBloquear }: DropdownActionsProps) {
    const { bloquear } = useBloqueio()
    const idModal = `${ehAutor ? 'modalExcluirPostagem' : 'modalBloquearPostagem'}-${id}`

    const confirmarBloqueio = async () => {
        if (await bloquear(autor)) aoBloquear?.()
    }

    return (
        <div className="dropdown">
            <button
                type="button"
                className="btn btn-icon"
                data-bs-toggle="dropdown"
                aria-expanded="false"
                aria-label="Mais ações"
            >
                <ion-icon name="ellipsis-vertical-outline"></ion-icon>
            </button>
            <ul className="dropdown-menu dropdown-menu-end p-2">
                <li>
                    <button
                        type="button"
                        className="dropdown-item d-flex align-items-center text-danger"
                        data-bs-toggle="modal"
                        data-bs-target={`#${idModal}`}
                    >
                        {ehAutor ? (
                            <>
                                <ion-icon name="trash-outline"></ion-icon> Excluir postagem
                            </>
                        ) : (
                            <>
                                <ion-icon name="ban-outline"></ion-icon> Bloquear @{autor.username}
                            </>
                        )}
                    </button>
                </li>
            </ul>
            {createPortal(
                ehAutor ? (
                    <ModalAction
                        id={idModal}
                        title="Excluir postagem?"
                        descricao="Essa ação não pode ser desfeita. A postagem e suas imagens serão removidas."
                        icone="trash-outline"
                        titleAction="Excluir"
                        action={onExcluir}
                        danger
                    />
                ) : (
                    <ModalAction
                        id={idModal}
                        title={`Bloquear @${autor.username}?`}
                        descricao="Nenhum dos dois verá o perfil, as postagens nem as notificações do outro, e os vínculos de seguir entre vocês serão desfeitos. Você pode desbloquear em Configurações."
                        icone="ban-outline"
                        titleAction="Bloquear"
                        action={() => void confirmarBloqueio()}
                        danger
                    />
                ),
                document.body,
            )}
        </div>
    )
}

export default DropdownActions
