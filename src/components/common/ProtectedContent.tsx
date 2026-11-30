/** Aviso de conta privada: ícone de cadeado nas cores do tema e a orientação para seguir o perfil. */
function ProtectedContent() {
    return (
        <div className="aviso-card" role="status">
            <span className="aviso-card__icon" aria-hidden="true">
                <ion-icon name="lock-closed-outline"></ion-icon>
            </span>
            <p className="aviso-card__titulo">Esta conta é privada</p>
            <p className="aviso-card__texto">Siga este perfil para ver as publicações.</p>
        </div>
    )
}

export default ProtectedContent
