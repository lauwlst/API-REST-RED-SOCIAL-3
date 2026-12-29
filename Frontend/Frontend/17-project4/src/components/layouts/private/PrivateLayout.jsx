import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import useAuth from '../../../hooks/useAuth';
import { Header } from './Header';
import { Sidebar } from './Sidebar';

export const PrivateLayout = () => {

    const { auth, loading } = useAuth();

    if (loading) {
        return <h1>Cargando...</h1>;
    }

    if (!auth._id) {
        return <Navigate to="/login" />;
    }

    return (
        <div className="layout">

            <Header />

            <main className="layout__main">

                <section className="layout__content">
                    <Outlet />
                </section>

                <aside className="layout__aside">
                    <Sidebar />
                </aside>

            </main>

        </div>
    );
};
