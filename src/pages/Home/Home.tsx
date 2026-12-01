import BotaoNovasPublicacoes from '../../components/postagens/BotaoNovasPublicacoes'
import ListarPostagens from '../../components/postagens/ListarPostagens'
import NoContent from '../../components/common/NoContent'
import SkeletonPostagens from '../../components/postagens/SkeletonPostagens'
import { useFeed } from '../../hooks/usePostagens'

function Home() {
    const { postagens, setPostagens, carregando, falhou, recarregar, temMais, carregandoMais, carregarMais, temNovas, verNovas } =
        useFeed()

    if (carregando || falhou) {
        return (
            <div className="home">
                <SkeletonPostagens quantidade={4} falhou={falhou} onRecarregar={recarregar} />
            </div>
        )
    }

    return (
        <div className="home">
            {temNovas && <BotaoNovasPublicacoes onClick={verNovas} />}
            {postagens.length > 0 ? (
                <ListarPostagens
                    postagens={postagens}
                    setPostagens={setPostagens}
                    temMais={temMais}
                    carregandoMais={carregandoMais}
                    onCarregarMais={carregarMais}
                />
            ) : (
                <div className="px-3">
                    <NoContent msg="Não há postagens para ver, siga mais usuários para ver suas postagens" />
                </div>
            )}
        </div>
    )
}

export default Home
