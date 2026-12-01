interface BotaoNovasPublicacoesProps {
    onClick: () => void
}

/** Botão flutuante "Ver novas publicações", fixo no topo da área de conteúdo enquanto o feed rola. */
function BotaoNovasPublicacoes({ onClick }: BotaoNovasPublicacoesProps) {
    return (
        <div className="novas-publicacoes">
            <button type="button" className="btn btn-primary btn-sm rounded-pill shadow" onClick={onClick}>
                <ion-icon name="arrow-up-outline" className="me-1"></ion-icon>
                Ver novas publicações
            </button>
        </div>
    )
}

export default BotaoNovasPublicacoes
