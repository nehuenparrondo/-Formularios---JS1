const STORAGE_KEY_USUARIOS = "tp_usuarios_formularios_arrays";
const STORAGE_KEY_HERRAMIENTAS = "tp_herramientas_formularios_arrays";
const STORAGE_KEY_PERSONAS = "tp_personas_formularios_arrays";
const STORAGE_KEY_TEMA = "tp_tema_visual";

const DRAFT_USUARIO = "tp_borrador_usuario";
const DRAFT_HERRAMIENTA = "tp_borrador_herramienta";
const DRAFT_PERSONA = "tp_borrador_persona";

const usuarios = leerStorage(STORAGE_KEY_USUARIOS, []);
const herramientas = leerStorage(STORAGE_KEY_HERRAMIENTAS, []);
let personas = leerStorage(STORAGE_KEY_PERSONAS, []);

const textoValido = /^[A-Za-zÁÉÍÓÚáéíóúÑñ\s]+$/;
const textoLibreValido = /^[A-Za-z0-9ÁÉÍÓÚáéíóúÑñ\s-]+$/;
const telefonoValido = /^[0-9+\-\s]{6,20}$/;
const emailValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const EDAD_MAXIMA = 110;

const preciosHerramienta = {
  Martillo: {
    precio: 28000,
    referencia: "Mercado Libre Argentina: martillo carpintero"
  },
  Taladro: {
    precio: 60000,
    referencia: "Mercado Libre Argentina: taladro eléctrico"
  },
  Destornillador: {
    precio: 14000,
    referencia: "Mercado Libre Argentina: destornillador / atornillador"
  },
  "Llave francesa": {
    precio: 9000,
    referencia: "Mercado Libre Argentina: llave francesa 8 pulgadas"
  },
  Sierra: {
    precio: 18000,
    referencia: "Mercado Libre Argentina: arco sierra manual 300 mm"
  },
  Pinza: {
    precio: 15000,
    referencia: "Mercado Libre Argentina: pinza universal 8 pulgadas"
  },
  Amoladora: {
    precio: 60000,
    referencia: "Mercado Libre Argentina: amoladora angular 115 mm"
  },
  Metro: {
    precio: 6000,
    referencia: "Mercado Libre Argentina: cinta métrica 5 m"
  }
};

const multiplicadorCategoria = {
  Manual: 1,
  Eléctrica: 1.25,
  Medición: 1.1,
  Corte: 1.18,
  Sujeción: 1.05
};

const multiplicadorMarca = {
  Stanley: 1.2,
  Bosch: 1.35,
  Makita: 1.4,
  Tramontina: 1.15,
  "Black+Decker": 1.25,
  Genérica: 0.85
};

function obtener(id) {
  return document.getElementById(id);
}

function leerStorage(clave, valorInicial) {
  try {
    const datos = localStorage.getItem(clave);
    return datos ? JSON.parse(datos) : valorInicial;
  } catch {
    return valorInicial;
  }
}

function guardarStorage(clave, valor) {
  localStorage.setItem(clave, JSON.stringify(valor));
}

function escapar(valor) {
  return String(valor)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function formatearPesos(valor) {
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0
  }).format(valor);
}

function limpiarCampo(campo) {
  campo.classList.remove("is-invalid");
  const feedback = campo.parentElement.querySelector(".invalid-feedback");

  if (feedback) {
    feedback.textContent = "";
  }
}

function marcarError(campo, mensaje) {
  campo.classList.add("is-invalid");
  const feedback = campo.parentElement.querySelector(".invalid-feedback");

  if (feedback) {
    feedback.textContent = mensaje;
  }
}

function mostrarMensaje(elemento, texto, tipo) {
  elemento.textContent = texto;
  elemento.className = `message-box message-${tipo}`;
  obtener("estadoGeneral").textContent = texto;
}

function configurarTema() {
  const boton = obtener("themeToggle");
  const texto = obtener("themeToggleText");
  const temaGuardado = localStorage.getItem(STORAGE_KEY_TEMA) || "light";

  function aplicarTema(tema) {
    const oscuro = tema === "dark";
    document.documentElement.dataset.theme = tema;
    boton.setAttribute("aria-pressed", String(oscuro));
    texto.textContent = oscuro ? "Modo claro" : "Modo oscuro";
    localStorage.setItem(STORAGE_KEY_TEMA, tema);
  }

  boton.addEventListener("click", () => {
    const temaActual = document.documentElement.dataset.theme === "dark" ? "dark" : "light";
    aplicarTema(temaActual === "dark" ? "light" : "dark");
  });

  aplicarTema(temaGuardado === "dark" ? "dark" : "light");
}

function validarTexto(campo, nombreCampo) {
  const valor = campo.value.trim();
  limpiarCampo(campo);

  if (valor === "") {
    marcarError(campo, `${nombreCampo} es obligatorio.`);
    return null;
  }

  if (!textoValido.test(valor)) {
    marcarError(campo, `${nombreCampo} debe contener solo texto.`);
    return null;
  }

  return valor;
}

function validarTextoLibre(campo, nombreCampo) {
  const valor = campo.value.trim();
  limpiarCampo(campo);

  if (valor === "") {
    marcarError(campo, `${nombreCampo} es obligatorio.`);
    return null;
  }

  if (!textoLibreValido.test(valor)) {
    marcarError(campo, `${nombreCampo} contiene caracteres inválidos.`);
    return null;
  }

  return valor;
}

function validarNumero(campo, nombreCampo, minimo, maximo = Infinity, permiteDecimales = false) {
  const valor = campo.value.trim();
  limpiarCampo(campo);

  if (valor === "") {
    marcarError(campo, `${nombreCampo} es obligatorio.`);
    return null;
  }

  const formatoValido = permiteDecimales ? /^[0-9]+([.,][0-9]{1,2})?$/.test(valor) : /^[0-9]+$/.test(valor);

  if (!formatoValido) {
    marcarError(campo, `${nombreCampo} debe contener solo números válidos.`);
    return null;
  }

  const numero = Number(valor.replace(",", "."));
  if (!Number.isFinite(numero) || numero < minimo || numero > maximo) {
    marcarError(campo, `${nombreCampo} debe ser un número válido.`);
    return null;
  }

  return numero;
}

function validarSeleccion(campo, nombreCampo) {
  limpiarCampo(campo);

  if (campo.value === "") {
    marcarError(campo, `Seleccioná ${nombreCampo}.`);
    return null;
  }

  return campo.value;
}

function calcularEdad(fechaNacimiento) {
  const hoy = new Date();
  let edad = hoy.getFullYear() - fechaNacimiento.getFullYear();
  const mesActual = hoy.getMonth();
  const diaActual = hoy.getDate();
  const mesNacimiento = fechaNacimiento.getMonth();
  const diaNacimiento = fechaNacimiento.getDate();

  if (mesActual < mesNacimiento || (mesActual === mesNacimiento && diaActual < diaNacimiento)) {
    edad -= 1;
  }

  return edad;
}

function validarNacimiento(campo) {
  const valor = campo.value;
  limpiarCampo(campo);

  if (valor === "") {
    marcarError(campo, "La fecha de nacimiento es obligatoria.");
    return null;
  }

  const fecha = new Date(`${valor}T00:00:00`);
  const hoy = new Date();

  if (Number.isNaN(fecha.getTime()) || fecha > hoy) {
    marcarError(campo, "La fecha de nacimiento no puede ser futura.");
    return null;
  }

  const edad = calcularEdad(fecha);

  if (edad < 0 || edad > EDAD_MAXIMA) {
    marcarError(campo, `La edad calculada debe estar entre 0 y ${EDAD_MAXIMA} años.`);
    return null;
  }

  return {
    fecha: valor,
    edad
  };
}

function validarEmail(campo) {
  const valor = campo.value.trim();
  limpiarCampo(campo);

  if (valor === "") {
    marcarError(campo, "El mail es obligatorio.");
    return null;
  }

  if (!emailValido.test(valor)) {
    marcarError(campo, "Ingresá un mail válido.");
    return null;
  }

  return valor;
}

function validarTelefono(campo) {
  const valor = campo.value.trim();
  limpiarCampo(campo);

  if (valor === "") {
    marcarError(campo, "El teléfono es obligatorio.");
    return null;
  }

  if (!telefonoValido.test(valor)) {
    marcarError(campo, "Ingresá un teléfono válido.");
    return null;
  }

  return valor;
}

function guardarBorrador(formulario, clave) {
  const datos = {};

  Array.from(formulario.elements).forEach((campo) => {
    if (campo.name) {
      datos[campo.name] = campo.value;
    }
  });

  guardarStorage(clave, datos);
}

function restaurarBorrador(formulario, clave) {
  const datos = leerStorage(clave, {});

  Array.from(formulario.elements).forEach((campo) => {
    if (campo.name && Object.prototype.hasOwnProperty.call(datos, campo.name)) {
      campo.value = datos[campo.name];
    }
  });
}

function recordarFormulario(formulario, clave) {
  restaurarBorrador(formulario, clave);

  formulario.addEventListener("input", () => guardarBorrador(formulario, clave));
  formulario.addEventListener("change", () => guardarBorrador(formulario, clave));
}

function configurarCampoNumerico(campo, permiteDecimales = false) {
  campo.addEventListener("keydown", (evento) => {
    const teclasPermitidas = [
      "Backspace",
      "Delete",
      "Tab",
      "ArrowLeft",
      "ArrowRight",
      "Home",
      "End"
    ];

    if (teclasPermitidas.includes(evento.key) || evento.ctrlKey || evento.metaKey) {
      return;
    }

    const esDigito = /^[0-9]$/.test(evento.key);
    const esDecimal = permiteDecimales && (evento.key === "." || evento.key === ",");

    if (!esDigito && !esDecimal) {
      evento.preventDefault();
    }

    if (esDecimal && /[.,]/.test(campo.value)) {
      evento.preventDefault();
    }
  });

  campo.addEventListener("input", () => {
    const patron = permiteDecimales ? /[^0-9.,]/g : /[^0-9]/g;
    campo.value = campo.value.replace(patron, "");

    if (permiteDecimales) {
      const partes = campo.value.split(/[.,]/);
      if (partes.length > 2) {
        campo.value = `${partes[0]}.${partes.slice(1).join("")}`;
      }
    }
  });
}

function configurarCamposNumericos() {
  configurarCampoNumerico(obtener("herramientaCantidad"));
  configurarCampoNumerico(obtener("personaDocumento"));
  configurarCampoNumerico(obtener("personaCantidadHijos"));
}

function calcularDetallePrecioHerramienta(form) {
  const nombre = form.elements.nombre.value;
  const categoria = form.elements.categoria.value;
  const marca = form.elements.marca.value;
  const cantidad = Number(form.elements.cantidad.value);
  const referencia = preciosHerramienta[nombre];

  if (
    !referencia ||
    !multiplicadorCategoria[categoria] ||
    !multiplicadorMarca[marca] ||
    !Number.isInteger(cantidad) ||
    cantidad < 1
  ) {
    return null;
  }

  const precioUnitario = referencia.precio * multiplicadorCategoria[categoria] * multiplicadorMarca[marca];
  const precioTotal = precioUnitario * cantidad;

  return {
    precioUnitario: Number(precioUnitario.toFixed(2)),
    precioTotal: Number(precioTotal.toFixed(2)),
    referencia: referencia.referencia
  };
}

function calcularPrecioHerramienta(form) {
  const detalle = calcularDetallePrecioHerramienta(form);
  return detalle ? detalle.precioTotal : null;
}

function obtenerPrecioUnitarioGuardado(herramienta) {
  const precioUnitario = Number(herramienta.precioUnitario);

  if (Number.isFinite(precioUnitario) && precioUnitario > 0) {
    return precioUnitario;
  }

  const precioTotal = Number(herramienta.precio);
  const cantidad = Number(herramienta.cantidad);

  if (Number.isFinite(precioTotal) && Number.isFinite(cantidad) && cantidad > 0) {
    return precioTotal / cantidad;
  }

  return precioTotal;
}

function actualizarPrecioHerramienta(form) {
  const precio = calcularPrecioHerramienta(form);
  const campoPrecio = form.elements.precio;
  campoPrecio.value = precio === null ? "" : formatearPesos(precio);
  guardarBorrador(form, DRAFT_HERRAMIENTA);
}

function configurarPuertoActivo() {
  const puntosPorPuerto = {
    3020: "1",
    3021: "2",
    3022: "3"
  };
  const puntoActivo = puntosPorPuerto[window.location.port];
  const tarjetas = document.querySelectorAll("[data-point]");
  const links = document.querySelectorAll(".tp-nav a");

  links.forEach((link) => {
    const activo = link.href.includes(`:${window.location.port}`);
    link.classList.toggle("active", activo);
  });

  if (!puntoActivo) {
    obtener("estadoGeneral").textContent = "Vista general del TP";
    return;
  }

  tarjetas.forEach((tarjeta) => {
    tarjeta.hidden = tarjeta.dataset.point !== puntoActivo;
    tarjeta.classList.toggle("tp-card-wide", tarjeta.dataset.point === puntoActivo);
  });

  obtener("estadoGeneral").textContent = `Mostrando punto ${puntoActivo}`;
  document.title = `Punto ${puntoActivo} - TP Formularios y Arrays`;
}

function renderUsuarios() {
  const tabla = obtener("tablaUsuarios");
  tabla.innerHTML = "";

  if (usuarios.length === 0) {
    tabla.innerHTML = '<tr><td colspan="4" class="empty-row">Todavía no hay usuarios cargados.</td></tr>';
    return;
  }

  usuarios.forEach((usuario) => {
    const fila = document.createElement("tr");
    fila.innerHTML = `
      <td>${escapar(usuario.nombre)}</td>
      <td>${escapar(usuario.apellido)}</td>
      <td>${escapar(usuario.nacimiento || "No registrado")}</td>
      <td>${escapar(usuario.edad)}</td>
    `;
    tabla.appendChild(fila);
  });
}

function configurarUsuarios() {
  const form = obtener("formUsuario");
  const mensaje = obtener("mensajeUsuario");

  recordarFormulario(form, DRAFT_USUARIO);

  form.addEventListener("submit", (evento) => {
    evento.preventDefault();

    const nombre = validarTexto(obtener("usuarioNombre"), "Nombre");
    const apellido = validarTexto(form.elements.apellido, "Apellido");
    const datosFormulario = new FormData(form);
    const nacimiento = validarNacimiento(form.elements.nacimiento);

    obtener("lecturaUno").textContent = nombre || "sin datos";
    obtener("lecturaDos").textContent = apellido || "sin datos";
    obtener("lecturaTres").textContent = datosFormulario.get("nacimiento") || "sin datos";

    if (nombre === null || apellido === null || nacimiento === null) {
      mostrarMensaje(mensaje, "No se guardó el usuario: revisá los campos marcados.", "error");
      return;
    }

    usuarios.push({ nombre, apellido, nacimiento: nacimiento.fecha, edad: nacimiento.edad });
    guardarStorage(STORAGE_KEY_USUARIOS, usuarios);
    guardarBorrador(form, DRAFT_USUARIO);
    renderUsuarios();
    mostrarMensaje(mensaje, "Usuario cargado correctamente sin recargar la página.", "ok");
  });

  renderUsuarios();
}

function leerHerramienta(form) {
  const detallePrecio = calcularDetallePrecioHerramienta(form);
  const precioEstimado = detallePrecio ? detallePrecio.precioTotal : null;
  limpiarCampo(form.elements.precio);

  if (precioEstimado === null) {
    marcarError(form.elements.precio, "Elegí herramienta, categoría, marca y cantidad para calcular el precio.");
  }

  const herramienta = {
    nombre: validarSeleccion(form.elements.nombre, "herramienta"),
    categoria: validarSeleccion(form.elements.categoria, "categoría"),
    marca: validarSeleccion(form.elements.marca, "marca"),
    cantidad: validarNumero(form.elements.cantidad, "Cantidad", 1),
    precio: precioEstimado,
    precioUnitario: detallePrecio ? detallePrecio.precioUnitario : null,
    precioReferencia: detallePrecio ? detallePrecio.referencia : null,
    proveedor: validarTexto(form.elements.proveedor, "Proveedor"),
    codigo: validarTextoLibre(form.elements.codigo, "Código"),
    ubicacion: validarTextoLibre(form.elements.ubicacion, "Ubicación")
  };

  return Object.values(herramienta).every((valor) => valor !== null) ? herramienta : null;
}

function guardarHerramienta(herramienta, metodo) {
  if (metodo === "unshift") {
    herramientas.unshift(herramienta);
    return "unshift() agregó la herramienta al inicio del array.";
  }

  if (metodo === "splice") {
    const posicion = herramientas.length >= 1 ? 1 : 0;
    herramientas.splice(posicion, 0, herramienta);
    return `splice() insertó la herramienta en la posición ${posicion}.`;
  }

  herramientas.push(herramienta);
  return "push() agregó la herramienta al final del array.";
}

function renderHerramientas() {
  const lista = obtener("listaHerramientas");
  lista.innerHTML = "";

  if (herramientas.length === 0) {
    lista.innerHTML = '<p class="empty-box">Todavía no hay herramientas cargadas.</p>';
    return;
  }

  herramientas.forEach((herramienta, indice) => {
    const card = document.createElement("div");
    const precioUnitario = obtenerPrecioUnitarioGuardado(herramienta);
    card.className = "item-card";
    card.innerHTML = `
      <div class="item-top">
        <strong>${indice + 1}. ${escapar(herramienta.nombre)}</strong>
        <span>${formatearPesos(Number(herramienta.precio))}</span>
      </div>
      <p>${escapar(herramienta.categoria)} · ${escapar(herramienta.marca)}</p>
      <p>Unitario estimado: ${formatearPesos(precioUnitario)}</p>
      <p>Referencia: ${escapar(herramienta.precioReferencia || "Mercado Libre Argentina")}</p>
      <p>Cantidad: ${escapar(herramienta.cantidad)} · Código: ${escapar(herramienta.codigo)}</p>
      <p>Proveedor: ${escapar(herramienta.proveedor)}</p>
      <p>Ubicación: ${escapar(herramienta.ubicacion)}</p>
    `;
    lista.appendChild(card);
  });
}

function configurarHerramientas() {
  const form = obtener("formHerramienta");
  const mensaje = obtener("mensajeHerramienta");

  recordarFormulario(form, DRAFT_HERRAMIENTA);
  actualizarPrecioHerramienta(form);

  ["nombre", "categoria", "marca", "cantidad"].forEach((campo) => {
    form.elements[campo].addEventListener("input", () => actualizarPrecioHerramienta(form));
    form.elements[campo].addEventListener("change", () => actualizarPrecioHerramienta(form));
  });

  form.addEventListener("submit", (evento) => {
    evento.preventDefault();

    const herramienta = leerHerramienta(form);

    if (herramienta === null) {
      mostrarMensaje(mensaje, "No se guardó la herramienta: revisá los campos marcados.", "error");
      return;
    }

    const metodoUsado = guardarHerramienta(herramienta, form.elements.metodo.value);
    guardarStorage(STORAGE_KEY_HERRAMIENTAS, herramientas);
    guardarBorrador(form, DRAFT_HERRAMIENTA);
    renderHerramientas();
    mostrarMensaje(mensaje, metodoUsado, "ok");
  });

  renderHerramientas();
}

function leerPersona(form) {
  const tieneHijos = validarSeleccion(form.elements.tieneHijos, "si tiene hijos");
  const cantidadHijos =
    tieneHijos === "Si" ? validarNumero(form.elements.cantidadHijos, "Cantidad de hijos", 1) : 0;
  const nacimiento = validarNacimiento(form.elements.nacimiento);

  const persona = {
    nombre: validarTexto(form.elements.nombre, "Nombre"),
    apellido: validarTexto(form.elements.apellido, "Apellido"),
    edad: nacimiento ? nacimiento.edad : null,
    nacimiento: nacimiento ? nacimiento.fecha : null,
    sexo: validarSeleccion(form.elements.sexo, "sexo"),
    documento: validarNumero(form.elements.documento, "Documento", 1),
    estadoCivil: validarSeleccion(form.elements.estadoCivil, "estado civil"),
    nacionalidad: validarTexto(form.elements.nacionalidad, "Nacionalidad"),
    telefono: validarTelefono(form.elements.telefono),
    mail: validarEmail(form.elements.mail),
    tieneHijos,
    cantidadHijos
  };

  return Object.values(persona).every((valor) => valor !== null) ? persona : null;
}

function renderPersonas() {
  const lista = obtener("listaPersonas");
  const tabla = obtener("tablaPersonas");
  lista.innerHTML = "";
  tabla.innerHTML = "";

  if (personas.length === 0) {
    lista.innerHTML = '<li class="list-group-item empty-row">Todavía no hay personas.</li>';
    tabla.innerHTML = '<tr><td colspan="5" class="empty-row">Sin registros guardados.</td></tr>';
    return;
  }

  personas.forEach((persona) => {
    const item = document.createElement("li");
    item.className = "list-group-item";
    item.textContent = `${persona.nombre} ${persona.apellido}`;
    lista.appendChild(item);

    const fila = document.createElement("tr");
    fila.innerHTML = `
      <td>${escapar(persona.nombre)} ${escapar(persona.apellido)}</td>
      <td>${escapar(persona.edad)}</td>
      <td>${escapar(persona.documento)}</td>
      <td>${escapar(persona.mail)}</td>
      <td>${persona.tieneHijos === "Si" ? escapar(persona.cantidadHijos) : "No"}</td>
    `;
    tabla.appendChild(fila);
  });
}

function configurarPersonas() {
  const form = obtener("formPersona");
  const mensaje = obtener("mensajePersona");
  const tieneHijos = obtener("personaTieneHijos");
  const grupoCantidad = obtener("grupoCantidadHijos");
  const cantidadHijos = obtener("personaCantidadHijos");

  recordarFormulario(form, DRAFT_PERSONA);
  grupoCantidad.classList.toggle("d-none", tieneHijos.value !== "Si");

  tieneHijos.addEventListener("change", () => {
    const mostrarCantidad = tieneHijos.value === "Si";
    grupoCantidad.classList.toggle("d-none", !mostrarCantidad);
    cantidadHijos.required = mostrarCantidad;

    if (!mostrarCantidad) {
      cantidadHijos.value = "";
      limpiarCampo(cantidadHijos);
      guardarBorrador(form, DRAFT_PERSONA);
    }
  });

  form.addEventListener("submit", (evento) => {
    evento.preventDefault();

    const persona = leerPersona(form);

    if (persona === null) {
      mostrarMensaje(mensaje, "No se guardó la persona: revisá los campos marcados.", "error");
      return;
    }

    personas.push(persona);
    guardarStorage(STORAGE_KEY_PERSONAS, personas);
    guardarBorrador(form, DRAFT_PERSONA);
    renderPersonas();
    mostrarMensaje(mensaje, "Persona guardada correctamente en localStorage.", "ok");
  });

  renderPersonas();
}

configurarTema();
configurarPuertoActivo();
configurarCamposNumericos();
configurarUsuarios();
configurarHerramientas();
configurarPersonas();
