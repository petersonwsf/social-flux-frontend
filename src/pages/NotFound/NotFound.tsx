import ButtonBack from '../../components/common/ButtonBack'

function NotFound() {
    return (
        <section className="notfound">
            <div className="w-100 pt-4">
                <ButtonBack />
            </div>
            <div className="d-flex justify-content-center align-items-center flex-column" style={{ height: '80vh' }}>
                <span className="aviso-card__icon aviso-card__icon--grande" aria-hidden="true">
                    <ion-icon name="help-circle-outline"></ion-icon>
                </span>
                <h1 className="display-6 mt-3">Página não encontrada</h1>
            </div>
        </section>
    )
}

export default NotFound
