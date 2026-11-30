/** Estado "não encontrado" (ex.: publicação): cartão discreto com ícone nas cores do tema e a mensagem. */
function NotFoundMessage({ msg }: { msg: string }) {
    return (
        <div className="not-found-message" role="status">
            <span className="not-found-message__icon" aria-hidden="true">
                <ion-icon name="newspaper-outline"></ion-icon>
            </span>
            <p className="not-found-message__text">{msg}</p>
        </div>
    )
}

export default NotFoundMessage
