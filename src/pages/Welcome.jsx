import { Link } from "react-router-dom"


export default function Welcome() {

    return (
        <div>

         <h1>Welcome to <span>WeatherWise</span></h1>
         <p>
            Get the most accurate weather forecasts and personalized updates. Explore the weather in your area and around the world.
         </p>

         <button><Link to="/Dashboard">Explore Now</Link></button>


        </div>
    )
}