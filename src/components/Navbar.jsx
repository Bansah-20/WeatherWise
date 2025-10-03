import { Link } from "react-router-dom";

export default function Navbar() {

     return (
        <header>
            <div>
                <h1>WeatherWise</h1>
            </div>
            <nav>
                <ul>
                    <li><Link to="/">Dashboard</Link></li>
                    <li><Link to="/WeatherDetails">Weather Details</Link></li>
                    <li><Link to="About">About</Link></li>
                </ul>
            </nav>
        </header>
     )


}