import ButtonBack from '../../components/common/ButtonBack'
import ModalAction from '../../components/modals/ModalAction'
import ModalAlterarSenha from '../../components/modals/ModalAlterarSenha'
import ModalExcluirUsuario from '../../components/modals/ModalExcluirUsuario'
import ModalListUsers from '../../components/modals/ModalListUsers'
import FormPrivacidade from '../../components/forms/FormPrivacidade'
import { useAuth, useCurrentUser } from '../../hooks/useAuth'
import { useBloqueio } from '../../hooks/useBloqueio'
import { useConta } from '../../hooks/useConta'
import { useListaRelacoes } from '../../hooks/useListaRelacoes'
import { useModalAberto } from '../../hooks/useModalAberto'
import { useTheme } from '../../hooks/useTheme'
import * as relacaoService from '../../services/relacaoService'
import type { UsuarioResumo } from '../../types/api'

const MODAL_BLOQUEADOS = 'modalBloqueados'

function Settings() {
    const { darkMode, toggleTheme } = useTheme()
    const user = useCurrentUser()
    const { logout, emailVerified } = useAuth()
    const { sairDeTodosOsDispositivos, reenviarVerificacao } = useConta()
    const { desbloquear } = useBloqueio()
    // A lista só é buscada quando o modal é aberto pela primeira vez; a lista de bloqueados não tem busca.
    const bloqueados = useListaRelacoes(useModalAberto(MODAL_BLOQUEADOS), (_busca, cursor) =>
        relacaoService.listarBloqueados(cursor),
    )

    const aoDesbloquear = async (usuario: UsuarioResumo) => {
        if (await desbloquear(usuario)) bloqueados.remover(usuario.id)
    }

    return (
        <section className="settings">
            <ButtonBack />
            <div className="px-4">
                <h2 className="display-5 mb-4">Configurações</h2>
                <div className="settings-group">
                    <p className="subtitle">Como o conteúdo será exibido para você</p>
                    <div className="form-check form-switch">
                        <input
                            className="form-check-input"
                            type="checkbox"
                            role="switch"
                            id="darkMode"
                            checked={darkMode}
                            onChange={toggleTheme}
                        />
                        <label htmlFor="darkMode" className="form-check-label">
                            Modo escuro
                        </label>
                    </div>
                </div>
<div className="settings-group">
                    <p className="subtitle">Privacidade</p>
                    <FormPrivacidade user={user} />
                    <button
                        type="button"
                        className="btn btn-link d-flex align-items-center text-decoration-none ps-0"
                        data-bs-toggle="modal"
                        data-bs-target={`#${MODAL_BLOQUEADOS}`}
                    >
                        <ion-icon name="ban-outline"></ion-icon> Usuários bloqueados
                    </button>
                </div>
                <div className="settings-group">
                    <p className="subtitle">Segurança</p>
                    {!emailVerified && (
                        <div className="alert alert-warning d-flex justify-content-between align-items-center flex-wrap gap-2">
                            <span>Seu e-mail ainda não foi confirmado.</span>
                            <button
                                type="button"
                                className="btn btn-sm btn-outline-primary"
                                onClick={() => void reenviarVerificacao()}
                            >
                                Reenviar e-mail
                            </button>
                        </div>
                    )}
                    <button
                        type="button"
                        className="btn btn-link d-flex align-items-center text-decoration-none ps-0"
                        data-bs-toggle="modal"
                        data-bs-target="#modalAlterarSenha"
                    >
                        <ion-icon name="lock-closed-outline"></ion-icon> Alterar senha
                    </button>
                    <button
                        type="button"
                        className="btn btn-link d-flex align-items-center text-decoration-none ps-0"
                        data-bs-toggle="modal"
                        data-bs-target="#modalSairDeTodos"
                    >
                        <ion-icon name="phone-portrait-outline"></ion-icon> Sair de todos os dispositivos
                    </button>
                </div>
                <div className="settings-group">
                    <p className="subtitle">Conta</p>
                    <button
                        type="button"
                        className="btn btn-link text-danger d-flex align-items-center text-decoration-none ps-0"
                        data-bs-toggle="modal"
                        data-bs-target="#modalLogout"
                    >
                        <ion-icon name="log-out-outline"></ion-icon> Sair
                    </button>
                    <button
                        type="button"
                        className="btn btn-link text-danger d-flex align-items-center text-decoration-none ps-0"
                        data-bs-toggle="modal"
                        data-bs-target="#modalExcluirConta"
                    >
                        <ion-icon name="close-circle-outline"></ion-icon> Excluir conta
                    </button>
                </div>
            </div>
            <ModalAction
                id="modalLogout"
                title="Sair da conta?"
                descricao="Você precisará entrar novamente para acessar sua conta neste dispositivo."
                icone="log-out-outline"
                titleAction="Sair"
                action={() => void logout()}
                danger
            />
            <ModalAction
                id="modalSairDeTodos"
                title="Sair de todos os dispositivos?"
                descricao="A sessão será encerrada em todos os aparelhos, inclusive neste, e será preciso entrar de novo."
                icone="phone-portrait-outline"
                action={() => void sairDeTodosOsDispositivos()}
                titleAction="Sair de todos"
                danger
            />
            <ModalListUsers
                id={MODAL_BLOQUEADOS}
                title="Usuários bloqueados"
                msgDefault="Você não bloqueou ninguém"
                users={bloqueados.usuarios}
                erro={bloqueados.erro}
                temMais={bloqueados.temMais}
                carregando={bloqueados.carregando}
                onCarregarMais={bloqueados.carregarMais}
                onRemover={(usuario) => void aoDesbloquear(usuario)}
                rotuloRemover="Desbloquear"
                semLink
            />
            <ModalAlterarSenha id="modalAlterarSenha" />
            <ModalExcluirUsuario id="modalExcluirConta" />
        </section>
    )
}

export default Settings
