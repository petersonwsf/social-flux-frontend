import { useEffect } from 'react'
import { removerConteudoDoAutor } from './cacheConteudo'

/**
 * Aviso entre telas de que um usuário foi bloqueado (ex.: pelo menu "⋯" de uma postagem), para que as listas de postagens
 * abertas deixem de mostrar o conteúdo dele sem recarregar a página.
 */
const EVENTO = 'socialflux:usuario-bloqueado'
const alvo = new EventTarget()

/** `idUsuario` é o UUID da conta de quem foi bloqueado. */
export function emitirUsuarioBloqueado(idUsuario: string): void {
    // Também some do cache (inclusive do que não está aberto agora e do que foi salvo no storage).
    removerConteudoDoAutor(idUsuario)
    alvo.dispatchEvent(new CustomEvent<string>(EVENTO, { detail: idUsuario }))
}

/** Chama `aoBloquear` com o UUID de cada usuário bloqueado enquanto o componente estiver montado. */
export function useAoBloquearUsuario(aoBloquear: (idUsuario: string) => void): void {
    useEffect(() => {
        const ouvinte = (evento: Event) => aoBloquear((evento as CustomEvent<string>).detail)
        alvo.addEventListener(EVENTO, ouvinte)
        return () => alvo.removeEventListener(EVENTO, ouvinte)
    }, [aoBloquear])
}
