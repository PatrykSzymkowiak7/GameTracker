import { useAuth } from "../context/AuthContext";
import { LogOut } from "lucide-react";
import { NavLink } from "react-router-dom";

interface SideBarProps{
    isMenuOpen: boolean;
    onClose: () => void;
}

function SideBar(props: SideBarProps) {
    const { logout } = useAuth();

    return (
        <aside
            className={`fixed inset-y-0 left-0 z-50 flex min-h-screen w-64 flex-col bg-slate-900 p-6 text-white transition-transform duration-300 ease-in-out ${
                props.isMenuOpen ? "translate-x-0" : "-translate-x-full"
            } md:static md:translate-x-0`}
        >
            <h1 className="mb-10 text-2xl font-bold">
                GameTracker
            </h1>

            <nav className="flex flex-1 flex-col gap-3">
                <NavLink
                    to="/library"
                    className={({ isActive}) =>
                        `rounded-lg p-3 transition-colors ${
                            isActive
                                ? "bg-blue-600 text-white"
                                : "text-gray-400 hover:bg-slate-800 hover:text-white"
                        }`
                    }
                    onClick={props.onClose}
                >
                    Library
                </NavLink>
                <NavLink 
                    to="/statistics"
                    className={({isActive}) => 
                        `rounded-lg p-3 transition-colors ${
                            isActive
                                ? "bg-blue-600 text-white"
                                : "text-gray-400 hover:bg-slate-800 hover:text-white"
                        }`
                    }
                    onClick={props.onClose}
                >
                    Statistics
                </NavLink>
                <NavLink 
                    to="/settings"
                    className={({isActive}) =>
                        `rounded-lg p-3 transition-colors ${
                            isActive
                                ? "bg-blue-600 text-white"
                                : "text-gray-400 hover:bg-slate-800 hover:text-white" 
                        }`
                    }
                    onClick={props.onClose}
                >
                    Settings
                </NavLink>
                <button
                    onClick={logout}
                    className="mt-auto flex w-full items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium text-red-400 transition-colors hover:bg-red-500/10 hover:text-red-300"
                >
                    <LogOut size={18} />
                    Logout
                </button>
            </nav>
        </aside>
    );
}

export default SideBar;