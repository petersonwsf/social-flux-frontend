interface MenuPerfilProps {
    username: string
    /** Id do modal de confirmação para bloquear. */
    modalBloquearId: string
}

/** Menu "⋯" do perfil de outra pessoa (fica no canto superior direito do cabeçalho): hoje, "Bloquear @username". */
function MenuPerfil({ username, modalBloquearId }: MenuPerfilProps) {
    return (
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
    )
}

export default MenuPerfil
