import '../App.css'
import Navbar from '../components/Navbar'

function Home() {

  return (
    <div>
      <Navbar />
      <div className="min-h-screen justify-center 
    bg-gray-100 dark:bg-gray-950 transition-colors duration-300 dark:text-white">
        <main className="p-8">
          <h1 className="text-3xl font-bold">
            Üdv az XYZ Könyvtár oldalán!
          </h1>
          <p className="mt-4 text-gray-500">
            asd
          </p>
        </main>
      </div>
    </div>
  );
}

export default Home;
