import { Link } from "react-router-dom"


export default function Welcome() {

    return (
        <div className="flex flex-col items-center justify-center  text-center px-6
       bg-[url('/src/assets/background-image.jpg')] bg-cover bg-center h-screen"> 

            <div className="max-w-2xl">
         <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold  backdrop-blur text-white mb-4">
            Welcome to <span className="text-amber-500">WeatherWise</span>
            </h1>


         <p className="text-2xl sm:text-lg mb-8 md:text-2xl text-white leading-8">
            Get the most accurate weather forecasts and personalized updates. Explore the weather in your area and around the world.
         </p>

         <Link to="/dashboard"
         className="bg-sky-600 text-white px-6 py-3 text-2xl mt-15 md:text-3xl rounded-full font-medium hover:bg-sky-700 transition duration-300"
         >
            Explore Now
            </Link>
            </div>
        </div>
    );
}