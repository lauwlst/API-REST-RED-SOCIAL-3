import React, { useState } from 'react'
import { Global } from '../../helpers/Global';
import { useForm } from '../../hooks/useForm';

export const Login = () => {

  const { form, changed } = useForm({});
  const [saved, setSaved] = useState("not_sended");

  const loginUser = async (e) => {
    e.preventDefault();

    try {
      // Petición al backend
      const request = await fetch(Global.url + 'user/login', {
        method: "POST",
        body: JSON.stringify(form),
        headers: {
          "Content-Type": "application/json"
        }
      });
      const data = await request.json();

      if (data.status == "success") {
        // Persistir los datos en el navegador
        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user));
        setSaved("login");

        // Al recargar, AuthProvider carga el perfil completo y PublicLayout redirige a /social
        setTimeout(() => {
          window.location.reload()
        }, 1000);
      } else {
        setSaved("error");
      }
    } catch (error) {
      // El servidor no responde
      setSaved("connection");
    }
  }

  return (
    <>
      <header className="content__header content__header--public">
        <h1 className="content__title">Login</h1>
      </header>
      <div className="content__posts">

        {saved == "login" ?
          <strong className="alert alert-success"> Usuario identificado correctamente !! </strong>
          : ''}

        {saved == "error" ?
          <strong className="alert alert-danger"> Usuario no se ha identificado !! </strong>
          : ''}

        {saved == "connection" ?
          <strong className="alert alert-danger"> No se ha podido conectar con el servidor, inténtalo más tarde. </strong>
          : ''}

        <form className='form-login' onSubmit={loginUser}>

          <div className='form-group'>
            <label htmlFor="email">Email</label>
            <input type="email" name="email" onChange={changed} />
          </div>

          <div className='form-group'>
            <label htmlFor="password">Contraseña</label>
            <input type="password" name="password" onChange={changed} />
          </div>

          <input type="submit" value="Identificate" className="btn btn-success" />

        </form>

      </div>
    </>
  )
}
