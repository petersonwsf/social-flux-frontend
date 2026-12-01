# Componentes — FrontEnd

Componentes reutilizáveis em `src/components/`, agrupados por área. Antes de criar um componente novo, procure aqui um que
já resolva (ou que possa ganhar uma prop). Ao criar/alterar um componente, atualize este arquivo no mesmo commit.

Convenções: um componente por arquivo com `export default` (exceto `FormField.tsx` e `PostActions.tsx`, que exportam mais de um);
estilo com classes do Bootstrap e de `src/styles/components.css`; ícones com `<ion-icon name="...">` (registre ícones novos em
`src/lib/icons.ts`); modais são do Bootstrap, abertos por `data-bs-toggle="modal"` + `data-bs-target="#<id>"`, por isso recebem um `id`.

Legenda da coluna **Usado em**: onde o componente é usado hoje (ajuda a medir o impacto de uma mudança).

## `common/` — genéricos, sem regra de negócio

| Componente | Caminho | Para que serve | Props principais | Usado em |
| --- | --- | --- | --- | --- |
| `Avatar` | `src/components/common/Avatar.tsx` | Foto de perfil circular com fallback para a imagem padrão; monta a URL com `getAvatarUrl` | `user?` (`foto_perfil`, `username`), `size?` (px ou CSS) + qualquer atributo de `<img>` | sidebar, cards de usuário/postagem, perfil, editar perfil |
| `ButtonBack` | `src/components/common/ButtonBack.tsx` | Botão de ícone "voltar" (`navigate(-1)`) | — | quase todas as páginas autenticadas |
| `Loading` | `src/components/common/Loading.tsx` | Animação de carregamento | `width?` (CSS, padrão `300px`) | `SearchUsuario`, `ModalListUsers` |
| `NoContent` | `src/components/common/NoContent.tsx` | Ícone (cor do tema) + mensagem, centralizados, para listas vazias (compacto no mobile, sem altura mínima) | `msg` | `Home`, `PerfilPostagens` |
| `FalhaCarregamento` | `src/components/common/FalhaCarregamento.tsx` | Aviso de carregamento que falhou ou passou de 10 s, com o botão "Tentar novamente" | `onRecarregar`, `msg?` | `SkeletonPostagens`, `Perfil` |
| `NotFoundMessage` | `src/components/common/NotFoundMessage.tsx` | Cartão discreto com ícone (cor do tema) + mensagem de publicação não encontrada, fonte reduzida | `msg` | `PostPage` |
| `ProtectedContent` | `src/components/common/ProtectedContent.tsx` | Aviso de conta privada: ícone de cadeado (cor do tema) + orientação para seguir o perfil | — | `Perfil` |
| `TabMenu` | `src/components/common/TabMenu.tsx` | Menu de abas genérico e tipado pelo id da aba | `tabs` (`{ id, label }[]`), `active`, `onChange(id)` | `Perfil`, `Notifications` |
| `ToastApoio` | `src/components/common/ToastApoio.tsx` | Toast de apoio emocional mostrado quando uma postagem é recusada por automutilação (`conteudo_automutilacao`): mensagem do servidor, "Ligar para o 188" (`tel:`) e link para cvv.org.br; fica 30 s na tela (os toasts comuns, 6 s) | `mensagem`, `onFechar()` | `ToastProvider` (via `useToast().apoio`) |
| `Deslizante` | `src/components/common/Deslizante.tsx` | Mostra/oculta o conteúdo com deslize vertical (abre e fecha animado; só desmonta ao fim do fechamento) | `aberto`, `children`, `className?` | `Postagem`, `PostSecondary` (formulário de comentário) |

## `auth/` — telas de conta

| Componente | Caminho | Para que serve | Props principais | Usado em |
| --- | --- | --- | --- | --- |
| `AuthShell` | `src/components/auth/AuthShell.tsx` | Moldura (cartão centralizado com título) das telas de conta fora do login | `title`, `children` | `ForgotPassword`, `ResetPassword`, `VerifyEmail` |

## `forms/` — formulários (Formik + Yup)

Cada formulário define o próprio esquema Yup e recebe `onSubmit` assíncrono; a chamada à API fica no hook/página.

| Componente | Caminho | Para que serve | Props principais | Usado em |
| --- | --- | --- | --- | --- |
| `FormField` | `src/components/forms/FormField.tsx` | Campo de texto/textarea com label flutuante e erro do Formik (usar dentro de `<Formik>`) | `name`, `label`, `type?`, `as?: 'textarea'`, `height?`, `emoji?` (seletor de emojis abaixo do textarea) | formulários, `ForgotPassword`, `ResetPassword`, modais de senha |
| `FileField` | `src/components/forms/FormField.tsx` | Input de arquivo que grava o `File` (ou, com `multiple`, o `File[]`) no estado do Formik | `name`, `label`, `accept?` (padrão `image/*`), `id?`, `multiple?` | `FormCriarPostagem`, `FormAlterarFotoPerfil` |
| `FormSignin` | `src/components/forms/FormSignin.tsx` | Login (e-mail ou username, e senha) com link para alternar ao cadastro | `onSubmit(LoginPayload)`, `toggleForm()` | `Login` |
| `FormSignup` | `src/components/forms/FormSignup.tsx` | Cadastro (e-mail, telefone, sexo, nascimento, nome, username, senha + confirmação) | `onSubmit(RegisterPayload)`, `toggleForm()` | `Login` |
| `FormCriarPostagem` | `src/components/forms/FormCriarPostagem.tsx` | Nova postagem (página `/criarPost`, usada no mobile): texto com emojis e/ou imagem (PNG, JPEG, WebP) ou GIF, com as regras de `lib/midia.ts` no cliente | `onSubmit(CriarPostagemPayload)` | `CriarPostagem` |
| `FormComentar` | `src/components/forms/FormComentar.tsx` | Resposta a uma postagem (texto, emojis na posição do cursor e/ou imagem/GIF por modal), com avatar do usuário e validação "texto ou imagem" | `user`, `idPostagem` (UUID; gera id de modal único), `onSubmit(CriarPostagemPayload)` | `Postagem`, `PostSecondary` |
| `SeletorEmoji` | `src/components/forms/SeletorEmoji.tsx` | Botão com grade de emojis (dropdown do Bootstrap) | `onSelecionar(emoji)` | `FormComentar`, `FormField` (`emoji`) |
| `FormEditarPerfil` | `src/components/forms/FormEditarPerfil.tsx` | Edição de username, nome e biografia (com emojis); botão salvar com ícone de check e spinner (no mobile vira um botão redondo flutuante acima da barra de navegação) | `user`, `onSubmit(EditarPerfilPayload)` | `EditarPerfil` |
| `FormPrivacidade` | `src/components/forms/FormPrivacidade.tsx` | Opção "Conta privada": o interruptor abre um `ModalAction` de confirmação e só salva ao confirmar (sem botão de salvar; spinner ao lado enquanto salva); usa `useConta` | `user` | `Settings` |
| `FormAlterarFotoPerfil` | `src/components/forms/FormAlterarFotoPerfil.tsx` | Troca da foto em dois passos: área quadrada de borda pontilhada (arrastar e soltar ou clicar) e, depois, prévia circular do recorte central com o botão Salvar (loading enquanto processa) | `onSubmit(foto: File)` | `EditarPerfil` |

## `modals/` — modais do Bootstrap

| Componente | Caminho | Para que serve | Props principais | Usado em |
| --- | --- | --- | --- | --- |
| `ModalAction` | `src/components/modals/ModalAction.tsx` | Confirmação genérica: ícone em círculo no topo, título, texto de apoio e dois botões lado a lado (Cancelar e confirmar); estilos `.modal-acao*` em `components.css` | `id`, `title`, `descricao?`, `icone?` (ionicons), `titleAction`, `action()`, `danger?` (ícone e botão vermelhos) | `Sidebar` e `Settings` (sair, sair de todos), `Perfil` (deixar de seguir e bloquear), `FormPrivacidade`, `DropdownActions` (excluir postagem e bloquear o autor) |
| `ModalListUsers` | `src/components/modals/ModalListUsers.tsx` | Lista de usuários (`UsuarioResumo`) com avatar e link para o perfil; opcionalmente paginada ("Carregar mais"), com mensagem de erro no lugar da lista e botão por item ("Remover" por padrão, ou o `rotuloRemover`); ocupa a altura toda da tela; título pequeno e centralizado, itens compactos (foto 40px, username e nome abaixo) e, com `onBuscaChange`, campo de busca no topo (quem usa faz a busca, com debounce, p.ex. `useListaRelacoes`); loading pequeno no lugar da lista enquanto `buscando` | `id`, `title`, `users`, `msgDefault` (lista vazia), `erro?`, `temMais?`, `carregando?`, `onCarregarMais?`, `onRemover?(usuario)`, `rotuloRemover?` (ex.: "Desbloquear"), `semLink?` (itens que não levam ao perfil, como os bloqueados), `busca?`, `onBuscaChange?(busca)`, `buscando?` | `Perfil` (seguidores/seguidos), `RelacoesEmComum`, `Settings` (usuários bloqueados) |
| `ModalAlterarSenha` | `src/components/modals/ModalAlterarSenha.tsx` | Troca de senha (atual, nova, confirmação); usa `useConta` | `id` | `Settings` |
| `ModalExcluirUsuario` | `src/components/modals/ModalExcluirUsuario.tsx` | Exclusão da conta com senha + confirmação, no mesmo estilo do `ModalAction` (ícone, texto de apoio, Cancelar e botão vermelho com spinner); usa `useConta` | `id` | `Settings` |
| `ModalFotoPerfil` | `src/components/modals/ModalFotoPerfil.tsx` | Foto de perfil ampliada no centro da tela, com fundo embaçado; fecha ao clicar fora ou em Esc | `id`, `user` (`foto_perfil`, `username`) | `InfoPerfil` |
| `ModalImagemComentario` | `src/components/modals/ModalImagemComentario.tsx` | Escolha de imagens (até 5) ou um GIF para anexar a um comentário | `id`, `onSelect(files: File[])` | `FormComentar` |
| `ModalPostar` | `src/components/modals/ModalPostar.tsx` | Modal "Postar" (estilo rede social): texto com emojis, até 5 imagens (ou um GIF) com miniaturas removíveis, contador e botão com spinner; ao publicar emite `emitirPostagemCriada` (feed e perfil abertos atualizam) | `user`; exporta `MODAL_POSTAR` (id) | `Sidebar` (botão em `SidebarMenu`) |

## `layout/` — casca das telas autenticadas

| Componente | Caminho | Para que serve | Props principais | Usado em |
| --- | --- | --- | --- | --- |
| `ProtectedLayout` | `src/components/layout/ProtectedLayout.tsx` | Rota-pai das telas autenticadas: redireciona sem sessão, monta `NotificationsProvider`, sidebar (desktop), cabeçalho e rodapé (mobile) e o `<Outlet />` | — | `App.tsx` |
| `Brand` | `src/components/layout/Brand.tsx` | Logo da marca (`LogoMarca`) com link para `/` | `className?` | sidebar, cabeçalho mobile |
| `LogoMarca` | `src/components/common/LogoMarca.tsx` | Logo com o nome que troca de versão conforme o tema (azul-marinho no claro, branca no escuro) | `className?` | `Brand`, `AuthShell`, `Login` |
| `FooterBar` | `src/components/layout/FooterBar.tsx` | Navegação do mobile: barra fixa no rodapé (início, busca, notificações com badge de não vistas + solicitações, perfil com foto, configurações) e botão redondo "Postar" no canto inferior direito (abre `ModalPostar`) | `user` | `ProtectedLayout` |
| `Sidebar` | `src/components/layout/sidebar/Sidebar.tsx` | Sidebar fixa (só desktop) que troca entre as visões menu, busca, solicitações e notificações; botão "Sair" (vermelho, contorno; abre a confirmação) no rodapé | `user` | `ProtectedLayout` |
| `SidebarMenu` | `src/components/layout/sidebar/SidebarMenu.tsx` | Links da sidebar: Página inicial, Buscar usuário, Notificações, Solicitações, Meu perfil (com a foto no lugar do ícone) e Configurações, mais o botão Postar (abre `ModalPostar`); badges de solicitações (total real, também em tooltip: "N solicitações pendentes") e de não vistas | `user`, `solicitacoesPendentes`, `naoVistas`, `onAbrirSolicitacoes`, `onAbrirBusca`, `onAbrirNotificacoes` | `Sidebar` |
| `SearchUsuario` | `src/components/layout/sidebar/SearchUsuario.tsx` | Busca de usuários dentro da sidebar (input com lupa, debounce de 1 s e loading pequeno enquanto aguarda) | `onVoltar()` | `Sidebar` |
| `SidebarRelacoes` | `src/components/layout/sidebar/SidebarRelacoes.tsx` | Solicitações de seguir dentro da sidebar | `solicitacoes`, `temMais`, `onVoltar`, `onCarregarMais`, `onAceitar(solicitacao)`, `onRecusar(solicitacao)` | `Sidebar` |
| `NotificationsSidebar` | `src/components/layout/sidebar/NotificationsSidebar.tsx` | Notificações dentro da sidebar (marca a área como aberta: badge zerado e sem toast); marca como vistas ao voltar | `onVoltar()` | `Sidebar` |
| `SidebarBackLink` | `src/components/layout/sidebar/SidebarBackLink.tsx` | Link "voltar" das visões internas da sidebar | `onClick()` | visões da sidebar |

## `postagens/`

| Componente | Caminho | Para que serve | Props principais | Usado em |
| --- | --- | --- | --- | --- |
| `Postagem` | `src/components/postagens/Postagem.tsx` | Card completo de uma postagem (página de detalhe): autor, texto, imagem/GIF, data, contadores, curtir, comentar, excluir (só o autor) | `postagem`, `onExcluir(id)`, `onResposta?()` | `PostPage` |
| `PostSecondary` | `src/components/postagens/PostSecondary.tsx` | Card compacto para listas e para a cadeia de pais; contadores e "curti" vêm da própria postagem | `postagem`, `onExcluir(id)` | `ListarPostagens`, `PostPage` |
| `ListarPostagens` | `src/components/postagens/ListarPostagens.tsx` | Lista de `PostSecondary` que remove da lista a postagem excluída e as de quem acabou de ser bloqueado (`useAoBloquearUsuario`) e mostra "Carregar mais" quando há outra página | `postagens`, `setPostagens`, `temMais?`, `carregandoMais?`, `onCarregarMais?()` | `Home`, `PerfilPostagens`, `PostPage` |
| `SkeletonPostagens` | `src/components/postagens/SkeletonPostagens.tsx` | Lista de esqueletos pulsantes de postagem (layout de `PostSecondary`); com `falhou`, para o pulse e mostra `FalhaCarregamento` | `quantidade?`, `falhou?`, `onRecarregar?` | `Home`, `PerfilPostagens`, `Perfil`, `PostPage` |
| `BotaoNovasPublicacoes` | `src/components/postagens/BotaoNovasPublicacoes.tsx` | Botão flutuante "Ver novas publicações" (seta para cima), fixo no topo da área de conteúdo (`.novas-publicacoes`) enquanto o feed rola; aparece quando `useFeed` indica `temNovas` | `onClick()` | `Home` |
| `GaleriaImagens` | `src/components/postagens/GaleriaImagens.tsx` | Anexos da postagem em grade (1 a 5 imagens; 1 aparece inteira, 2 ou mais ficam cortadas nos quadros); clicar abre o `CarrosselImagens` | `imagens` (`ImagemPostagem[]`), `className?` | `Postagem`, `PostSecondary` |
| `CarrosselImagens` | `src/components/postagens/CarrosselImagens.tsx` | Carrossel em tela cheia com as imagens completas (setas, teclado, Esc, clique no fundo) | `imagens`, `indice`, `onMudar(i)`, `onFechar()` | `GaleriaImagens` |
| `EmRespostaA` | `src/components/postagens/EmRespostaA.tsx` | "Em resposta a @fulano" (ou "a uma publicação" quando o pai não é visível) | `pai` (`PaiPostagem`), `comLink?` | `Postagem`, `PostSecondary` |
| `LikeButton` | `src/components/postagens/PostActions.tsx` | Botão de curtir/descurtir (coração cheio quando curtido) | `curtido` (boolean), `onToggle()` | cards de postagem |
| `CommentButton` | `src/components/postagens/PostActions.tsx` | Botão de comentar | `onClick()` | cards de postagem |
| `DropdownActions` | `src/components/postagens/DropdownActions.tsx` | Menu "⋯" da postagem: do autor, "Excluir postagem"; de outra pessoa, "Bloquear @autor" (usa `useBloqueio`). As duas ações abrem um `ModalAction` de confirmação (renderizado no `body`) | `id` (da postagem), `autor`, `ehAutor`, `onExcluir()`, `aoBloquear?()` (depois de bloquear; a página de detalhe volta ao início) | cards de postagem |

## `perfil/`

| Componente | Caminho | Para que serve | Props principais | Usado em |
| --- | --- | --- | --- | --- |
| `InfoPerfil` | `src/components/perfil/InfoPerfil.tsx` | Cabeçalho do perfil: avatar (clicável, abre `ModalFotoPerfil`), nome, bio, contadores, ações e seguidores em comum. Exporta os ids de modal `MODAL_SEGUIDORES`, `MODAL_SEGUIDOS`, `MODAL_DEIXAR_DE_SEGUIR`, `MODAL_BLOQUEAR` | `perfil`, `user`, `numeroSeguidores`, `numeroSeguidos`, `carregandoContagens?`, `estado`, `onSeguir`, `onCancelarSolicitacao` | `Perfil` |
| `PerfilNaoEncontrado` | `src/components/perfil/PerfilNaoEncontrado.tsx` | Perfil padrão para username inexistente: foto padrão e nome/username "perfil não encontrado" (sem contadores, ações ou abas) | — | `Perfil` |
| `SkeletonPerfil` | `src/components/perfil/SkeletonPerfil.tsx` | Esqueleto pulsante (pílulas arredondadas e translúcidas) do cabeçalho do perfil (foto, nome e contadores), no mesmo layout de `InfoPerfil` | `animado?` | `Perfil` |
| `ActionsProfile` | `src/components/perfil/ActionsProfile.tsx` | Botão conforme o estado da relação: editar perfil (próprio), seguir (`NENHUM`), solicitado (`SOLICITADO`, cancela) ou seguindo (`SEGUINDO`, abre confirmação) | `ehProprioPerfil`, `estado`, `onSeguir`, `onCancelarSolicitacao`, `modalDeixarDeSeguirId` | `InfoPerfil` |
| `MenuPerfil` | `src/components/perfil/MenuPerfil.tsx` | Menu "⋯" do perfil de outra pessoa, no canto superior direito do cabeçalho: "Bloquear @username" (abre o modal de confirmação) | `username`, `modalBloquearId` | `InfoPerfil` |
| `NumeroRelacoes` | `src/components/perfil/NumeroRelacoes.tsx` | Contador clicável (seguidores/seguindo) que abre um modal; com `carregando`, mostra um placeholder pulsante no lugar do número | `label`, `numero`, `modalId`, `carregando?` | `InfoPerfil` |

## `relacoes/`

| Componente | Caminho | Para que serve | Props principais | Usado em |
| --- | --- | --- | --- | --- |
| `CardRelacaoNaoAceita` | `src/components/relacoes/CardRelacaoNaoAceita.tsx` | Solicitação de seguir com botões aceitar/recusar | `solicitacao` (`ItemRelacao`), `onAceitar`, `onRecusar` | `ListaRelacoesNaoAceitas` |
| `ListaRelacoesNaoAceitas` | `src/components/relacoes/ListaRelacoesNaoAceitas.tsx` | Lista de solicitações pendentes (ou mensagem de vazio), com "Carregar mais" | `solicitacoes`, `onAceitar`, `onRecusar`, `temMais?`, `onCarregarMais?` | `Notifications`, `SidebarRelacoes` |
| `RelacoesEmComum` | `src/components/relacoes/RelacoesEmComum.tsx` | "Seguido por X, Y e mais N" (N vem do `total` da API) com modal da lista (mostra até 3) | `user`, `perfil` | `InfoPerfil` |

## `usuarios/`

| Componente | Caminho | Para que serve | Props principais | Usado em |
| --- | --- | --- | --- | --- |
| `CardUsuarioSearch` | `src/components/usuarios/CardUsuarioSearch.tsx` | Item de resultado de busca: avatar, username, nome e nº de usuários em comum, com link para o perfil | `userSearched` | `ResultadosPesquisa` |
| `ResultadosPesquisa` | `src/components/usuarios/ResultadosPesquisa.tsx` | Lista de resultados da busca (ou "nenhum resultado"). Com resultados em cache para o termo, eles aparecem na hora e os esqueletos de carregamento (ou "Tentar novamente", se falhar ou passar de 10 s) ficam **embaixo** deles; sem cache, só os esqueletos | `busca`, `resultados`, `carregando?`, `falhou?`, `onRecarregar?` | `SearchUser`, `SearchUsuario` |
| `SkeletonUsuarios` | `src/components/usuarios/SkeletonUsuarios.tsx` | Esqueletos pulsantes de resultado de pesquisa (foto, username e nome); com `falhou`, para o pulse e mostra `FalhaCarregamento` | `quantidade?`, `falhou?`, `onRecarregar?` | `ResultadosPesquisa` |

## `notifications/`

| Componente | Caminho | Para que serve | Props principais | Usado em |
| --- | --- | --- | --- | --- |
| `Notification` | `src/components/notifications/Notification.tsx` | Uma notificação (grupo): ícone por tipo, até 2 avatares, frase agrupada, trecho da resposta, tempo relativo (no fim da legenda) e link para a postagem/perfil; em `FOLLOW_REQUEST`, botões de ícone (check/close) para aceitar/recusar | `notificacao`, `onAceitar?`, `onRecusar?` | `ListNotifications` |
| `ListNotifications` | `src/components/notifications/ListNotifications.tsx` | Lista de notificações (mensagem de vazio e "Carregar mais"; esqueleto enquanto a 1ª página carrega) | `notifications`, `onAceitar?`, `onRecusar?`, `temMais?`, `carregando?`, `onCarregarMais?`, `carregandoInicial?`, `falhou?`, `onRecarregar?` | `Notifications`, `NotificationsSidebar` |
| `SkeletonNotificacoes` | `src/components/notifications/SkeletonNotificacoes.tsx` | Esqueletos pulsantes de notificação (ícone, avatares e texto); `comAcoes` adiciona os botões das solicitações; com `falhou`, para o pulse e mostra `FalhaCarregamento` | `quantidade?`, `comAcoes?`, `falhou?`, `onRecarregar?` | `ListNotifications`, `Notifications` |
| `ToastNotificacao` | `src/components/notifications/ToastNotificacao.tsx` | Toast de notificação em tempo real: foto de quem agiu (até 2), selo com o ícone do tipo, frase agrupada, trecho da resposta, tempo e barra de progresso; clicar leva ao destino; sem botões de aceitar/recusar | `notificacao`, `duracaoMs`, `onFechar()` | `ToastProvider` |
