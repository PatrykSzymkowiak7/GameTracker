import { useAuth } from "../context/AuthContext";
import { Navigate, Outlet } from "react-router-dom";

function PublicRoute(){
    const { token } = useAuth();

    if(token){
        return <Navigate to="/library" replace/>
    }

    return <Outlet />
}

export default PublicRoute;