import { Link } from 'react-router-dom'
import LogoMarca from '../common/LogoMarca'

function Brand({ className = '' }: { className?: string }) {
    return (
        <Link to="/" className={`brand d-flex align-items-center text-decoration-none ${className}`.trim()}>
            <LogoMarca />
        </Link>
    )
}

export default Brand
