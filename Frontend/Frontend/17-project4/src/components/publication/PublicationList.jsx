import React, { useState } from 'react';
import { Global } from '../../helpers/Global';
import { Link } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import avatar from '../../assets/img/user.png';

export const PublicationList = ({
    publications,
    getPublications,
    page,
    setPage,
    more,
    setMore
}) => {
    const { auth } = useAuth();
    const [deletingId, setDeletingId] = useState(null);

    const nextPage = () => {
        const next = page + 1;
        setPage(next);
        getPublications(next);
    };

    const deletePublication = async (publicationId) => {

        if (deletingId) return;

        const confirmDelete = window.confirm(
            '¿Estás seguro de que quieres eliminar esta publicación?'
        );

        if (!confirmDelete) return;

        setDeletingId(publicationId);

        try {
            const request = await fetch(
                Global.url + 'publication/remove/' + publicationId,
                {
                    method: 'DELETE',
                    headers: {
                        'Authorization': `Bearer ${localStorage.getItem('token')}`
                    }
                }
            );

            const responseText = await request.text();

            let data = {};

            try {
                data = responseText ? JSON.parse(responseText) : {};
            } catch {
                data = {};
            }

            if (!request.ok || (data.status && data.status !== 'success')) {
                console.error('Error al eliminar:', data);

                alert(
                    'Error ' + request.status + ': ' +
                    (data.message || 'No se ha podido eliminar la publicación')
                );

                return;
            }

            alert('¡Publicación eliminada correctamente!');

            setPage(1);
            setMore(true);

            await getPublications(1, true);

        } catch (error) {
            console.error('Error de conexión:', error);
            alert('No se ha podido conectar con el servidor');

        } finally {
            setDeletingId(null);
        }
    };

    return (
        <>
            <div className="content__posts">

                {publications
                    .filter(publication => publication.user)
                    .map(publication => (

                        <article
                            className="posts__post"
                            key={publication._id}
                        >

                            <div className="post__container">

                                <div className="post__image-user">
                                    <Link
                                        to={'/social/perfil/' + publication.user._id}
                                        className="post__image-link"
                                    >
                                        {publication.user.image !== 'default.png' ? (
                                            <img
                                                src={Global.url + 'user/avatar/' + publication.user.image}
                                                className="post__user-image"
                                                alt="Foto de perfil"
                                            />
                                        ) : (
                                            <img
                                                src={avatar}
                                                className="post__user-image"
                                                alt="Foto de perfil"
                                            />
                                        )}
                                    </Link>
                                </div>

                                <div className="post__body">

                                    <div className="post__user-info">
                                        <Link
                                            to={'/social/perfil/' + publication.user._id}
                                            className="user-info__name"
                                        >
                                            {publication.user.name} {publication.user.surname}
                                        </Link>

                                        <span className="user-info__divider"> | </span>

                                        <span className="user-info__create-date">
                                            {new Date(publication.created_at).toLocaleString('es-ES')}
                                        </span>
                                    </div>

                                    <h4 className="post__content">
                                        {publication.text}
                                    </h4>

                                    {publication.file && (
                                        <img
                                            src={Global.url + 'publication/media/' + publication.file}
                                            alt="Imagen de publicación"
                                        />
                                    )}

                                </div>
                            </div>

                            {auth?._id?.toString() === publication.user._id?.toString() && (

                                <div className="post__buttons">

                                    <button
                                        type="button"
                                        onClick={() => deletePublication(publication._id)}
                                        className="post__button"
                                        disabled={deletingId === publication._id}
                                        title="Eliminar publicación"
                                        aria-label="Eliminar publicación"
                                    >
                                        {deletingId === publication._id ? (
                                            '...'
                                        ) : (
                                            <i className="fa-solid fa-trash-can"></i>
                                        )}
                                    </button>

                                </div>
                            )}

                        </article>
                    ))}
            </div>

            {more && (
                <div className="content__container-btn">
                    <button
                        type="button"
                        className="content__btn-more-post"
                        onClick={nextPage}
                    >
                        Ver más publicaciones
                    </button>
                </div>
            )}
        </>
    );
};