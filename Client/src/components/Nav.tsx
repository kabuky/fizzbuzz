import { Link } from 'react-router-dom'
const Nav = () => (
    <nav>
        <Link to="/">Home</Link> |{" "}
        <Link to="/create">Create Game</Link> |{" "}
        <Link to="/games">Games</Link>
    </nav>
)

export default Nav
