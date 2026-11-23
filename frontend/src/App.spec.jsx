
import { act } from "react";
import { createRoot } from "react-dom/client";
import App, {
  formatoPrecio,
  normalizarProducto,
  leerRespuesta
} from "./App.jsx";

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

describe("formatoPrecio", () => {
  it("debe mostrar el precio en pesos chilenos", () => {
    expect(formatoPrecio(18990)).toContain("18.990");
  });

  it("debe manejar un precio igual a cero", () => {
    expect(formatoPrecio(0)).toContain("0");
  });

  it("debe convertir un precio de texto a número", () => {
    expect(formatoPrecio("14990")).toContain("14.990");
  });
});

describe("normalizarProducto", () => {
  it("debe convertir el precio a número y obtener la categoría", () => {
    const producto = normalizarProducto({
      nombre: "Alimento para perros",
      precio: "18990",
      categoria: { id: 1, nombre: "Perros" }
    });

    expect(producto.precio).toBe(18990);
    expect(producto.categoria).toBe("Perros");
    expect(producto.categoriaId).toBe(1);
  });

  it("debe aceptar una categoría escrita como texto", () => {
    const producto = normalizarProducto({
      nombre: "Alimento para gatos",
      precio: "14990",
      categoria: "Gatos"
    });

    expect(producto.categoria).toBe("Gatos");
    expect(producto.precio).toBe(14990);
  });

  it("debe utilizar Sin categoría cuando no existe categoría", () => {
    const producto = normalizarProducto({
      nombre: "Producto de prueba",
      precio: 5000
    });

    expect(producto.categoria).toBe("Sin categoría");
  });

  it("debe asignar una imagen según la categoría", () => {
    const producto = normalizarProducto({
      nombre: "Alimento para perros",
      precio: 18990,
      categoria: "Perros"
    });

    expect(producto.imagen).toContain("images.unsplash.com");
    expect(producto.imagen).toContain("1589924691995");
  });

  it("debe utilizar una imagen predeterminada para categorías desconocidas", () => {
    const producto = normalizarProducto({
      nombre: "Producto especial",
      precio: 5000,
      categoria: "Otros"
    });

    expect(producto.imagen).toContain("1545249390");
  });
});

describe("leerRespuesta", () => {
  it("debe leer correctamente una respuesta JSON", async () => {
    const respuesta = new Response(
      JSON.stringify({ id: 1, nombre: "Producto" }),
      {
        status: 200,
        headers: { "Content-Type": "application/json" }
      }
    );

    const resultado = await leerRespuesta(respuesta);

    expect(resultado.id).toBe(1);
    expect(resultado.nombre).toBe("Producto");
  });

  it("debe devolver null cuando la respuesta está vacía", async () => {
    const respuesta = new Response(null, { status: 204 });
    const resultado = await leerRespuesta(respuesta);

    expect(resultado).toBeNull();
  });

  it("debe mostrar el mensaje del servidor cuando ocurre un error", async () => {
    const respuesta = new Response(
      JSON.stringify({ mensaje: "No autorizado" }),
      {
        status: 403,
        headers: { "Content-Type": "application/json" }
      }
    );

    await expectAsync(
      leerRespuesta(respuesta)
    ).toBeRejectedWithError("No autorizado");
  });

  it("debe mostrar el error cuando el servidor devuelve texto", async () => {
    const respuesta = new Response("Error interno", {
      status: 500
    });

    await expectAsync(
      leerRespuesta(respuesta)
    ).toBeRejectedWithError("Error interno");
  });

  it("debe mostrar el código de error cuando el servidor no envía mensaje", async () => {
    const respuesta = new Response(null, {
      status: 503
    });

    await expectAsync(
      leerRespuesta(respuesta)
    ).toBeRejectedWithError("Error del servidor (503)");
  });
});

describe("Aplicación FelixVet", () => {
  let contenedor;
  let raiz;

  const productosPrueba = [
    {
      id: 1,
      nombre: "Alimento para perros",
      descripcion: "Alimento de prueba",
      precio: 18990,
      stock: 5,
      categoria: {
        id: 1,
        nombre: "Perros"
      }
    },
    {
      id: 2,
      nombre: "Alimento para gatos",
      descripcion: "Alimento para gatos de prueba",
      precio: 14990,
      stock: 10,
      categoria: {
        id: 2,
        nombre: "Gatos"
      }
    }
  ];

  const categoriasPrueba = [
    { id: 1, nombre: "Perros" },
    { id: 2, nombre: "Gatos" }
  ];

  function respuestaJSON(datos, estado = 200) {
    return new Response(JSON.stringify(datos), {
      status: estado,
      headers: { "Content-Type": "application/json" }
    });
  }

  beforeEach(async () => {
    sessionStorage.clear();

    contenedor = document.createElement("div");
    document.body.appendChild(contenedor);

    spyOn(window, "fetch").and.callFake((url) => {
      const datos = String(url).includes("/api/productos")
        ? productosPrueba
        : categoriasPrueba;

      return Promise.resolve(respuestaJSON(datos));
    });

    raiz = createRoot(contenedor);

    await act(async () => {
      raiz.render(<App />);
    });
  });

  afterEach(async () => {
    await act(async () => {
      raiz.unmount();
    });

    contenedor.remove();
    sessionStorage.clear();
  });

  function buscarBoton(nombre) {
    return Array.from(
      contenedor.querySelectorAll("button")
    ).find((boton) => boton.textContent.trim() === nombre);
  }

  async function abrirProductos() {
    await act(async () => {
      buscarBoton("Productos").click();
    });
  }

async function renderizarConSesion(datos) {
  await act(async () => {
    raiz.unmount();
  });

  sessionStorage.setItem("felixvet_sesion", JSON.stringify(datos));

  raiz = createRoot(contenedor);

  await act(async () => {
    raiz.render(<App />);
  });

  const botonPanel = Array.from(
    contenedor.querySelectorAll("button")
  ).find(
    (boton) => boton.textContent.trim() === "Panel Admin"
  );

  if (botonPanel) {
    await act(async () => {
      botonPanel.click();
    });
  }
}
  it("debe mostrar la página de inicio y el pie de página", () => {
    expect(contenedor.textContent).toContain("FelixVet");
    expect(contenedor.textContent).toContain(
      "El bienestar de tu mascota comienza aquí"
    );
    expect(contenedor.textContent).toContain("Santiago, Chile");
  });

  it("debe cargar y mostrar los productos de la tienda", async () => {
    await abrirProductos();

    expect(contenedor.textContent).toContain(
      "Productos para tus mascotas"
    );
    expect(contenedor.textContent).toContain(
      "Alimento para perros"
    );
    expect(contenedor.textContent).toContain(
      "Alimento para gatos"
    );
    expect(window.fetch).toHaveBeenCalled();
  });

  it("debe permitir buscar productos por nombre", async () => {
    await abrirProductos();

    const buscador = contenedor.querySelector(
      'input[placeholder="Buscar un producto..."]'
    );

    await act(async () => {
      const setter = Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        "value"
      ).set;

      setter.call(buscador, "gatos");
      buscador.dispatchEvent(new Event("input", { bubbles: true }));
    });

    expect(contenedor.textContent).toContain("Alimento para gatos");
    expect(contenedor.textContent).not.toContain("Alimento para perros");
  });

  it("debe permitir filtrar productos por categoría", async () => {
    await abrirProductos();

    const selector = contenedor.querySelector("select");

    await act(async () => {
      selector.value = "Perros";
      selector.dispatchEvent(new Event("change", { bubbles: true }));
    });

    expect(contenedor.textContent).toContain("Alimento para perros");
    expect(contenedor.textContent).not.toContain("Alimento para gatos");
  });

  it("debe mostrar un mensaje cuando no encuentra productos", async () => {
    await abrirProductos();

    const buscador = contenedor.querySelector(
      'input[placeholder="Buscar un producto..."]'
    );

    await act(async () => {
      const setter = Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        "value"
      ).set;

      setter.call(buscador, "producto inexistente");
      buscador.dispatchEvent(new Event("input", { bubbles: true }));
    });

    expect(contenedor.textContent).toContain(
      "No encontramos productos."
    );
  });

  it("debe agregar un producto y actualizar el carrito", async () => {
    await abrirProductos();

    const botonAgregar = Array.from(
      contenedor.querySelectorAll("button")
    ).find((boton) =>
      boton.textContent.includes("Agregar al carrito")
    );

    await act(async () => {
      botonAgregar.click();
    });

    const botonCarrito = Array.from(
      contenedor.querySelectorAll("button")
    ).find((boton) => boton.textContent.includes("Carrito"));

    await act(async () => {
      botonCarrito.click();
    });

    expect(contenedor.textContent).toContain("Carrito de compras");
    expect(contenedor.textContent).toContain("Alimento para perros");
    expect(contenedor.textContent).toContain("18.990");
  });

  it("debe permitir aumentar y disminuir la cantidad del carrito", async () => {
    await abrirProductos();

    const botonAgregar = Array.from(
      contenedor.querySelectorAll("button")
    ).find((boton) =>
      boton.textContent.includes("Agregar al carrito")
    );

    await act(async () => {
      botonAgregar.click();
    });

    const botonCarrito = Array.from(
      contenedor.querySelectorAll("button")
    ).find((boton) => boton.textContent.includes("Carrito"));

    await act(async () => {
      botonCarrito.click();
    });

    const aumentar = contenedor.querySelector(
      '[aria-label="Aumentar cantidad de Alimento para perros"]'
    );

    await act(async () => {
      aumentar.click();
    });

    expect(contenedor.textContent).toContain("37.980");

    const disminuir = contenedor.querySelector(
      '[aria-label="Disminuir cantidad de Alimento para perros"]'
    );

    await act(async () => {
      disminuir.click();
    });

    expect(contenedor.textContent).toContain("18.990");
  });

  it("debe eliminar un producto del carrito", async () => {
    await abrirProductos();

    const botonAgregar = Array.from(
      contenedor.querySelectorAll("button")
    ).find((boton) =>
      boton.textContent.includes("Agregar al carrito")
    );

    await act(async () => {
      botonAgregar.click();
    });

    const botonCarrito = Array.from(
      contenedor.querySelectorAll("button")
    ).find((boton) => boton.textContent.includes("Carrito"));

    await act(async () => {
      botonCarrito.click();
    });

    const botonEliminar = Array.from(
      contenedor.querySelectorAll("button")
    ).find((boton) => boton.textContent.trim() === "Eliminar");

    await act(async () => {
      botonEliminar.click();
    });

    expect(contenedor.textContent).toContain("Tu carrito está vacío.");
    expect(contenedor.textContent).toContain(
      "Alimento para perros se eliminó de tu carrito"
    );
  });

  it("debe mostrar el carrito vacío cuando no hay productos", async () => {
    const botonCarrito = Array.from(
      contenedor.querySelectorAll("button")
    ).find((boton) => boton.textContent.includes("Carrito"));

    await act(async () => {
      botonCarrito.click();
    });

    expect(contenedor.textContent).toContain("Tu carrito está vacío.");
  });

  it("debe permitir navegar por los servicios y la sección nosotros", async () => {
    await act(async () => {
      buscarBoton("Servicios").click();
    });

    expect(contenedor.textContent).toContain("Nuestros servicios");

    await act(async () => {
      buscarBoton("Nosotros").click();
    });

    expect(contenedor.textContent).toContain("Conoce FelixVet");
  });

  it("debe mostrar el formulario de contacto", async () => {
    await act(async () => {
      buscarBoton("Contacto").click();
    });

    expect(contenedor.textContent).toContain("Contáctanos");
    expect(contenedor.textContent).toContain("Enviar mensaje");
  });

  it("debe validar los campos obligatorios del formulario de contacto", async () => {
    await act(async () => {
      buscarBoton("Contacto").click();
    });

    const formulario = contenedor.querySelector("form");

    expect(formulario.checkValidity()).toBe(false);

    const campos = formulario.querySelectorAll("input, textarea");

    campos[0].value = "Felix";
    campos[1].value = "felix@example.com";
    campos[2].value = "Consulta sobre mi mascota";

    expect(formulario.checkValidity()).toBe(true);
  });

  it("debe mostrar confirmación al enviar el formulario de contacto", async () => {
    await act(async () => {
      buscarBoton("Contacto").click();
    });

    const formulario = contenedor.querySelector("form");
    const campos = formulario.querySelectorAll("input, textarea");

    campos[0].value = "Felix";
    campos[1].value = "felix@example.com";
    campos[2].value = "Necesito información sobre sus servicios.";

    await act(async () => {
      formulario.requestSubmit();
    });

    expect(contenedor.textContent).toContain(
      "Tu mensaje fue enviado correctamente."
    );
  });

  it("debe permitir entrar al panel con una sesión de administrador", async () => {
    await renderizarConSesion({
      token: "token-admin-prueba",
      nombre: "Administrador de prueba",
      email: "admin@felixvet.cl",
      rol: "ADMIN"
    });

    expect(contenedor.textContent).toContain(
      "Panel de administrador"
    );

    expect(contenedor.textContent).toContain(
      "Administrar productos"
    );

    expect(contenedor.textContent).toContain(
      "Administrar categorías"
    );
  });

  it("debe permitir abrir la administración de categorías", async () => {
    await renderizarConSesion({
      token: "token-admin-prueba",
      nombre: "Administrador de prueba",
      email: "admin@felixvet.cl",
      rol: "ADMIN"
    });

    const botonCategorias = Array.from(
      contenedor.querySelectorAll("button")
    ).find((boton) => {
      const texto = boton.textContent.toLowerCase();
      return texto.includes("administrar") && texto.includes("categor");
    });

    expect(botonCategorias).toBeDefined();

    await act(async () => {
      botonCategorias.click();
    });

    expect(contenedor.textContent.toLowerCase()).toContain(
      "categorías registradas"
    );
  });

  it("debe permitir abrir la edición de un producto", async () => {
    await renderizarConSesion({
      token: "token-admin-prueba",
      nombre: "Administrador de prueba",
      email: "admin@felixvet.cl",
      rol: "ADMIN"
    });

    const botonesEditar = Array.from(
      contenedor.querySelectorAll("button")
    ).filter((boton) => boton.textContent.trim() === "Editar");

    expect(botonesEditar.length).toBeGreaterThan(0);

    await act(async () => {
      botonesEditar[0].click();
    });

    expect(contenedor.textContent).toContain("Editar producto");
    expect(contenedor.textContent).toContain("Guardar cambios");
  });
});
