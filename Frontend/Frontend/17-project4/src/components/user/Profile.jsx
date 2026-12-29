
import React, { useEffect, useState } from 'react';
import avatar from '../../assets/img/user.png';
import { GetProfile } from '../../helpers/GetProfile';
import { useParams, Link } from 'react-router-dom';
import { Global } from '../../helpers/Global';
import useAuth from '../../hooks/useAuth';
import { PublicationList } from '../publication/PublicationList';

export const Profile = () => {

    const { auth } = useAuth();

    const [user, setUser] = useState({});
    const [counters, setCounters] = useState({});
    const [iFollow, setIFollow] = useState(false);
    const [publications, setPublications] = useState([]);
    const [page, setPage] = useState(1);
    const [more, setMore] = useState(true);

    const params = useParams();

    // Cargar datos al entrar en el perfil
    useEffect(() => {
        setUser({});
        setCounters({});
        setPublications([]);
        setIFollow(false);

        getDataUser();
        getCounters();
        getPublications(1, true);

    }, [params.userId]);

    // OBTENER DATOS DEL USUARIO
    const getDataUser = async () => {

        const dataUser = await GetProfile(params.userId, setUser);

        setIFollow(
            !!(dataUser?.following && dataUser.following._id)
        );
    };

    // OBTENER CONTADORES
    const getCounters = async () => {

        const request = await fetch(
            Global.url + 'user/counters/' + params.userId,
            {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                }
            }
        );

        const data = await request.json();

        if (data.userId) {
            setCounters(data);
        }
    };

    // SEGUIR USUARIO
    const follow = async (userId) => {

        const request = await fetch(
            Global.url + 'follow/save',
            {
                method: 'POST',
                body: JSON.stringify({ followed: userId }),
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                }
            }
        );

        const data = await request.json();

        if (data.status === 'success') {
            setIFollow(true);
            getCounters();
        }
    };

    // DEJAR DE SEGUIR USUARIO
    const unfollow = async (userId) => {

        const request = await fetch(
            Global.url + 'follow/unfollow/' + userId,
            {
                method: 'DELETE',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                }
            }
        );

        const data = await request.json();

        if (data.status === 'success') {
            setIFollow(false);
            getCounters();
        }
    };

    // OBTENER PUBLICACIONES
    const getPublications = async (nextPage = 1, newProfile = false) => {

        const request = await fetch(
            Global.url + 'publication/user/' + params.userId + '/' + nextPage,
            {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                }
            }
        );

        const data = await request.json();

        if (data.status === 'success') {

            let newPublications = data.publications;

            if (!newProfile && publications.length >= 1) {
                newPublications = [
                    ...publications,
                    ...data.publications
                ];
            }

            if (newProfile) {
                setMore(true);
                setPage(1);
            }

            setPublications(newPublications);

            if (!newProfile &&
                publications.length >= (data.total - data.publications.length)) {
                setMore(false);
            }

            if (data.pages <= 1) {
                setMore(false);
            }
        }
    };

    return (
        <>
            {/* CABECERA DEL PERFIL */}
            <header className="aside__profile-info">

                <div className="profile-info__general-info">

                    {/* FOTO DE PERFIL */}
                    <div className="general-info__container-avatar">

                        {user.image && user.image !== 'default.png' &&
                            <img
                                src={Global.url + 'user/avatar/' + user.image}
                                className="container-avatar__img"
                                alt="Foto de perfil"
                            />
                        }

                        {user.image === 'default.png' &&
                            <img
                                src={avatar}
                                className="container-avatar__img"
                                alt="Foto de perfil"
                            />
                        }

                    </div>

                    {/* INFORMACION DEL USUARIO */}
                    <div className="general-info__container-names">

                        <div className="container-names__name">

                            <h1>
                                {user.name} {user.surname}
                            </h1>

                            {/* BOTONES SEGUIR / DEJAR DE SEGUIR */}
                            {user._id && user._id !== auth._id && (

                                iFollow ? (

                                    <button
                                        onClick={() => unfollow(user._id)}
                                        className="content__button btn-unfollow"
                                    >
                                        Dejar de seguir
                                    </button>

                                ) : (

                                    <button
                                        onClick={() => follow(user._id)}
                                        className="content__button content__button--right"
                                    >
                                        Seguir
                                    </button>

                                )

                            )}

                        </div>

                        <h2 className="container-names__nickname">
                            {user.nick}
                        </h2>

                        <p>{user.bio}</p>

                    </div>

                </div>

                {/* ESTADISTICAS */}
                <div className="profile-info__stats">

                    <div className="stats__following">

                        <Link
                            to={'/social/siguiendo/' + user._id}
                            className="following__link"
                        >
                            <span className="following__title">
                                Siguiendo
                            </span>

                            <span className="following__number">
                                {counters.following >= 1 ? counters.following : 0}
                            </span>
                        </Link>

                    </div>

                    <div className="stats__following">

                        <Link
                            to={'/social/seguidores/' + user._id}
                            className="following__link"
                        >
                            <span className="following__title">
                                Seguidores
                            </span>

                            <span className="following__number">
                                {counters.followed >= 1 ? counters.followed : 0}
                            </span>
                        </Link>

                    </div>

                    <div className="stats__following">

                        <Link
                            to={'/social/perfil/' + user._id}
                            className="following__link"
                        >
                            <span className="following__title">
                                Publicaciones
                            </span>

                            <span className="following__number">
                                {counters.publications >= 1 ? counters.publications : 0}
                            </span>
                        </Link>

                    </div>

                </div>

            </header>

            {/* LISTADO DE PUBLICACIONES */}
            <PublicationList
                publications={publications}
                getPublications={getPublications}
                page={page}
                setPage={setPage}
                more={more}
                setMore={setMore}
            />

            <br />

        </>
    );
};