
import { useEffect, useState } from "react";

const API_URL = "http://localhost:8080";

const imagenesPorCategoria = {
  Perros:
    "https://images.unsplash.com/photo-1589924691995-400dc9ecc119?w=600",
  Gatos:
    "https://images.unsplash.com/photo-1573865526739-10659fec78a5?w=600",
  Accesorios:
    "https://images.unsplash.com/photo-1545249390-6bdfa286032f?w=600",
};

export function formatoPrecio(precio) {
  return new Intl.NumberFormat("es-CL", {
    style: "currency",
    currency: "CLP",
    maximumFractionDigits: 0,
  }).format(Number(precio) || 0);
}

export function normalizarProducto(producto) {
  const nombreCategoria =
    typeof producto.categoria === "object"
      ? producto.categoria?.nombre
      : producto.categoria;

  return {
    ...producto,
    precio: Number(producto.precio),
    categoria: nombreCategoria || "Sin categoría",
    categoriaId:
      typeof producto.categoria === "object"
        ? producto.categoria?.id
        : "",
    imagen:
      imagenesPorCategoria[nombreCategoria] ||
      imagenesPorCategoria.Accesorios,
  };
}

export async function leerRespuesta(respuesta) {
  const texto = await respuesta.text();
  let datos = null;

  if (texto) {
    try {
      datos = JSON.parse(texto);
    } catch {
      datos = texto;
    }
  }

  if (!respuesta.ok) {
    throw new Error(
      datos?.mensaje ||
        datos?.message ||
        (typeof datos === "string" ? datos : null) ||
        `Error del servidor (${respuesta.status})`
    );
  }

  return datos;
}

function Notificacion({ notificacion, cerrar }) {
  if (!notificacion) return null;

  const estilo =
    notificacion.tipo === "danger" ? "alert-danger" : "alert-success";

  return (
    <div
      className={`alert ${estilo} shadow position-fixed top-0 start-50 translate-middle-x mt-3 d-flex align-items-center justify-content-between gap-3`}
      role="status"
      aria-live="polite"
      style={{ zIndex: 2000, minWidth: "300px", maxWidth: "90%" }}
    >
      <strong>{notificacion.mensaje}</strong>
      <button
        type="button"
        className="btn-close"
        aria-label="Cerrar notificación"
        onClick={cerrar}
      />
    </div>
  );
}

function Navbar({ cantidadCarrito, cambiarPagina, sesion }) {
  const enlaces = ["Inicio", "Productos", "Servicios", "Nosotros", "Contacto"];
  const esAdmin = sesion?.rol?.toUpperCase() === "ADMIN";

  return (
    <nav className="navbar navbar-expand-lg navbar-dark navbar-felix sticky-top">
      <div className="container">
        <button
          className="navbar-brand marca-felix"
          onClick={() => cambiarPagina("Inicio")}
        >
          <span className="logo-fv">FV</span>
          FelixVet
        </button>

        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#menuFelix"
          aria-controls="menuFelix"
          aria-expanded="false"
          aria-label="Abrir menú"
        >
          <span className="navbar-toggler-icon" />
        </button>

        <div className="collapse navbar-collapse" id="menuFelix">
          <ul className="navbar-nav ms-auto align-items-lg-center">
            {enlaces.map((enlace) => (
              <li className="nav-item" key={enlace}>
                <button
                  className="nav-link boton-enlace"
                  onClick={() => cambiarPagina(enlace)}
                >
                  {enlace}
                </button>
              </li>
            ))}

            <li className="nav-item ms-lg-2">
              <button
                className="btn btn-carrito"
                onClick={() => cambiarPagina("Carrito")}
              >
                Carrito ({cantidadCarrito})
              </button>
            </li>

            <li className="nav-item ms-lg-2">
              {esAdmin ? (
                <button
                  className="btn btn-outline-light mt-2 mt-lg-0"
                  onClick={() => cambiarPagina("Administracion")}
                >
                  Panel Admin
                </button>
              ) : sesion ? (
                <button
                  className="btn btn-outline-light mt-2 mt-lg-0"
                  onClick={() => cambiarPagina("MiCuenta")}
                >
                  Mi cuenta
                </button>
              ) : (
                <button
                  className="btn btn-outline-light mt-2 mt-lg-0"
                  onClick={() => cambiarPagina("Acceso")}
                >
                  Ingresar / Registrarse
                </button>
              )}
            </li>
          </ul>
        </div>
      </div>
    </nav>
  );
}

function TarjetaProducto({ producto, agregarAlCarrito }) {
  return (
    <div className="col-md-6 col-lg-3">
      <div className="card tarjeta-producto h-100">
        <img
          src={producto.imagen}
          className="card-img-top imagen-producto"
          alt={producto.nombre}
        />

        <div className="card-body d-flex flex-column">
          <span className="categoria-producto">{producto.categoria}</span>
          <h5 className="card-title mt-2">{producto.nombre}</h5>
          <p className="card-text">{producto.descripcion}</p>

          <div className="mt-auto">
            <p className="precio-producto">
              {formatoPrecio(producto.precio)}
            </p>
            <button
              className="btn btn-principal w-100"
              onClick={() => agregarAlCarrito(producto)}
            >
              Agregar al carrito
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function Inicio({ cambiarPagina }) {
  return (
    <>
      <section className="hero-felix">
        <div className="container">
          <div className="row align-items-center">
            <div className="col-lg-6">
              <span className="etiqueta-hero">Bienvenidos a FelixVet</span>
              <h1>El bienestar de tu mascota comienza aquí</h1>
              <p>
                Encuentra productos, cuidados y servicios veterinarios
                pensados para entregar una mejor calidad de vida a tus
                compañeros.
              </p>

              <div className="d-flex flex-wrap gap-3">
                <button
                  className="btn btn-principal btn-lg"
                  onClick={() => cambiarPagina("Productos")}
                >
                  Ver productos
                </button>
                <button
                  className="btn btn-outline-light btn-lg"
                  onClick={() => cambiarPagina("Servicios")}
                >
                  Nuestros servicios
                </button>
              </div>
            </div>

            <div className="col-lg-6 text-center mt-5 mt-lg-0">
              <img
                src="https://images.unsplash.com/photo-1548199973-03cce0bbc87b?w=900"
                alt="Perros disfrutando al aire libre"
                className="imagen-hero"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="container seccion-beneficios">
        <div className="row g-4 text-center">
          <div className="col-md-4">
            <div className="beneficio">
              <h3>Calidad</h3>
              <p>Productos seleccionados para el bienestar animal.</p>
            </div>
          </div>
          <div className="col-md-4">
            <div className="beneficio">
              <h3>Compromiso</h3>
              <p>Nos preocupamos por cada una de tus mascotas.</p>
            </div>
          </div>
          <div className="col-md-4">
            <div className="beneficio">
              <h3>Confianza</h3>
              <p>Atención responsable y cercana para tus compañeros.</p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

function Productos({ productos, categorias, agregarAlCarrito }) {
  const [busqueda, setBusqueda] = useState("");
  const [categoria, setCategoria] = useState("Todas");

  const productosFiltrados = productos.filter((producto) => {
    const coincideNombre = producto.nombre
      .toLowerCase()
      .includes(busqueda.toLowerCase());

    const coincideCategoria =
      categoria === "Todas" || producto.categoria === categoria;

    return coincideNombre && coincideCategoria;
  });

  return (
    <section className="container seccion-contenido">
      <div className="text-center mb-5">
        <span className="etiqueta-seccion">Nuestra tienda</span>
        <h2>Productos para tus mascotas</h2>
        <p>Encuentra todo lo que necesitas para su cuidado.</p>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-md-7">
          <input
            type="search"
            className="form-control buscador-productos"
            placeholder="Buscar un producto..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />
        </div>

        <div className="col-md-5">
          <select
            className="form-select buscador-productos"
            value={categoria}
            onChange={(e) => setCategoria(e.target.value)}
          >
            <option value="Todas">Todas las categorías</option>
            {categorias.map((item) => (
              <option key={item.id} value={item.nombre}>
                {item.nombre}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="row g-4">
        {productosFiltrados.length > 0 ? (
          productosFiltrados.map((producto) => (
            <TarjetaProducto
              key={producto.id}
              producto={producto}
              agregarAlCarrito={agregarAlCarrito}
            />
          ))
        ) : (
          <div className="col-12 text-center py-5">
            <h4>No encontramos productos.</h4>
            <p>Intenta con otra búsqueda o vuelve más tarde.</p>
          </div>
        )}
      </div>
    </section>
  );
}

function Servicios() {
  const servicios = [
    {
      titulo: "Atención veterinaria",
      descripcion: "Orientación y atención para el cuidado de tu mascota.",
    },
    {
      titulo: "Alimentación",
      descripcion: "Asesoramiento sobre nutrición y alimentación animal.",
    },
    {
      titulo: "Accesorios",
      descripcion: "Productos para comodidad, juego y bienestar.",
    },
  ];

  return (
    <section className="container seccion-contenido">
      <div className="text-center mb-5">
        <span className="etiqueta-seccion">Cuidado integral</span>
        <h2>Nuestros servicios</h2>
        <p>Trabajamos para mantener a tus mascotas saludables.</p>
      </div>

      <div className="row g-4">
        {servicios.map((servicio) => (
          <div className="col-md-4" key={servicio.titulo}>
            <div className="tarjeta-servicio h-100">
              <h3>{servicio.titulo}</h3>
              <p>{servicio.descripcion}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function Nosotros() {
  return (
    <section className="container seccion-contenido">
      <div className="row align-items-center g-5">
        <div className="col-lg-6">
          <img
            src="https://images.unsplash.com/photo-1576201836106-db1758fd1c97?w=900"
            alt="Profesional veterinario atendiendo a un perro"
            className="imagen-nosotros"
          />
        </div>

        <div className="col-lg-6">
          <span className="etiqueta-seccion">Quiénes somos</span>
          <h2>Conoce FelixVet</h2>
          <p>
            Somos una tienda veterinaria enfocada en ofrecer productos y
            soluciones para el bienestar de las mascotas.
          </p>
          <p>
            Nuestro compromiso es acompañar a las familias en el cuidado
            responsable de sus animales, entregando calidad y confianza.
          </p>
          <p><strong>Ubicación:</strong> Santiago, Chile.</p>
        </div>
      </div>
    </section>
  );
}

function Contacto() {
  const [enviado, setEnviado] = useState(false);

  function enviarFormulario(e) {
    e.preventDefault();
    setEnviado(true);
    e.target.reset();
  }

  return (
    <section className="container seccion-contenido">
      <div className="text-center mb-5">
        <span className="etiqueta-seccion">Estamos para ayudarte</span>
        <h2>Contáctanos</h2>
        <p>Envíanos tus consultas y nos pondremos en contacto.</p>
      </div>

      <div className="row justify-content-center">
        <div className="col-lg-7">
          <form className="formulario-contacto" onSubmit={enviarFormulario}>
            <div className="mb-3">
              <label className="form-label">Nombre completo</label>
              <input
                type="text"
                className="form-control"
                required
                minLength="3"
                placeholder="Ingresa tu nombre"
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Correo electrónico</label>
              <input
                type="email"
                className="form-control"
                required
                placeholder="correo@ejemplo.com"
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Mensaje</label>
              <textarea
                className="form-control"
                rows="5"
                required
                minLength="10"
                placeholder="Escribe tu consulta..."
              />
            </div>

            <button className="btn btn-principal w-100" type="submit">
              Enviar mensaje
            </button>

            {enviado && (
              <p className="mensaje-exito mt-3" role="status">
                Tu mensaje fue enviado correctamente.
              </p>
            )}
          </form>
        </div>
      </div>
    </section>
  );
}


function AccesoCuenta({ iniciarSesion, cambiarPagina, mostrarNotificacion }) {
  const [modo, setModo] = useState("login");
  const [nombre, setNombre] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState("");

  async function enviarLogin(e) {
    e.preventDefault();
    setError("");
    setCargando(true);

    try {
      const respuesta = await fetch(`${API_URL}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const datos = await leerRespuesta(respuesta);

      if (!datos.token || !datos.rol) {
        throw new Error("El servidor no devolvió los datos de acceso esperados.");
      }

      const rol = datos.rol.toUpperCase();

      if (rol !== "ADMIN" && rol !== "CLIENTE") {
        throw new Error("El rol de esta cuenta no es válido.");
      }

      iniciarSesion({
        token: datos.token,
        nombre: datos.nombre,
        email: datos.email || email,
        rol,
      });
    } catch (errorLogin) {
      setError(errorLogin.message || "No fue posible iniciar sesión.");
    } finally {
      setCargando(false);
    }
  }

  async function enviarRegistro(e) {
    e.preventDefault();
    setError("");
    setCargando(true);

    try {
      const respuesta = await fetch(`${API_URL}/api/auth/registro`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nombre: nombre.trim(),
          email: email.trim(),
          password,
        }),
      });

      await leerRespuesta(respuesta);

      setModo("login");
      setPassword("");
      mostrarNotificacion(
        "Cuenta creada correctamente. Ahora puedes iniciar sesión."
      );
    } catch (errorRegistro) {
      setError(errorRegistro.message || "No fue posible crear la cuenta.");
    } finally {
      setCargando(false);
    }
  }

  return (
    <section className="container seccion-contenido">
      <div className="row justify-content-center">
        <div className="col-md-7 col-lg-5">
          <div className="formulario-contacto">
            <div className="text-center mb-4">
              <span className="etiqueta-seccion">Tu cuenta FelixVet</span>
              <h2>{modo === "login" ? "Iniciar sesión" : "Crear cuenta"}</h2>
              <p>
                {modo === "login"
                  ? "Ingresa con tu cuenta de administrador o cliente."
                  : "Regístrate para crear tu cuenta de cliente."}
              </p>
            </div>

            <div className="d-flex gap-2 mb-4">
              <button
                type="button"
                className={`btn flex-fill ${
                  modo === "login" ? "btn-principal" : "btn-outline-secondary"
                }`}
                onClick={() => {
                  setModo("login");
                  setError("");
                }}
              >
                Iniciar sesión
              </button>

              <button
                type="button"
                className={`btn flex-fill ${
                  modo === "registro" ? "btn-principal" : "btn-outline-secondary"
                }`}
                onClick={() => {
                  setModo("registro");
                  setError("");
                }}
              >
                Registrarse
              </button>
            </div>

            <form onSubmit={modo === "login" ? enviarLogin : enviarRegistro}>
              {modo === "registro" && (
                <div className="mb-3">
                  <label className="form-label">Nombre completo</label>
                  <input
                    type="text"
                    className="form-control"
                    value={nombre}
                    onChange={(e) => setNombre(e.target.value)}
                    placeholder="Ingresa tu nombre"
                    minLength="3"
                    required
                  />
                </div>
              )}

              <div className="mb-3">
                <label className="form-label">Correo electrónico</label>
                <input
                  type="email"
                  className="form-control"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="correo@ejemplo.com"
                  required
                />
              </div>

              <div className="mb-3">
                <label className="form-label">Contraseña</label>
                <input
                  type="password"
                  className="form-control"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Ingresa tu contraseña"
                  minLength="8"
                  required
                />
              </div>

              {modo === "registro" && (
                <p className="text-muted small">
                  Las cuentas nuevas se registran como CLIENTE. El rol
                  ADMIN solo puede ser asignado desde el sistema.
                </p>
              )}

              {error && (
                <div className="alert alert-danger" role="alert">
                  {error}
                </div>
              )}

              <button
                className="btn btn-principal w-100"
                type="submit"
                disabled={cargando}
              >
                {cargando
                  ? "Procesando..."
                  : modo === "login"
                    ? "Iniciar sesión"
                    : "Crear cuenta"}
              </button>

              <button
                type="button"
                className="btn btn-outline-secondary w-100 mt-2"
                onClick={() => cambiarPagina("Inicio")}
              >
                Volver a la tienda
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}

function MiCuenta({ sesion, cerrarSesion }) {
  return (
    <section className="container seccion-contenido">
      <div className="row justify-content-center">
        <div className="col-md-7 col-lg-6">
          <div className="formulario-contacto text-center">
            <span className="etiqueta-seccion">Mi perfil</span>
            <h2>Bienvenido a FelixVet</h2>
            <p className="mt-3">
              Aquí puedes consultar los datos de tu sesión.
            </p>

            <div className="text-start mt-4">
              <p><strong>Nombre:</strong> {sesion.nombre || "No informado"}</p>
              <p><strong>Correo:</strong> {sesion.email}</p>
              <p><strong>Rol:</strong> {sesion.rol}</p>
            </div>

            <button
              className="btn btn-outline-danger w-100 mt-3"
              onClick={cerrarSesion}
            >
              Cerrar sesión
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

function PanelAdmin({
  administrador,
  cerrarSesion,
  mostrarNotificacion,
  actualizarTienda,
}) {
  const [productos, setProductos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [pestana, setPestana] = useState("productos");
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");

  const formularioProductoInicial = {
    nombre: "",
    descripcion: "",
    precio: "",
    stock: "0",
    categoriaId: "",
  };

  const [productoForm, setProductoForm] = useState(formularioProductoInicial);
  const [productoEditando, setProductoEditando] = useState(null);
  const [categoriaNombre, setCategoriaNombre] = useState("");
  const [categoriaEditando, setCategoriaEditando] = useState(null);

  async function peticionAdmin(url, opciones = {}) {
    const respuesta = await fetch(url, {
      ...opciones,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${administrador.token}`,
        ...opciones.headers,
      },
    });

    return leerRespuesta(respuesta);
  }

  async function cargarDatos() {
    setCargando(true);
    setError("");

    try {
      const [listaProductos, listaCategorias] = await Promise.all([
        peticionAdmin(`${API_URL}/api/productos`),
        peticionAdmin(`${API_URL}/api/categorias`),
      ]);

      setProductos(
        Array.isArray(listaProductos)
          ? listaProductos.map(normalizarProducto)
          : []
      );

      setCategorias(Array.isArray(listaCategorias) ? listaCategorias : []);
      actualizarTienda();
    } catch (errorCarga) {
      setError(errorCarga.message);

      if (
        errorCarga.message.includes("401") ||
        errorCarga.message.includes("403")
      ) {
        mostrarNotificacion(
          "Tu sesión expiró o no tienes permisos de administrador.",
          "danger"
        );
      }
    } finally {
      setCargando(false);
    }
  }

  useEffect(() => {
    cargarDatos();
  }, []);

  function cambiarCampoProducto(e) {
    const { name, value } = e.target;
    setProductoForm((actual) => ({ ...actual, [name]: value }));
  }

  function prepararEdicion(producto) {
    setProductoEditando(producto.id);
    setProductoForm({
      nombre: producto.nombre || "",
      descripcion: producto.descripcion || "",
      precio: String(producto.precio ?? ""),
      stock: String(producto.stock ?? 0),
      categoriaId: String(producto.categoriaId || ""),
    });
    setPestana("productos");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function cancelarEdicionProducto() {
    setProductoEditando(null);
    setProductoForm(formularioProductoInicial);
  }

  async function guardarProducto(e) {
    e.preventDefault();

    if (!productoForm.categoriaId) {
      mostrarNotificacion("Selecciona una categoría.", "danger");
      return;
    }

    setGuardando(true);

    const datos = {
      nombre: productoForm.nombre.trim(),
      descripcion: productoForm.descripcion.trim(),
      precio: Number(productoForm.precio),
      stock: Number(productoForm.stock),
      categoria: { id: Number(productoForm.categoriaId) },
    };

    try {
      const editando = productoEditando !== null;

      await peticionAdmin(
        editando
          ? `${API_URL}/api/productos/${productoEditando}`
          : `${API_URL}/api/productos`,
        {
          method: editando ? "PUT" : "POST",
          body: JSON.stringify(datos),
        }
      );

      mostrarNotificacion(
        editando
          ? "Producto actualizado correctamente."
          : "Producto agregado correctamente."
      );

      cancelarEdicionProducto();
      await cargarDatos();
    } catch (errorGuardar) {
      mostrarNotificacion(errorGuardar.message, "danger");
    } finally {
      setGuardando(false);
    }
  }

  async function eliminarProducto(id) {
    if (!window.confirm("¿Estás seguro de eliminar este producto?")) return;

    try {
      await peticionAdmin(`${API_URL}/api/productos/${id}`, {
        method: "DELETE",
      });
      mostrarNotificacion("Producto eliminado correctamente.");
      await cargarDatos();
    } catch (errorEliminar) {
      mostrarNotificacion(errorEliminar.message, "danger");
    }
  }

  async function guardarCategoria(e) {
    e.preventDefault();
    if (!categoriaNombre.trim()) return;

    setGuardando(true);

    try {
      const editando = categoriaEditando !== null;

      await peticionAdmin(
        editando
          ? `${API_URL}/api/categorias/${categoriaEditando}`
          : `${API_URL}/api/categorias`,
        {
          method: editando ? "PUT" : "POST",
          body: JSON.stringify({ nombre: categoriaNombre.trim() }),
        }
      );

      mostrarNotificacion(
        editando
          ? "Categoría actualizada correctamente."
          : "Categoría creada correctamente."
      );

      setCategoriaNombre("");
      setCategoriaEditando(null);
      await cargarDatos();
    } catch (errorGuardar) {
      mostrarNotificacion(errorGuardar.message, "danger");
    } finally {
      setGuardando(false);
    }
  }

  async function eliminarCategoria(id) {
    if (
      !window.confirm(
        "¿Estás seguro de eliminar esta categoría? Si tiene productos asociados, el servidor podría impedirlo."
      )
    ) return;

    try {
      await peticionAdmin(`${API_URL}/api/categorias/${id}`, {
        method: "DELETE",
      });
      mostrarNotificacion("Categoría eliminada correctamente.");
      await cargarDatos();
    } catch {
      mostrarNotificacion(
        "No se pudo eliminar. Comprueba si tiene productos asociados.",
        "danger"
      );
    }
  }

  function prepararEdicionCategoria(categoria) {
    setCategoriaEditando(categoria.id);
    setCategoriaNombre(categoria.nombre);
  }

  return (
    <section className="container seccion-contenido">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <span className="etiqueta-seccion">Administración</span>
          <h2>Panel de administrador</h2>
          <p className="mb-0">
            Bienvenido, {administrador.nombre || administrador.email}.
          </p>
        </div>

        <button className="btn btn-outline-danger" onClick={cerrarSesion}>
          Cerrar sesión
        </button>
      </div>

      <div className="admin-panel">
        <div className="d-flex flex-wrap gap-2 mb-4">
          <button
            className={`btn ${
              pestana === "productos" ? "btn-principal" : "btn-outline-secondary"
            }`}
            onClick={() => setPestana("productos")}
          >
            Administrar productos
          </button>

          <button
            className={`btn ${
              pestana === "categorias" ? "btn-principal" : "btn-outline-secondary"
            }`}
            onClick={() => setPestana("categorias")}
          >
            Administrar categorías
          </button>

          <button
            className="btn btn-outline-secondary ms-auto"
            onClick={cargarDatos}
          >
            Actualizar datos
          </button>
        </div>

        {cargando ? (
          <p className="text-center py-4">Cargando información...</p>
        ) : error ? (
          <div className="alert alert-danger">
            {error}
            <button
              className="btn btn-sm btn-outline-danger ms-3"
              onClick={cargarDatos}
            >
              Reintentar
            </button>
          </div>
        ) : (
          <>
            {pestana === "productos" && (
              <>
                <h3 className="mb-3">
                  {productoEditando ? "Editar producto" : "Agregar producto"}
                </h3>

                <form className="formulario-contacto mb-5" onSubmit={guardarProducto}>
                  <div className="row g-3">
                    <div className="col-md-6">
                      <label className="form-label">Nombre del producto</label>
                      <input
                        className="form-control"
                        name="nombre"
                        value={productoForm.nombre}
                        onChange={cambiarCampoProducto}
                        required
                        maxLength="120"
                      />
                    </div>

                    <div className="col-md-6">
                      <label className="form-label">Categoría</label>
                      <select
                        className="form-select"
                        name="categoriaId"
                        value={productoForm.categoriaId}
                        onChange={cambiarCampoProducto}
                        required
                      >
                        <option value="">Selecciona una categoría</option>
                        {categorias.map((categoria) => (
                          <option key={categoria.id} value={categoria.id}>
                            {categoria.nombre}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="col-12">
                      <label className="form-label">Descripción</label>
                      <textarea
                        className="form-control"
                        name="descripcion"
                        rows="3"
                        value={productoForm.descripcion}
                        onChange={cambiarCampoProducto}
                      />
                    </div>

                    <div className="col-md-6">
                      <label className="form-label">Precio (CLP)</label>
                      <input
                        className="form-control"
                        type="number"
                        name="precio"
                        min="1"
                        step="1"
                        value={productoForm.precio}
                        onChange={cambiarCampoProducto}
                        required
                      />
                    </div>

                    <div className="col-md-6">
                      <label className="form-label">Stock</label>
                      <input
                        className="form-control"
                        type="number"
                        name="stock"
                        min="0"
                        step="1"
                        value={productoForm.stock}
                        onChange={cambiarCampoProducto}
                        required
                      />
                    </div>
                  </div>

                  <div className="d-flex flex-wrap gap-2 mt-4">
                    <button
                      className="btn btn-principal"
                      type="submit"
                      disabled={guardando || categorias.length === 0}
                    >
                      {guardando
                        ? "Guardando..."
                        : productoEditando
                          ? "Guardar cambios"
                          : "Agregar producto"}
                    </button>

                    {productoEditando && (
                      <button
                        className="btn btn-outline-secondary"
                        type="button"
                        onClick={cancelarEdicionProducto}
                      >
                        Cancelar edición
                      </button>
                    )}
                  </div>

                  {categorias.length === 0 && (
                    <p className="text-danger mt-3 mb-0">
                      Primero debes crear una categoría.
                    </p>
                  )}
                </form>

                <h3 className="mb-3">Productos registrados</h3>

                {productos.length === 0 ? (
                  <p>
                    Todavía no hay productos registrados en la base de datos.
                    Puedes agregar el primero usando el formulario.
                  </p>
                ) : (
                  <div className="table-responsive">
                    <table className="table table-hover align-middle">
                      <thead>
                        <tr>
                          <th>ID</th>
                          <th>Producto</th>
                          <th>Categoría</th>
                          <th>Precio</th>
                          <th>Stock</th>
                          <th>Acciones</th>
                        </tr>
                      </thead>
                      <tbody>
                        {productos.map((producto) => (
                          <tr key={producto.id}>
                            <td>{producto.id}</td>
                            <td>{producto.nombre}</td>
                            <td>{producto.categoria}</td>
                            <td>{formatoPrecio(producto.precio)}</td>
                            <td>{producto.stock ?? 0}</td>
                            <td>
                              <div className="d-flex flex-wrap gap-2">
                                <button
                                  className="btn btn-sm btn-outline-primary"
                                  onClick={() => prepararEdicion(producto)}
                                >
                                  Editar
                                </button>
                                <button
                                  className="btn btn-sm btn-outline-danger"
                                  onClick={() => eliminarProducto(producto.id)}
                                >
                                  Eliminar
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </>
            )}

            {pestana === "categorias" && (
              <>
                <h3 className="mb-3">
                  {categoriaEditando ? "Editar categoría" : "Agregar categoría"}
                </h3>

                <form className="formulario-contacto mb-4" onSubmit={guardarCategoria}>
                  <label className="form-label">Nombre de la categoría</label>
                  <input
                    className="form-control"
                    value={categoriaNombre}
                    onChange={(e) => setCategoriaNombre(e.target.value)}
                    placeholder="Ejemplo: Perros"
                    maxLength="80"
                    required
                  />

                  <div className="d-flex gap-2 mt-3">
                    <button
                      className="btn btn-principal"
                      type="submit"
                      disabled={guardando}
                    >
                      {guardando
                        ? "Guardando..."
                        : categoriaEditando
                          ? "Guardar cambios"
                          : "Crear categoría"}
                    </button>

                    {categoriaEditando && (
                      <button
                        className="btn btn-outline-secondary"
                        type="button"
                        onClick={() => {
                          setCategoriaEditando(null);
                          setCategoriaNombre("");
                        }}
                      >
                        Cancelar
                      </button>
                    )}
                  </div>
                </form>

                <h3 className="mb-3">Categorías registradas</h3>

                {categorias.length === 0 ? (
                  <p>No hay categorías registradas.</p>
                ) : (
                  <div className="table-responsive">
                    <table className="table table-hover align-middle">
                      <thead>
                        <tr>
                          <th>ID</th>
                          <th>Nombre</th>
                          <th>Acciones</th>
                        </tr>
                      </thead>
                      <tbody>
                        {categorias.map((categoria) => (
                          <tr key={categoria.id}>
                            <td>{categoria.id}</td>
                            <td>{categoria.nombre}</td>
                            <td>
                              <div className="d-flex flex-wrap gap-2">
                                <button
                                  className="btn btn-sm btn-outline-primary"
                                  onClick={() => prepararEdicionCategoria(categoria)}
                                >
                                  Editar
                                </button>
                                <button
                                  className="btn btn-sm btn-outline-danger"
                                  onClick={() => eliminarCategoria(categoria.id)}
                                >
                                  Eliminar
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </>
            )}
          </>
        )}
      </div>
    </section>
  );
}

function Carrito({ carrito, cambiarCantidad, eliminarProducto }) {
  const total = carrito.reduce(
    (suma, producto) => suma + producto.precio * producto.cantidad,
    0
  );

  return (
    <section className="container seccion-contenido">
      <div className="text-center mb-5">
        <span className="etiqueta-seccion">Tu compra</span>
        <h2>Carrito de compras</h2>
      </div>

      {carrito.length === 0 ? (
        <div className="text-center py-5">
          <h4>Tu carrito está vacío.</h4>
          <p>Agrega productos para comenzar tu compra.</p>
        </div>
      ) : (
        <div className="tabla-carrito">
          {carrito.map((producto) => (
            <div className="fila-carrito" key={producto.id}>
              <div>
                <h5>{producto.nombre}</h5>
                <p>{formatoPrecio(producto.precio)}</p>
              </div>

              <div className="controles-cantidad">
                <button
                  className="btn btn-outline-secondary"
                  onClick={() => cambiarCantidad(producto.id, -1)}
                  aria-label={`Disminuir cantidad de ${producto.nombre}`}
                >
                  -
                </button>
                <strong>{producto.cantidad}</strong>
                <button
                  className="btn btn-outline-secondary"
                  onClick={() => cambiarCantidad(producto.id, 1)}
                  aria-label={`Aumentar cantidad de ${producto.nombre}`}
                >
                  +
                </button>
              </div>

              <button
                className="btn btn-outline-danger"
                onClick={() => eliminarProducto(producto.id)}
              >
                Eliminar
              </button>
            </div>
          ))}

          <div className="text-end mt-4">
            <h3>Total: {formatoPrecio(total)}</h3>
          </div>
        </div>
      )}
    </section>
  );
}

function Footer() {
  return (
    <footer className="footer-felix">
      <div className="container text-center">
        <h3>FelixVet</h3>
        <p>La salud de tu mascota es nuestra prioridad.</p>
        <p>Santiago, Chile</p>
        <small>© 2026 FelixVet. Todos los derechos reservados.</small>
      </div>
    </footer>
  );
}

function App() {
  const [pagina, setPagina] = useState("Inicio");
  const [carrito, setCarrito] = useState([]);
  const [productos, setProductos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [notificacion, setNotificacion] = useState(null);

  const [sesion, setSesion] = useState(() => {
    try {
      const guardada =
        sessionStorage.getItem("felixvet_sesion") ||
        sessionStorage.getItem("felixvet_admin");

      return guardada ? JSON.parse(guardada) : null;
    } catch {
      return null;
    }
  });

  const administrador =
    sesion?.rol?.toUpperCase() === "ADMIN" ? sesion : null;

  function mostrarNotificacion(mensaje, tipo = "success") {
    setNotificacion({ mensaje, tipo });
  }

  useEffect(() => {
    if (!notificacion) return;

    const temporizador = setTimeout(() => {
      setNotificacion(null);
    }, 3000);

    return () => clearTimeout(temporizador);
  }, [notificacion]);

  async function cargarTienda() {
    try {
      const [respuestaProductos, respuestaCategorias] = await Promise.all([
        fetch(`${API_URL}/api/productos`),
        fetch(`${API_URL}/api/categorias`),
      ]);

      const [datosProductos, datosCategorias] = await Promise.all([
        leerRespuesta(respuestaProductos),
        leerRespuesta(respuestaCategorias),
      ]);

      setProductos(
        Array.isArray(datosProductos)
          ? datosProductos.map(normalizarProducto)
          : []
      );

      setCategorias(Array.isArray(datosCategorias) ? datosCategorias : []);
    } catch {
      mostrarNotificacion(
        "No se pudo conectar con la tienda. Comprueba que el backend esté iniciado.",
        "danger"
      );
    }
  }

  useEffect(() => {
    cargarTienda();
  }, []);

  function iniciarSesion(datos) {
    setSesion(datos);
    sessionStorage.setItem("felixvet_sesion", JSON.stringify(datos));
    sessionStorage.removeItem("felixvet_admin");

    if (datos.rol === "ADMIN") {
      setPagina("Administracion");
      mostrarNotificacion("Bienvenido al panel de administración.");
    } else {
      setPagina("MiCuenta");
      mostrarNotificacion("Has iniciado sesión correctamente.");
    }
  }

  function cerrarSesion() {
    setSesion(null);
    sessionStorage.removeItem("felixvet_sesion");
    sessionStorage.removeItem("felixvet_admin");
    setPagina("Inicio");
    mostrarNotificacion("Sesión cerrada correctamente.");
  }

  function agregarAlCarrito(producto) {
    setCarrito((actual) => {
      const existe = actual.find((item) => item.id === producto.id);

      if (existe) {
        return actual.map((item) =>
          item.id === producto.id
            ? { ...item, cantidad: item.cantidad + 1 }
            : item
        );
      }

      return [...actual, { ...producto, cantidad: 1 }];
    });

    mostrarNotificacion(`¡${producto.nombre} se agregó a tu carrito!`);
  }

  function cambiarCantidad(id, cambio) {
    const producto = carrito.find((item) => item.id === id);
    if (!producto) return;

    if (producto.cantidad + cambio <= 0) {
      mostrarNotificacion(
        `¡${producto.nombre} se eliminó de tu carrito!`,
        "danger"
      );
    }

    setCarrito((actual) =>
      actual
        .map((item) =>
          item.id === id
            ? { ...item, cantidad: item.cantidad + cambio }
            : item
        )
        .filter((item) => item.cantidad > 0)
    );
  }

  function eliminarProductoCarrito(id) {
    const producto = carrito.find((item) => item.id === id);

    setCarrito((actual) => actual.filter((item) => item.id !== id));

    if (producto) {
      mostrarNotificacion(
        `¡${producto.nombre} se eliminó de tu carrito!`,
        "danger"
      );
    }
  }

  function mostrarPagina() {
    switch (pagina) {
      case "Productos":
        return (
          <Productos
            productos={productos}
            categorias={categorias}
            agregarAlCarrito={agregarAlCarrito}
          />
        );

      case "Servicios":
        return <Servicios />;

      case "Nosotros":
        return <Nosotros />;

      case "Contacto":
        return <Contacto />;

      case "Carrito":
        return (
          <Carrito
            carrito={carrito}
            cambiarCantidad={cambiarCantidad}
            eliminarProducto={eliminarProductoCarrito}
          />
        );

      case "Acceso":
        return (
          <AccesoCuenta
            iniciarSesion={iniciarSesion}
            cambiarPagina={setPagina}
            mostrarNotificacion={mostrarNotificacion}
          />
        );

      case "MiCuenta":
        return sesion ? (
          <MiCuenta sesion={sesion} cerrarSesion={cerrarSesion} />
        ) : (
          <AccesoCuenta
            iniciarSesion={iniciarSesion}
            cambiarPagina={setPagina}
            mostrarNotificacion={mostrarNotificacion}
          />
        );

      case "Administracion":
        return administrador ? (
          <PanelAdmin
            administrador={administrador}
            cerrarSesion={cerrarSesion}
            mostrarNotificacion={mostrarNotificacion}
            actualizarTienda={cargarTienda}
          />
        ) : (
          <AccesoCuenta
            iniciarSesion={iniciarSesion}
            cambiarPagina={setPagina}
            mostrarNotificacion={mostrarNotificacion}
          />
        );

      default:
        return <Inicio cambiarPagina={setPagina} />;
    }
  }

  return (
    <>
      <Navbar
        cantidadCarrito={carrito.reduce(
          (total, item) => total + item.cantidad,
          0
        )}
        cambiarPagina={setPagina}
        sesion={sesion}
      />

      <Notificacion
        notificacion={notificacion}
        cerrar={() => setNotificacion(null)}
      />

      <main>{mostrarPagina()}</main>
      <Footer />
    </>
  );
}

export default App;
