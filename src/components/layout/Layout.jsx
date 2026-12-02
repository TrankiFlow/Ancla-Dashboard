import Headers from './Headers'; // Tu header especial de la home
import Footer from './Footer';
import Sidebar from './Sidebar';

export const Layout = ({ children }) => {

  return (
    <div className="flex min-h-screen bg-body text-body-text">
      
      {/* El Sidebar queda fijo a la izquierda flotando */}
      <Sidebar />     
      
      {/* Contenedor principal */}
      <div className="flex-1 flex flex-col ml-0 md:ml-15 transition-all duration-300 ease-in-out w-full relative">        
       {/* Acá va el header UNA sola vez para todas las páginas */}
        <header className="w-full max-w-[1600px] mx-auto px-3 pt-3">
          <Headers />
        </header>

        {/* Contenedor principal del contenido */}
        <main className="flex-1 p-1.25 md:py-0 md:px-3.75 mb-20">          
          <div className="w-full max-w-[1600px] mx-auto">
            {children}
          </div>
        </main>
        
        <Footer />
      </div>
    </div>
  );
};

export default Layout;