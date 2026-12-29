import React, { useEffect, useState, useCallback } from 'react';
import { Global } from '../../helpers/Global';
import { PublicationList } from '../publication/PublicationList';

export const Feed = () => {

    const [publications, setPublications] = useState([]);
    const [page, setPage] = useState(1);
    const [more, setMore] = useState(true);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const getPublications = useCallback(async (nextPage = 1, showNews = false) => {

        if (loading) return;

        setLoading(true);
        setError('');

        try {

            const request = await fetch(
                Global.url + "publication/feed/" + nextPage,
                {
                    method: "GET",
                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": `Bearer ${localStorage.getItem("token")}`
                    }
                }
            );

            const data = await request.json();

            if (!request.ok || data.status !== "success") {
                throw new Error(data.message || "Error al cargar publicaciones");
            }

            const newPublications = data.publications || [];

            setPublications(previous => {

                if (showNews || nextPage === 1) {
                    return newPublications;
                }

                const existingIds = new Set(previous.map(pub => pub._id));

                return [
                    ...previous,
                    ...newPublications.filter(pub => !existingIds.has(pub._id))
                ];
            });

            setPage(nextPage);

            setMore(nextPage < data.pages);

        } catch (error) {

            console.error("Error cargando publicaciones:", error);
            setError(error.message || "No se han podido cargar las publicaciones");

        } finally {

            setLoading(false);

        }

    }, [loading]);

    useEffect(() => {
        getPublications(1, true);
    }, []);

    const nextPage = () => {
        if (!loading && more) {
            getPublications(page + 1);
        }
    };

    return (
        <div className="feed-page">

            <header className="content__header">
                <h1 className="content__title">
                    Timeline
                </h1>

                <button
                    className="content__button"
                    onClick={() => getPublications(1, true)}
                    disabled={loading}
                >
                    Mostrar nuevas
                </button>
            </header>

            {error && (
                <div className="alert alert-danger">
                    {error}
                </div>
            )}

            <PublicationList
                publications={publications}
                getPublications={getPublications}
                page={page}
                setPage={setPage}
                more={more}
                setMore={setMore}
                loading={loading}
                nextPage={nextPage}
            />

            {loading && (
                <p className="feed-loading">
                    Cargando publicaciones...
                </p>
            )}

        </div>
    );
};
           