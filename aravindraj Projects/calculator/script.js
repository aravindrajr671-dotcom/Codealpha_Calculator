const expressionDisplay = document.getElementById("expression");
const resultDisplay = document.getElementById("result");
const keypad = document.querySelector(".keypad");

let expression = "";
let lastComputed = "0";

function formatNumber(value) {
  if (!Number.isFinite(value)) {
    return "Error";
  }

  const rounded = Number.parseFloat(value.toPrecision(12));
  return Number.isInteger(rounded) ? String(rounded) : String(rounded);
}

function tokenize(input) {
  const tokens = [];
  let index = 0;

  while (index < input.length) {
    const char = input[index];

    if (char === " ") {
      index += 1;
      continue;
    }

    const isUnaryMinus =
      char === "-" &&
      (tokens.length === 0 || ["+", "-", "*", "/", "%", "u-"].includes(tokens[tokens.length - 1]));

    if (char === "." || /\d/.test(char) || isUnaryMinus) {
      let number = char;
      index += 1;

      while (index < input.length && /[\d.]/.test(input[index])) {
        number += input[index];
        index += 1;
      }

      if (number === "." || number === "-" || number === "-.") {
        return null;
      }

      tokens.push(number);
      continue;
    }

    if (["+", "-", "*", "/", "%"].includes(char)) {
      tokens.push(char);
      index += 1;
      continue;
    }

    return null;
  }

  return tokens;
}

function applyOperator(left, operator, right) {
  switch (operator) {
    case "+":
      return left + right;
    case "-":
      return left - right;
    case "*":
      return left * right;
    case "/":
      return right === 0 ? Number.NaN : left / right;
    case "%":
      return right === 0 ? Number.NaN : left % right;
    default:
      return Number.NaN;
  }
}

function precedence(operator) {
  return operator === "+" || operator === "-" ? 1 : 2;
}

function evaluateExpression(input) {
  const tokens = tokenize(input);
  if (!tokens || tokens.length === 0) {
    return Number.NaN;
  }

  const values = [];
  const operators = [];

  for (const token of tokens) {
    if (!Number.isNaN(Number(token))) {
      values.push(Number(token));
      continue;
    }

    while (
      operators.length > 0 &&
      precedence(operators[operators.length - 1]) >= precedence(token)
    ) {
      if (values.length < 2) {
        return Number.NaN;
      }

      const right = values.pop();
      const left = values.pop();
      const operator = operators.pop();
      const computed = applyOperator(left, operator, right);

      if (!Number.isFinite(computed)) {
        return Number.NaN;
      }

      values.push(computed);
    }

    operators.push(token);
  }

  while (operators.length > 0) {
    if (values.length < 2) {
      return Number.NaN;
    }

    const right = values.pop();
    const left = values.pop();
    const operator = operators.pop();
    const computed = applyOperator(left, operator, right);

    if (!Number.isFinite(computed)) {
      return Number.NaN;
    }

    values.push(computed);
  }

  return values.length === 1 ? values[0] : Number.NaN;
}

function render() {
  expressionDisplay.textContent = expression || "0";

  if (!expression) {
    resultDisplay.textContent = lastComputed;
    return;
  }

  const lastChar = expression.slice(-1);
  if (["+", "-", "*", "/", "%", "."].includes(lastChar)) {
    resultDisplay.textContent = lastComputed;
    return;
  }

  const computed = evaluateExpression(expression);
  resultDisplay.textContent = Number.isNaN(computed) ? "Error" : formatNumber(computed);
  if (!Number.isNaN(computed)) {
    lastComputed = resultDisplay.textContent;
  }
}

function appendValue(value) {
  if (expression === "0" && /\d/.test(value)) {
    expression = value;
    return;
  }

  const lastChar = expression.slice(-1);
  const isOperator = ["+", "-", "*", "/", "%"].includes(value);
  const lastIsOperator = ["+", "-", "*", "/", "%"].includes(lastChar);

  if (isOperator && lastIsOperator) {
    expression = expression.slice(0, -1) + value;
    return;
  }

  if (value === ".") {
    const currentChunk = expression.split(/[+\-*/%]/).pop();
    if (currentChunk.includes(".")) {
      return;
    }

    if (!currentChunk) {
      expression += "0";
    }
  }

  expression += value;
}

function clearAll() {
  expression = "";
  lastComputed = "0";
}

function deleteLast() {
  expression = expression.slice(0, -1);
}

function handleEquals() {
  const computed = evaluateExpression(expression);
  if (Number.isNaN(computed)) {
    resultDisplay.textContent = "Error";
    return;
  }

  const formatted = formatNumber(computed);
  expression = formatted;
  lastComputed = formatted;
  resultDisplay.textContent = formatted;
}

keypad.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) {
    return;
  }

  const { action, value } = button.dataset;

  switch (action) {
    case "number":
    case "operator":
      appendValue(value);
      break;
    case "decimal":
      appendValue(value);
      break;
    case "clear":
      clearAll();
      break;
    case "delete":
      deleteLast();
      break;
    case "equals":
      handleEquals();
      break;
    default:
      break;
  }

  render();
});

document.addEventListener("keydown", (event) => {
  const { key } = event;

  if (/^[0-9]$/.test(key)) {
    appendValue(key);
  } else if (["+", "-", "*", "/", "%"].includes(key)) {
    appendValue(key);
  } else if (key === ".") {
    appendValue(key);
  } else if (key === "Enter" || key === "=") {
    event.preventDefault();
    handleEquals();
  } else if (key === "Backspace") {
    deleteLast();
  } else if (key === "Escape") {
    clearAll();
  } else {
    return;
  }

  render();
});

render();
