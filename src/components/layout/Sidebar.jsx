import { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { auth } from '../../dbconfig/firebase';
import { onAuthStateChanged, signInWithPopup, signOut, GoogleAuthProvider } from 'firebase/auth';
import Swal from 'sweetalert2';
import { Boton } from '../ui/ButtonsBadge'
import { 
  PanelLeftClose, 
  PanelLeftOpen, 
  LogOut, 
  LogIn, 
  Globe, 
  Camera, 
  Mail, 
  Menu, 
  X,
  Home,
  Heart,
  CalendarDays,
  FolderKanban,
  Lightbulb,
  HelpCircle
} from 'lucide-react';

const Sidebar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setIsLoggedIn(!!user);
    });
    return () => unsubscribe();
  }, []);

  const handleAuthClick = async (e) => {
    e.preventDefault();
    if (isLoggedIn) {
      try {
        await signOut(auth);
        Swal.fire({ icon: 'success', title: '¡Sesión cerrada!', text: 'Nos vemos la próxima.', confirmButtonColor: '#4ABDAC' });
        localStorage.removeItem('ancla_foco_activo')
      } catch (error) { console.error("Error al cerrar sesión:", error); }
    } else {
      const provider = new GoogleAuthProvider();
      try {
        await signInWithPopup(auth, provider);
        Swal.fire({ icon: 'success', title: '¡Bienvenida!', text: 'Qué bueno verte por Ancla.', confirmButtonColor: '#A5F861' });
      } catch (error) { console.error("Error al iniciar sesión:", error); }
    }
  };

  const menuItems = [
    { id: 'inicio', label: 'Inicio', path: '/', icon: Home },
    { id: 'calendar', label: 'Agenda', path: '/calendar', icon: CalendarDays },
    { id: 'proyectos', label: 'Proyectos', path: '/projects', icon: FolderKanban },
    { id: 'habitos', label: 'Personal/Hábitos', path: '/habits', icon: Heart },
    { id: 'ideas', label: 'Ideas & Backlog', path: '/ideas-backlog', icon: Lightbulb },
    { id: 'faq', label: '¿Cómo funciona?', path: '/faq', icon: HelpCircle },
  ]; 

  const socialItems = [
    { id: 'web', label: 'trankiflow.com.ar', title: 'Sitio Oficial', href: 'https://trankiflow.com.ar', icon: Globe },
    { id: 'ig', label: '@trankiflow.app', title: 'Nuestro Instagram', href: 'https://instagram.com/trankiflow.app', icon: Camera },
    { id: 'email', label: 'trankiflow.app@gmail.com', title: 'Nuestro Email', href: 'mailto:trankiflow.app@gmail.com', icon: Mail },
  ];

  // =======================================================================
  // DICCIONARIO DE CLASES 
  // =======================================================================
  
  // 1. Contenedor principal del Sidebar
  const sidebarLayout = `fixed top-0 h-full bg-card text-body-text border-r border-border-base transition-all duration-300 ease-in-out flex flex-col pt-12 z-[1045] overflow-y-auto overflow-x-hidden shrink-0 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] scrollbar-none ${isOpen ? 'left-0 w-75' : '-left-17 md:left-0 w-17'}`;
  
  // 3. Links de navegación principales
  const getNavLinkClasses = ({ isActive }) => 
    `flex items-center w-full h-12 rounded-full no-underline overflow-hidden transition-all duration-200 cursor-pointer ${
      isActive ? "bg-success shadow-lg border border-gray-200/20 -ml-[1px]" : "hover:bg-info hover:text-(--tf-on-primary) hover:shadow-lg hover:border hover:border-gray-200/20"
    }`;

  // 4. Links de redes sociales (chiquitos)
  const socialLinkClass = "flex items-center justify-center gap-3 px-3 h-8 no-underline cursor-pointer hover:bg-info hover:text-(--tf-on-primary) transition-colors rounded";

  // 5. Botones de acción del footer (Login/Perfil)
  const actionBtnClass = "flex items-center w-full h-10 rounded-[22px] no-underline overflow-hidden transition-all duration-200 cursor-pointer hover:bg-info hover:text-(--tf-on-primary) ";


  // =======================================================================
  // RENDER DEL COMPONENTE
  // =======================================================================
  return (
    <>
      <Boton
        type="button"
        variant="icono"
        onClick={() => setIsOpen(!isOpen)} 
        title={isOpen ? "Contraer menú" : "Expandir menú"}
        className="text-body-text fixed top-3.5 md:top-0 right-3 md:right-auto md:left-2.5 w-12 h-12 md:w-13 md:h-13 z-1050 shadow-md md:shadow-none hover:bg-info hover:text-(--tf-on-primary) transition-colors"
      >
        {/* En móvil usamos Menu/X, en desktop los paneles */}
        <span className="block md:hidden">
          {isOpen ? <X size={26} strokeWidth={3} color='currentColor' className='hover:text-(--tf-on-primary)' /> : <Menu size={26} strokeWidth={3} color='currentColor' className='hover:text-(--tf-on-primary)'/>}
        </span>
        <span className="hidden md:block">
          {isOpen ? <PanelLeftClose size={24} strokeWidth={1} color='currentColor' className='hover:text-(--tf-on-primary)' /> : <PanelLeftOpen size={24} strokeWidth={1} color='currentColor' className='hover:text-(--tf-on-primary)' />}
        </span>
      </Boton>

      <div className={sidebarLayout}>
        {/* MENÚ PRINCIPAL */}
        <div className="grow overflow-y-auto overflow-x-hidden p-2.5 shrink-0 w-full">
          <ul className="list-none m-0 w-full space-y-1">
            {menuItems.map(item => {
              const IconComponent = item.icon;
              return (
                <li key={item.id} className="w-full pb-2">
                  <NavLink to={item.path} onClick={() => window.innerWidth < 768 && setIsOpen(false)} className={getNavLinkClasses} title={item.label}>
                    <span className="min-w-10 h-10 flex items-center justify-center">
                      <IconComponent size={25} strokeWidth={1}color='currentColor'/></span>
                    <span className="px-2.5 whitespace-nowrap text-[0.85rem] font-medium">{item.label}</span>
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </div>

                {/* HEADER */}
        <div className="border-t border-border-base flex items-center justify-center min-h-18.75 overflow-visible shrink-0 w-full">
          {!isOpen ? (
            <div className="flex flex-col items-center w-15">
              <div className="w-full mt-2">
                <ul className="list-none p-0 m-0 w-full flex flex-col items-center gap-2 pb-2">
                  {socialItems.map(social => {
                    const IconComponent = social.icon;
                    return (
                      <li key={social.id} className="w-full flex justify-center">
                        <a href={social.href} target="_blank" rel="noopener noreferrer" title={social.label} className="hover:bg-info transition-colors rounded-full">
                          <span className="flex items-center justify-center w-8 h-8 rounded-full">
                            <IconComponent size={22} strokeWidth={1} color='currentColor' className='hover:text-(--tf-on-primary)'/>
                          </span>
                        </a>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>
          ) : (
            <div className="w-full p-3 rounded shadow-sm">
              <h3>Nuestras Redes:</h3>

              <div className="mt-2 pb-1">
                <ul className="list-none p-0 m-0 mt-2 pb-1">
                {socialItems.map(social => {
                  const IconComponent = social.icon;
                  return (
                    <li  key={social.id} >                    
                      <a href={social.href} target="_blank" rel="noopener noreferrer" className={socialLinkClass} style={{ fontSize: '0.68rem', opacity: 0.9, letterSpacing: '1px', fontWeight: '200'}} title={social.title}>
                      <span className='flex items-center justify-center'><IconComponent size={20} strokeWidth={1} color='currentColor' className='hover:text-(--tf-on-primary)'/></span>
                      <span className="whitespace-nowrap">{social.label}</span>
                    </a>
                    </li>
                  );
                })}
                </ul>
              </div>
            </div>
          )}
        </div>

        {/* FOOTER */}
        <div className="border-t border-border-base shrink-0 w-full pt-2 pb-4">
          <div className="p-2.5 w-full">
            <ul className="list-none p-0 m-0 w-full space-y-1 pb-4">
              <li className="w-full">
                <a onClick={handleAuthClick} className={actionBtnClass} title={isLoggedIn ? "Cerrar Sesión" : "Acceder"}>
                  <span className="min-w-10 h-10 flex items-center justify-center">
                    {isLoggedIn ? <LogOut size={20} strokeWidth={1} color='currentColor' className='hover:text-(--tf-on-primary)' /> : <LogIn size={20} strokeWidth={1} color='currentColor' className='hover:text-(--tf-on-primary)' />}
                  </span>
                  <span className="px-2.5 whitespace-nowrap font-bold text-[0.82rem]">{isLoggedIn ? "Cerrar Sesión" : "Acceder"}</span>
                </a>
              </li>
              
              {isLoggedIn && (
                <li className="w-full mt-1">
                  <a className="flex items-center w-full h-10 rounded-[22px] no-underline overflow-hidden cursor-default text-body-text" title="Mi Perfil">
                    <span className="min-w-10 h-10 flex items-center justify-center">
                      <img src={auth.currentUser?.photoURL || "https://i.pravatar.cc/100?img=32"} width={30} height={30} className="rounded-full shadow-sm border-2 border-[#B8E635]" alt="user" />
                    </span>
                    <span className="px-2.5 whitespace-nowrap font-bold text-[0.8rem]">{auth.currentUser?.displayName || "Mirta"}</span>
                  </a>
                </li>
              )}
            </ul>
          </div>
        </div>

      </div>
    </>
  );
};

export default Sidebar;