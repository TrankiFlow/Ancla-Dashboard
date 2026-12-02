// ==========================================================
// SECCIÓN: FOOTER (src/components/Footer.jsx)
// ==========================================================

const Footer = () => {
  return (
    <footer className="fixed bottom-0 left-0 md:left-15 right-0 py-2.5 px-6 bg-card border-t-2 border-(--bs-border-color)/40 shadow-[0_-4px_15px_rgba(0,0,0,0.5)] text-xs font-medium z-30">
      <div className="flex justify-between items-center w-full max-w-[1600px] mx-auto text-body-text/80">
        <span className="font-semibold text-primary">Mirty & Lugia</span>
        <span>TrankiFlow Co. • Todos los derechos reservados</span>
      </div>
    </footer>
  );
};

export default Footer;