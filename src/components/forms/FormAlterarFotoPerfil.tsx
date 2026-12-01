import { useEffect, useState, type ChangeEvent, type DragEvent } from 'react'

interface FormAlterarFotoPerfilProps {
    onSubmit: (foto: File) => Promise<void>
}

/**
 * Troca da foto de perfil em dois passos: (1) área quadrada de borda pontilhada para arrastar uma imagem ou clicar e
 * escolher; (2) prévia circular de como a foto ficará depois do recorte central (o mesmo que o servidor faz) e o botão
 * "Salvar", que mostra um loading enquanto a foto é processada.
 */
function FormAlterarFotoPerfil({ onSubmit }: FormAlterarFotoPerfilProps) {
    const [arrastando, setArrastando] = useState(false)
    const [enviando, setEnviando] = useState(false)
    const [arquivo, setArquivo] = useState<File | null>(null)
    const [preview, setPreview] = useState<string | null>(null)
    const [erro, setErro] = useState<string | null>(null)

    useEffect(
        () => () => {
            if (preview) URL.revokeObjectURL(preview)
        },
        [preview],
    )

    const escolher = (escolhido: File | undefined) => {
        if (!escolhido) return
        if (!escolhido.type.startsWith('image/')) {
            setErro('Selecione um arquivo de imagem.')
            return
        }
        setErro(null)
        setArquivo(escolhido)
        setPreview(URL.createObjectURL(escolhido))
    }

    const limpar = () => {
        setArquivo(null)
        setPreview(null)
        setErro(null)
    }

    const salvar = async () => {
        if (!arquivo || enviando) return
        setEnviando(true)
        try {
            await onSubmit(arquivo)
        } finally {
            setEnviando(false)
        }
    }

    const aoEscolher = (event: ChangeEvent<HTMLInputElement>) => {
        const escolhido = event.currentTarget.files?.[0]
        event.currentTarget.value = ''
        escolher(escolhido)
    }

    const aoArrastar = (event: DragEvent<HTMLLabelElement>) => {
        event.preventDefault()
        setArrastando(true)
    }

    const aoSoltar = (event: DragEvent<HTMLLabelElement>) => {
        event.preventDefault()
        setArrastando(false)
        escolher(event.dataTransfer.files[0])
    }

    if (arquivo && preview) {
        return (
            <div className="d-flex flex-column align-items-center gap-3">
                <div className="foto-previa">
                    <img src={preview} alt="Prévia da foto de perfil" className="foto-previa__img" />
                    {enviando && (
                        <span className="foto-previa__carregando" role="status">
                            <span className="spinner-border text-light" aria-hidden="true"></span>
                            <span className="visually-hidden">Processando a foto</span>
                        </span>
                    )}
                </div>
                <div className="d-flex gap-2">
                    <button type="button" className="btn btn-outline-secondary" onClick={limpar} disabled={enviando}>
                        Escolher outra
                    </button>
                    <button type="button" className="btn btn-primary d-flex align-items-center" onClick={() => void salvar()} disabled={enviando}>
                        {enviando ? (
                            <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                        ) : (
                            <ion-icon name="checkmark-outline"></ion-icon>
                        )}
                        Salvar
                    </button>
                </div>
            </div>
        )
    }

    return (
        <div>
            <label
                className={`dropzone-foto ${arrastando ? 'arrastando' : ''}`}
                onDragOver={aoArrastar}
                onDragEnter={aoArrastar}
                onDragLeave={() => setArrastando(false)}
                onDrop={aoSoltar}
            >
                <input type="file" accept="image/*" aria-label="Escolher nova foto de perfil" onChange={aoEscolher} />
                <ion-icon name="image-outline"></ion-icon>
                <span className="dropzone-foto__texto">Arraste uma imagem aqui ou clique para escolher</span>
            </label>
            {erro && <div className="text-danger form-error text-center mt-2">{erro}</div>}
        </div>
    )
}

export default FormAlterarFotoPerfil
