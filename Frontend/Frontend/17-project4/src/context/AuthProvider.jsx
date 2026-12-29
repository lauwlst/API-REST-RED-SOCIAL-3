import React from 'react';
import { useState, useEffect, createContext } from 'react';
import { Global } from '../helpers/Global';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {

    const [auth, setAuth] = useState({});
    const [counters, setCounters] = useState({});
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        authUser();
    }, []);

    // Cerrar la sesión guardada en el navegador
    const closeSession = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        setAuth({});
        setCounters({});
    }

    const authUser = async () => {
        // Sacar datos del usuario identificado del localStorage
        const token = localStorage.getItem("token");
        const user = localStorage.getItem("user");

        // Sin token o sin usuario: no hay sesión
        if (!token || !user) {
            setLoading(false);
            return false;
        }

        try {
            // Transformar los datos a un objeto de javascript
            const userObj = JSON.parse(user);
            const userId = userObj._id;

            // Petición al backend que compruebe el token y devuelva los datos del usuario
            const request = await fetch(Global.url + "user/profile/" + userId, {
                method: "GET",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                }
            });
            const data = await request.json();

            // Token vencido o inválido, o sesión antigua: se cierra y se vuelve al login
            if (!request.ok || !data.user) {
                closeSession();
                return false;
            }

            // Petición para los contadores
            const requestCounters = await fetch(Global.url + "user/counters/" + userId, {
                method: "GET",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                }
            });
            const dataCounters = await requestCounters.json();

            // Setear el estado de auth
            setAuth(data.user);
            setCounters(dataCounters);

        } catch (error) {
            // Sin conexión con el servidor: sin sesión cargada, y va al login
            setAuth({});
            setCounters({});
        } finally {
            // Pase lo que pase, la app deja de estar "Cargando..."
            setLoading(false);
        }
    }

    return (
        <AuthContext.Provider
            value={{
                auth,
                setAuth,
                counters,
                setCounters,
                loading
            }}
        >
            {children}
        </AuthContext.Provider>
    )
}

export default AuthContext;
