import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X, Calculator, Phone, CalendarDays } from "lucide-react";
import { Button } from "@/components/ui/button";
import Logo from "@/components/Logo";
import { waLink } from "@/lib/contacto";

const Navbar = () => {
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);

  const navLinks = [
    { name: "Inicio", href: "/" },
    { name: "Nosotros", href: "/quienes-somos" },
    { name: "Guías legales", href: "/guias" },
    { name: "Servicios", href: "/#servicios" },
    { name: "Precios", href: "/#precios" },
    { name: "Agenda", href: "/agenda", icon: CalendarDays },
    { name: "Calculadora", href: "/calculadora-pension", icon: Calculator },
    { name: "FAQ", href: "/#faq" },
    { name: "Contacto", href: "/#contacto" },
  ];

  const scrollToSection = (href: string) => {
    if (!href.startsWith("/#")) return;

    const id = href.replace("/#", "");
    const element = document.getElementById(id);
    if (location.pathname === "/" && element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
    setIsOpen(false);
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center" aria-label="Acuérdalo, inicio">
            <Logo />
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center gap-4 xl:gap-6">
            {navLinks.map((link) => (
              link.href.startsWith("/#") ? (
                <Link
                  key={link.name}
                  to={link.href}
                  onClick={() => scrollToSection(link.href)}
                  className="text-muted-foreground hover:text-primary transition-colors text-sm font-medium flex items-center gap-1"
                >
                  {link.icon && <link.icon className="h-4 w-4" />}
                  {link.name}
                </Link>
              ) : (
                <Link
                  key={link.name}
                  to={link.href}
                  className="text-muted-foreground hover:text-primary transition-colors text-sm font-medium flex items-center gap-1"
                >
                  {link.icon && <link.icon className="h-4 w-4" />}
                  {link.name}
                </Link>
              )
            ))}
            <Button asChild size="sm" className="ml-2">
              <a
                href={waLink()}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2"
              >
                <Phone className="h-4 w-4" />
                WhatsApp
              </a>
            </Button>
          </div>

          {/* Mobile Menu Button */}
          <button
            className="lg:hidden p-2 text-foreground"
            onClick={() => setIsOpen(!isOpen)}
            aria-label="Toggle menu"
          >
            {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {/* Mobile Navigation */}
        {isOpen && (
          <div className="lg:hidden py-4 border-t border-border">
            <div className="flex flex-col gap-3">
              {navLinks.map((link) => (
                link.href.startsWith("/#") ? (
                  <Link
                    key={link.name}
                    to={link.href}
                    onClick={() => scrollToSection(link.href)}
                    className="text-muted-foreground hover:text-primary transition-colors text-sm font-medium py-2 text-left flex items-center gap-2"
                  >
                    {link.icon && <link.icon className="h-4 w-4" />}
                    {link.name}
                  </Link>
                ) : (
                  <Link
                    key={link.name}
                    to={link.href}
                    onClick={() => setIsOpen(false)}
                    className="text-muted-foreground hover:text-primary transition-colors text-sm font-medium py-2 flex items-center gap-2"
                  >
                    {link.icon && <link.icon className="h-4 w-4" />}
                    {link.name}
                  </Link>
                )
              ))}
              <Button asChild size="sm" className="mt-2 w-full">
                <a
                  href={waLink()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2"
                >
                  <Phone className="h-4 w-4" />
                  WhatsApp
                </a>
              </Button>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
