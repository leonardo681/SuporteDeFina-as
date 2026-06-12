const form = document.getElementById("finance-form");
const resultsSection = document.getElementById("results-section");
const summaryContainer = document.getElementById("summary");
const chartElement = document.getElementById("chart");
const hoursTableBody = document.querySelector("#hours-table tbody");
const exportPdfButton = document.getElementById("export-pdf");

const COLORS = [
  "#4f75ff",
  "#f76372",
  "#ffb033",
  "#6bcf97",
  "#8f5df5",
  "#35c2ff",
  "#ff6fba",
  "#6f8cff",
  "#2f2f34",
  "#56d9c4",
  "#ff9f1a",
  "#7a91fa",
];

const categories = [
  { id: "domesticos", label: "Domésticos" },
  { id: "alimentacao", label: "Alimentação" },
  { id: "besteiras", label: "Besteiras" },
  { id: "transporte", label: "Transporte" },
  { id: "saude", label: "Saúde" },
  { id: "vestuario", label: "Vestuário" },
  { id: "assinaturas", label: "Assinaturas" },
  { id: "lazer", label: "Lazer" },
  { id: "educacao", label: "Educação" },
  { id: "dividas", label: "Dívidas" },
];

function formatMoney(value) {
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function formatHours(value) {
  return `${value.toFixed(2).replace('.', ',')} h`;
}

function createBarRow(label, amount, percentage, color) {
  const wrapper = document.createElement("div");
  wrapper.className = "bar-row";

  const labelEl = document.createElement("div");
  labelEl.className = "bar-label";
  labelEl.textContent = label;

  const track = document.createElement("div");
  track.className = "bar-track";

  const fill = document.createElement("div");
  fill.className = "bar-fill";
  fill.style.width = `${percentage}%`;
  fill.style.background = color;
  fill.textContent = `${percentage.toFixed(1).replace('.', ',')} %`;

  track.appendChild(fill);

  const valueEl = document.createElement("div");
  valueEl.className = "bar-value";
  valueEl.textContent = formatMoney(amount);

  wrapper.append(labelEl, track, valueEl);
  return wrapper;
}

function clearResults() {
  summaryContainer.innerHTML = "";
  chartElement.innerHTML = "";
  hoursTableBody.innerHTML = "";
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  clearResults();

  const salary = Number(document.getElementById("salary").value) || 0;
  const hours = Number(document.getElementById("hours").value) || 0;
  const dizimista = document.querySelector("input[name='dizimista']:checked").value === "sim";
  const investmentValue = Number(document.getElementById("investimentos").value) || 0;

  if (salary <= 0 || hours <= 0) {
    alert("Preencha o rendimento total e as horas trabalhadas corretamente.");
    return;
  }

  const hourlyWage = salary / hours;
  const categoryValues = [];

  categories.forEach((category) => {
    const rawValue = Number(document.getElementById(category.id).value) || 0;
    if (rawValue > 0) {
      categoryValues.push({ label: category.label, amount: rawValue });
    }
  });

  if (dizimista) {
    const titheValue = salary * 0.1;
    categoryValues.push({ label: "Dízimo", amount: titheValue });
  }

  if (investmentValue > 0) {
    categoryValues.push({ label: "Investimentos", amount: investmentValue });
  }

  const totalExpenses = categoryValues.reduce((sum, item) => sum + item.amount, 0);
  const remaining = salary - totalExpenses;

  const percentageExpenses = totalExpenses > 0 ? (totalExpenses / salary) * 100 : 0;
  const maxCategory = categoryValues.reduce((max, item) => Math.max(max, item.amount), 0);

  const summaryHtml = [];
  summaryHtml.push(`<p>Salário total: <strong>${formatMoney(salary)}</strong></p>`);
  summaryHtml.push(`<p>Ganho por hora: <strong>${formatMoney(hourlyWage)}</strong></p>`);
  summaryHtml.push(`<p>Total de gastos calculados: <strong>${formatMoney(totalExpenses)}</strong></p>`);
  summaryHtml.push(`<p>Percentual do rendimento usado: <strong>${percentageExpenses.toFixed(1).replace('.', ',')}%</strong></p>`);
  summaryHtml.push(`<p>Saldo restante: <strong>${formatMoney(remaining)}</strong></p>`);

  summaryContainer.innerHTML = summaryHtml.join("");

  if (categoryValues.length === 0) {
    chartElement.innerHTML = `<p>Preencha pelo menos uma categoria de gastos ou investimentos para exibir o gráfico.</p>`;
  } else {
    categoryValues.sort((a, b) => b.amount - a.amount);
    const maxAmount = Math.max(...categoryValues.map((item) => item.amount));

    categoryValues.forEach((item, index) => {
      const percentOfSalary = salary > 0 ? (item.amount / salary) * 100 : 0;
      const displayPercent = percentOfSalary > 0 && percentOfSalary < 0.1 ? 0.1 : percentOfSalary;
      const color = COLORS[index % COLORS.length];
      const barHeight = maxAmount > 0 ? (item.amount / maxAmount) * 100 : 0;
      const fillHeight = Math.max(barHeight, 10);

      const chartItem = document.createElement("div");
      chartItem.className = "chart-item";

      const barColumn = document.createElement("div");
      barColumn.className = "bar-column";

      const fill = document.createElement("div");
      fill.className = "bar-fill";
      fill.style.height = `${fillHeight}%`;
      fill.style.background = color;
      fill.textContent = `${displayPercent.toFixed(1).replace('.', ',')} %`;

      const labelEl = document.createElement("div");
      labelEl.className = "bar-label";
      labelEl.textContent = item.label;

      barColumn.appendChild(fill);
      chartItem.appendChild(barColumn);
      chartItem.appendChild(labelEl);
      chartElement.appendChild(chartItem);
    });
  }

  categoryValues.forEach((item) => {
    const row = document.createElement("tr");
    const categoryCell = document.createElement("td");
    const valueCell = document.createElement("td");
    const hoursCell = document.createElement("td");

    categoryCell.textContent = item.label;
    valueCell.textContent = formatMoney(item.amount);
    hoursCell.textContent = formatHours(item.amount / hourlyWage);

    row.append(categoryCell, valueCell, hoursCell);
    hoursTableBody.appendChild(row);
  });

  resultsSection.classList.remove("hidden");
});

form.addEventListener("reset", () => {
  setTimeout(() => {
    clearResults();
    resultsSection.classList.add("hidden");
  }, 0);
});

exportPdfButton.addEventListener("click", () => {
  window.print();
});
