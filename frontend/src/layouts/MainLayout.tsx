import { Outlet } from "react-router-dom"
import SideBar from "../components/SideBar"
import { useState, useEffect } from "react";
import { Menu, X } from "lucide-react";

function MainLayout() {
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    useEffect(() => {
        function handleKeyDown(event: KeyboardEvent){
            if(event.key === "Escape"){
                setIsMenuOpen(false);
            }
        }

        window.addEventListener("keydown", handleKeyDown)

        return () => {
            window.removeEventListener("keydown", handleKeyDown);
        };
    }, [])

    useEffect(() => {
        function handleResize(){
            if(window.innerWidth >= 768){
                setIsMenuOpen(false);
            }
        }

        window.addEventListener("resize", handleResize);

        return () => {
            window.removeEventListener("resize", handleResize);
        }
    },[])

    useEffect(() => {
        document.body.style.overflow = isMenuOpen ? "hidden" : "";

        return () => {
            document.body.style.overflow = "";
        }
    },[isMenuOpen])

    return (
        <div className="min-h-screen bg-slate-950 text-white">
            <div className="flex min-h-screen flex-col md:flex-row">
                {isMenuOpen && (
                    <div
                        onClick={() => setIsMenuOpen(false)}
                        className="fixed inset-0 z-40 bg-black/50 md:hidden"
                    />
                )}
                <SideBar 
                    isMenuOpen={isMenuOpen}
                    onClose={() => setIsMenuOpen(false)}
                />
                <main className="flex-1 p-8">
                    <button
                        onClick={() => setIsMenuOpen(!isMenuOpen)}
                        className="mb-6 rounded-lg p-2 text-white hover:bg-slate-800 md:hidden"
                        aria-label={isMenuOpen ? "Close menu" : "Open menu"}
                        aria-expanded={isMenuOpen}
                    >
                        {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
                    </button>
                    <Outlet />
                </main>
            </div>
        </div>
    )
}

export default MainLayout;