const inputMonto = document.getElementById("monto");
const selectMoneda = document.getElementById("moneda");
const btnConvertir = document.getElementById("convertirBtn");
const resultado = document.getElementById("resultado");
const errorMsg = document.getElementById("error");
const canvas = document.getElementById("grafico");

let chart;

async function getMonedas() {
  try {
    const res = await fetch("https://mindicador.cl/api");
    if (!res.ok) throw new Error("Error al obtener datos");
    return await res.json();
  } catch (error) {
    mostrarError(error.message);
    throw error;
  }
}

async function getHistorico(moneda) {
  try {
    const res = await fetch(`https://mindicador.cl/api/${moneda}`);
    if (!res.ok) throw new Error("No se pudo obtener el historial");
    const data = await res.json();
    return data.serie.slice(0, 10); // últimos 10 días
  } catch (error) {
    mostrarError(error.message);
    throw error;
  }
}

function mostrarError(msg) {
  errorMsg.textContent = msg;
}

function limpiarError() {
  errorMsg.textContent = "";
}

function renderGrafico(serie) {
  const labels = serie.map((d) => d.fecha.substring(0, 10)).reverse();
  const valores = serie.map((d) => d.valor).reverse();

  if (chart) chart.destroy();

  chart = new Chart(canvas, {
    type: "line",
    data: {
      labels,
      datasets: [
        {
          label: "Historial últimos 10 días",
          data: valores,
          borderWidth: 2,
        },
      ],
    },
  });
}

btnConvertir.addEventListener("click", async () => {
  limpiarError();

  const monto = Number(inputMonto.value);
  const moneda = selectMoneda.value;

  if (!monto || monto <= 0) {
    mostrarError("Ingrese un monto válido.");
    return;
  }

  if (!moneda) {
    mostrarError("Seleccione una moneda.");
    return;
  }

  try {
    const valores = await getMonedas();
    let valorMoneda = valores[moneda].valor;

    let conversion = monto / valorMoneda;
    resultado.textContent = `Resultado: ${conversion.toFixed(
      2
    )} ${moneda.toUpperCase()}`;

    const historial = await getHistorico(moneda);
    renderGrafico(historial);
  } catch (error) {
    mostrarError("Ocurrió un error en la conversión.");
  }
});
