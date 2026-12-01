import { useCallback, type Dispatch, type SetStateAction } from 'react'
import { useExcluirPostagem } from '../../hooks/usePostagemActions'
import { useAoBloquearUsuario } from '../../lib/eventosBloqueio'
import PostSecondary from './PostSecondary'
import type { Postagem } from '../../types/api'

interface ListarPostagensProps {
    postagens: Postagem[]
    setPostagens: Dispatch<SetStateAction<Postagem[]>>
    /** Há mais páginas no servidor (mostra "Carregar mais"). */
    temMais?: boolean
    carregandoMais?: boolean
    onCarregarMais?: () => void
}

/**
 * Lista de `PostSecondary` paginada: remove da lista a postagem excluída e as de quem acabou de ser bloqueado, e busca a
 * página seguinte sob demanda.
 */
function ListarPostagens({ postagens, setPostagens, temMais = false, carregandoMais = false, onCarregarMais }: ListarPostagensProps) {
    const removerDaLista = useCallback(
        (id: string) => setPostagens((lista) => lista.filter((postagem) => postagem.id !== id)),
        [setPostagens],
    )
    const excluir = useExcluirPostagem(removerDaLista)
    // Bloqueou alguém (pelo menu de uma postagem): o conteúdo dessa pessoa sai da lista na hora.
    useAoBloquearUsuario(
        useCallback(
            (idUsuario: string) => setPostagens((lista) => lista.filter((postagem) => postagem.autor.id !== idUsuario)),
            [setPostagens],
        ),
    )

    return (
        <div>
            {postagens.map((postagem) => (
                <PostSecondary key={postagem.id} postagem={postagem} onExcluir={(id) => void excluir(id)} />
            ))}
            <div className="w-100 text-center pb-3">
                {temMais && onCarregarMais ? (
                    <button
                        type="button"
                        className="btn btn-outline-primary btn-sm"
                        onClick={onCarregarMais}
                        disabled={carregandoMais}
                    >
                        {carregandoMais ? 'Carregando…' : 'Carregar mais'}
                    </button>
                ) : (
                    <p className="text-secondary">°</p>
                )}
            </div>
        </div>
    )
}

export default ListarPostagens
