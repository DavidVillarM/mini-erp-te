// ⚠️ Cambiá esta URL por la del Mini ERP real
const API_BASE_URL = "https://tu-mini-erp.com/api"; // <-- EDITAR

// Helpers de UI
const $ = (id) => document.getElementById(id);

function show(element) {
  element.classList.remove("hidden");
}
function hide(element) {
  element.classList.add("hidden");
}

// Guardar y leer sesión
function saveSession(token, user) {
  localStorage.setItem("token", token);
  localStorage.setItem("user", JSON.stringify(user));
}

function clearSession() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
}

function getSession() {
  const token = localStorage.getItem("token");
  const userStr = localStorage.getItem("user");
  if (!token || !userStr) return null;
  try {
    const user = JSON.parse(userStr);
    return { token, user };
  } catch {
    return null;
  }
}

// Llamada de login contra Mini ERP
async function loginRequest(email, password) {
  const response = await fetch(`${API_BASE_URL}/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email, password }),
  });

  if (!response.ok) {
    const errorText = await response.text().catch(() => "");
    throw new Error(
      `Error de login (${response.status}): ${errorText || "Credenciales inválidas"}`
    );
  }

  // Ajustar a la respuesta real de la API: { token, user }
  const data = await response.json();
  return {
    token: data.token,
    user: data.user || { email },
  };
}

// Llamada para obtener productos
async function fetchProducts(token) {
  const response = await fetch(`${API_BASE_URL}/products`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    const errorText = await response.text().catch(() => "");
    throw new Error(
      `Error al obtener productos (${response.status}): ${errorText || "Revisa el token o la URL"}`
    );
  }

  // Ajustar a la respuesta real -> asumo un array de objetos { id, name, price }
  const data = await response.json();
  return data;
}

// DOMContentLoaded
document.addEventListener("DOMContentLoaded", () => {
  const loginForm = $("login-form");
  const loginMessage = $("login-message");
  const userSection = $("user-section");
  const productsSection = $("products-section");
  const productsMessage = $("products-message");
  const productsTbody = $("products-tbody");
  const userEmailSpan = $("user-email");
  const userTokenSpan = $("user-token");
  const logoutBtn = $("logout-btn");
  const loadProductsBtn = $("load-products-btn");

  // Si ya hay sesión en localStorage, mostrar datos
  const session = getSession();
  if (session) {
    show(userSection);
    show(productsSection);
    userEmailSpan.textContent = session.user.email || "(sin email)";
    userTokenSpan.textContent = session.token.substring(0, 15) + "...";
  }

  // Manejo de submit de login
  loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    loginMessage.textContent = "";
    loginMessage.className = "message";

    const email = $("email").value.trim();
    const password = $("password").value.trim();

    if (!email || !password) {
      loginMessage.textContent = "Completa email y password.";
      loginMessage.classList.add("error");
      return;
    }

    loginMessage.textContent = "Autenticando...";
    try {
      const { token, user } = await loginRequest(email, password);
      saveSession(token, user);

      loginMessage.textContent = "Login exitoso.";
      loginMessage.classList.add("success");

      userEmailSpan.textContent = user.email || email;
      userTokenSpan.textContent = token.substring(0, 15) + "...";

      show(userSection);
      show(productsSection);
    } catch (err) {
      console.error(err);
      loginMessage.textContent = err.message;
      loginMessage.classList.add("error");
      clearSession();
      hide(userSection);
      hide(productsSection);
    }
  });

  // Logout
  logoutBtn.addEventListener("click", () => {
    clearSession();
    hide(userSection);
    hide(productsSection);
    loginMessage.textContent = "Sesión cerrada.";
    loginMessage.className = "message success";
  });

  // Cargar productos
  loadProductsBtn.addEventListener("click", async () => {
    productsMessage.textContent = "Cargando productos...";
    productsMessage.className = "message";

    const currentSession = getSession();
    if (!currentSession) {
      productsMessage.textContent = "Primero inicia sesión.";
      productsMessage.classList.add("error");
      return;
    }

    try {
      const products = await fetchProducts(currentSession.token);
      productsMessage.textContent = `Productos cargados: ${products.length}`;
      productsMessage.classList.add("success");

      // Rellenar tabla
      productsTbody.innerHTML = "";
      if (products.length === 0) {
        productsTbody.innerHTML =
          '<tr><td colspan="3" style="text-align:center;color:#777;">Sin productos.</td></tr>';
        return;
      }

      for (const product of products) {
        const tr = document.createElement("tr");
        const idTd = document.createElement("td");
        const nameTd = document.createElement("td");
        const priceTd = document.createElement("td");

        idTd.textContent = product.id;
        nameTd.textContent = product.name || product.nombre || "(sin nombre)";
        priceTd.textContent = product.price ?? product.precio ?? "-";

        tr.appendChild(idTd);
        tr.appendChild(nameTd);
        tr.appendChild(priceTd);
        productsTbody.appendChild(tr);
      }
    } catch (err) {
      console.error(err);
      productsMessage.textContent = err.message;
      productsMessage.classList.add("error");
    }
  });
});
