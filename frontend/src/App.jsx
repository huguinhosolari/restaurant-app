import { useEffect, useState } from "react";
import api from "./api";

function App() {
  const [mode, setMode] = useState("login"); // "login" | "register"
  const [user, setUser] = useState(null);
  const [dishes, setDishes] = useState([]);
  const [authForm, setAuthForm] = useState({
    name: "",
    email: "",
    password: "",
    password_confirmation: "",
  });
  const [dishForm, setDishForm] = useState({
    name: "",
    type: "",
    image_url: "",
  });
  const [message, setMessage] = useState("");

  // Cargar usuario y platos si hay token
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return;

    api
      .get("/user")
      .then((res) => {
        setUser(res.data);
        fetchDishes();
      })
      .catch(() => {
        localStorage.removeItem("token");
      });
  }, []);

  const handleAuthChange = (e) => {
    setAuthForm({ ...authForm, [e.target.name]: e.target.value });
  };

  const handleDishChange = (e) => {
    setDishForm({ ...dishForm, [e.target.name]: e.target.value });
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setMessage("");

    try {
      const res = await api.post("/register", authForm);
      localStorage.setItem("token", res.data.token);
      setUser(res.data.user);
      setMessage("Registro exitoso");
      fetchDishes();
    } catch (err) {
      console.error(err);
      setMessage("Error al registrarse");
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setMessage("");

    try {
      const res = await api.post("/login", {
        email: authForm.email,
        password: authForm.password,
      });
      localStorage.setItem("token", res.data.token);
      setUser(res.data.user);
      setMessage("Login correcto");
      fetchDishes();
    } catch (err) {
      console.error(err);
      setMessage("Error al iniciar sesión");
    }
  };

  const fetchDishes = async () => {
    try {
      const res = await api.get("/favorites");
      setDishes(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddDish = async (e) => {
    e.preventDefault();
    setMessage("");

    try {
      await api.post("/favorites", dishForm);
      setDishForm({ name: "", type: "", image_url: "" });
      setMessage("Platillo agregado");
      fetchDishes();
    } catch (err) {
      console.error(err);
      setMessage("Error al agregar platillo");
    }
  };

  const handleDeleteDish = async (id) => {
    try {
      await api.delete(`/favorites/${id}`);
      setMessage("Platillo eliminado");
      fetchDishes();
    } catch (err) {
      console.error(err);
      setMessage("Error al eliminar platillo");
    }
  };

  const handleLogout = async () => {
    try {
      await api.post("/logout");
    } catch (err) {
      // ignore
    }
    localStorage.removeItem("token");
    setUser(null);
    setDishes([]);
    setMessage("Sesión cerrada");
  };

  return (
    <div style={{ maxWidth: 700, margin: "0 auto", padding: 20 }}>
      <h1>Restaurante – Favoritos</h1>

      {message && <p><strong>{message}</strong></p>}

      {!user ? (
        <div style={{ display: "flex", gap: 20 }}>
          {/* FORM LOGIN / REGISTER */}
          <div style={{ flex: 1 }}>
            <div style={{ marginBottom: 10 }}>
              <button onClick={() => setMode("login")}>
                Iniciar sesión
              </button>
              <button onClick={() => setMode("register")}>
                Registrarse
              </button>
            </div>

            {mode === "register" ? (
              <form onSubmit={handleRegister}>
                <h2>Registro</h2>
                <div>
                  <label>Nombre</label>
                  <input
                    name="name"
                    value={authForm.name}
                    onChange={handleAuthChange}
                  />
                </div>
                <div>
                  <label>Email</label>
                  <input
                    name="email"
                    type="email"
                    value={authForm.email}
                    onChange={handleAuthChange}
                  />
                </div>
                <div>
                  <label>Contraseña</label>
                  <input
                    name="password"
                    type="password"
                    value={authForm.password}
                    onChange={handleAuthChange}
                  />
                </div>
                <div>
                  <label>Confirmar contraseña</label>
                  <input
                    name="password_confirmation"
                    type="password"
                    value={authForm.password_confirmation}
                    onChange={handleAuthChange}
                  />
                </div>
                <button type="submit">Crear cuenta</button>
              </form>
            ) : (
              <form onSubmit={handleLogin}>
                <h2>Login</h2>
                <div>
                  <label>Email</label>
                  <input
                    name="email"
                    type="email"
                    value={authForm.email}
                    onChange={handleAuthChange}
                  />
                </div>
                <div>
                  <label>Contraseña</label>
                  <input
                    name="password"
                    type="password"
                    value={authForm.password}
                    onChange={handleAuthChange}
                  />
                </div>
                <button type="submit">Entrar</button>
              </form>
            )}
          </div>
        </div>
      ) : (
        <>
          <div style={{ marginBottom: 20 }}>
            <p>
              Sesión iniciada como <strong>{user.name}</strong> ({user.email})
            </p>
            <button onClick={handleLogout}>Cerrar sesión</button>
          </div>

          {/* FORM NUEVO PLATILLO */}
          <form onSubmit={handleAddDish} style={{ marginBottom: 20 }}>
            <h2>Agregar platillo favorito</h2>
            <div>
              <label>Nombre</label>
              <input
                name="name"
                value={dishForm.name}
                onChange={handleDishChange}
              />
            </div>
            <div>
              <label>Tipo (ej. Mexicana, Italiana)</label>
              <input
                name="type"
                value={dishForm.type}
                onChange={handleDishChange}
              />
            </div>
            <div>
              <label>URL de imagen (opcional)</label>
              <input
                name="image_url"
                value={dishForm.image_url}
                onChange={handleDishChange}
              />
            </div>
            <button type="submit">Guardar platillo</button>
          </form>

          {/* LISTA DE PLATILLOS */}
          <h2>Mis platillos favoritos</h2>
          {dishes.length === 0 ? (
            <p>No tienes platillos todavía.</p>
          ) : (
            <ul>
              {dishes.map((dish) => (
                <li key={dish.id} style={{ marginBottom: 10 }}>
                  <strong>{dish.name}</strong> – {dish.type}
                  {dish.image_url && (
                    <>
                      {" "}
                      | <a href={dish.image_url} target="_blank" rel="noreferrer">
                        Ver imagen
                      </a>
                    </>
                  )}
                  {" "}
                  <button onClick={() => handleDeleteDish(dish.id)}>
                    Eliminar
                  </button>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  );
}

export default App;
