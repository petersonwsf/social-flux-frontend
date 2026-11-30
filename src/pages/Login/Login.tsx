import { useState } from 'react'
import { Navigate } from 'react-router-dom'
import FormSignin from '../../components/forms/FormSignin'
import FormSignup from '../../components/forms/FormSignup'
import { useAuth } from '../../hooks/useAuth'
import LogoMarca from '../../components/common/LogoMarca'
import logoBranca from '../../assets/img/logo_social_flux_dark.png'

function Login() {
    const { user, carregando, login, register } = useAuth()
    const [showLogin, setShowLogin] = useState(true)

    if (carregando) return null
    if (user) return <Navigate to="/" replace />

    const toggleForm = () => setShowLogin((atual) => !atual)

    return (
        <section className="login-page">
            <div className="row g-0">
                <div className="col-12 col-lg-6 login-panel p-4 p-lg-5 d-flex flex-column align-items-center justify-content-center">
                    <div className="d-flex d-lg-none align-items-center mb-4 brand">
                        <LogoMarca className="logo-marca-grande" />
                    </div>
                    {showLogin ? (
                        <FormSignin onSubmit={login} toggleForm={toggleForm} />
                    ) : (
                        <FormSignup onSubmit={register} toggleForm={toggleForm} />
                    )}
                </div>
                <div className="col-lg-6 login-hero d-none d-lg-flex align-items-center justify-content-center flex-column">
                    <img src={logoBranca} alt="Social Flux" className="logo-marca-hero" />
                </div>
            </div>
        </section>
    )
}

export default Login
