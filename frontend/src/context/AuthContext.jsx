import { createContext,useState } from "react";

export const AuthContext = createContext(null);

export function AuthProvider({ children }){

    const [isLoggedIn,setLoggedIn] = useState(
        ()=> Boolean(localStorage.getItem("access"))
    );

    const[isAdmin,setIsAdmin] = useState(
       ()=> localStorage.getItem("is_staff") == "true"
    );

    function login(access,refresh,isStaff = false) {
        localStorage.setItem("access",access);
        localStorage.setItem("refresh",refresh);
        localStorage.setItem("is_staff",isStaff);

        setLoggedIn(true);
        setIsAdmin(isStaff === true);

    }

    function logout(){

        localStorage.removeItem("access");

        localStorage.removeItem("refresh");

        localStorage.removeItem("is_staff");

        setLoggedIn(false);

        setIsAdmin(false);
    }

    return (

        <AuthContext.Provider value = {{ isLoggedIn,isAdmin,login,logout }}>
            {children}
        </AuthContext.Provider>
    );


}