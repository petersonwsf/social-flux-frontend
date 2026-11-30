interface FalhaCarregamentoProps {
    onRecarregar: () => void
    msg?: string
}

/** Aviso de carregamento que demorou demais ou falhou, com o botão que repete a requisição. */
function FalhaCarregamento({
    onRecarregar,
    msg = 'Não foi possível carregar. Verifique a conexão e tente novamente.',
}: FalhaCarregamentoProps) {
    return (
        <div className="text-center my-3 px-3" role="alert">
            <p className="text-secondary small mb-2">{msg}</p>
            <button type="button" className="btn btn-outline-primary btn-sm" onClick={onRecarregar}>
                <ion-icon name="refresh-outline"></ion-icon> Tentar novamente
            </button>
        </div>
    )
}

export default FalhaCarregamento
