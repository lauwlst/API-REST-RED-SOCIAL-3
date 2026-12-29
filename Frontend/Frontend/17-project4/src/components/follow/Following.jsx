import React, { useEffect, useState } from 'react'
import { Global } from '../../helpers/Global';
import { UserList } from '../user/UserList';
import { useParams } from 'react-router-dom';
import { GetProfile } from '../../helpers/GetProfile';

export const Following = () => {

    const [users, setUsers] = useState([]);
    const [page, setPage] = useState(1);
    const [more, setMore] = useState(true);
    const [following, setFollowing] = useState([]);
    const [loading, setLoading] = useState(true);
    const [userProfile, setUserProfile] = useState({});

    const params = useParams();

    // Se ejecuta al entrar y cada vez que cambia el usuario de la URL
    useEffect(() => {
        setUsers([]);
        setPage(1);
        setMore(true);
        getUsers(1, true);
        GetProfile(params.userId, setUserProfile);
    }, [params.userId]);

    const getUsers = async (nextPage = 1, reset = false) => {
        setLoading(true);

        try {
            const request = await fetch(Global.url + 'follow/following/' + params.userId + "/" + nextPage, {
                method: "GET",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${localStorage.getItem("token")}`
                }
            });
            const data = await request.json();

            if (data.follows && data.status == "success") {
                // Quedarse solo con los usuarios seguidos (ignorando los que ya no existen)
                const cleanUsers = data.follows.map(follow => follow.followed).filter(Boolean);

                const previous = reset ? [] : users;
                setUsers([...previous, ...cleanUsers]);
                setFollowing(data.user_following);

                if (nextPage >= data.pages) setMore(false);
            }
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    }

    return (
        <>
            <header className="content__header">
                <h1 className="content__title">Usuarios que sigue {userProfile.name} {userProfile.surname} </h1>
            </header>

            <UserList
                users={users}
                getUsers={getUsers}
                following={following}
                setFollowing={setFollowing}
                page={page}
                setPage={setPage}
                more={more}
                loading={loading}
            />

            <br />
        </>
    )
}
