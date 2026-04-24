const API_URL = '/api/auth';

// --- Máscaras ---

function maskCPF(value) {
  return value
    .replace(/\D/g, '')
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d{1,2})$/, '$1-$2')
    .slice(0, 14);
}

function maskConta(value) {
  const digits = value.replace(/\D/g, '').slice(0, 8);
  if (digits.length > 1) {
    return digits.slice(0, -1) + '-' + digits.slice(-1);
  }
  return digits;
}

// --- Validação de CPF ---

function validateCPF(cpf) {
  const raw = cpf.replace(/\D/g, '');
  if (raw.length !== 11 || /^(\d)\1{10}$/.test(raw)) return false;

  let sum = 0;
  for (let i = 0; i < 9; i++) sum += parseInt(raw[i]) * (10 - i);
  let rest = (sum * 10) % 11;
  if (rest === 10 || rest === 11) rest = 0;
  if (rest !== parseInt(raw[9])) return false;

  sum = 0;
  for (let i = 0; i < 10; i++) sum += parseInt(raw[i]) * (11 - i);
  rest = (sum * 10) % 11;
  if (rest === 10 || rest === 11) rest = 0;
  return rest === parseInt(raw[10]);
}

function validateConta(conta) {
  const raw = conta.replace(/\D/g, '');
  return raw.length >= 4 && raw.length <= 8;
}

// --- DOM refs ---

const form = document.getElementById('authForm');
const cpfInput = document.getElementById('cpf');
const contaInput = document.getElementById('conta');
const cpfError = document.getElementById('cpfError');
const contaError = document.getElementById('contaError');
const submitBtn = document.getElementById('submitBtn');
const btnText = document.getElementById('btnText');
const btnSpinner = document.getElementById('btnSpinner');
const feedbackMsg = document.getElementById('feedbackMsg');

// --- Eventos de máscara ---

cpfInput.addEventListener('input', () => {
  cpfInput.value = maskCPF(cpfInput.value);
  cpfInput.classList.remove('invalid');
  cpfError.textContent = '';
});

contaInput.addEventListener('input', () => {
  contaInput.value = maskConta(contaInput.value);
  contaInput.classList.remove('invalid');
  contaError.textContent = '';
});

// --- Helpers de UI ---

function setLoading(loading) {
  submitBtn.disabled = loading;
  btnText.textContent = loading ? 'Verificando...' : 'Conectar';
  btnSpinner.classList.toggle('hidden', !loading);
}

function showFeedback(message, type) {
  feedbackMsg.textContent = message;
  feedbackMsg.className = `feedback ${type}`;
  feedbackMsg.classList.remove('hidden');
}

function hideFeedback() {
  feedbackMsg.classList.add('hidden');
}

// --- Submit ---

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  hideFeedback();

  const cpf = cpfInput.value.trim();
  const conta = contaInput.value.trim();
  let valid = true;

  if (!validateCPF(cpf)) {
    cpfInput.classList.add('invalid');
    cpfError.textContent = 'CPF inválido.';
    valid = false;
  }

  if (!validateConta(conta)) {
    contaInput.classList.add('invalid');
    contaError.textContent = 'Conta corrente inválida.';
    valid = false;
  }

  if (!valid) return;

  setLoading(true);

  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        cpf: cpf.replace(/\D/g, ''),
        conta: conta.replace(/\D/g, ''),
      }),
    });

    const data = await response.json();

    if (response.ok && data.success) {
      showFeedback('Acesso liberado! Bem-vindo ao Wi-Fi.', 'success');
      form.reset();
    } else {
      showFeedback(data.message || 'Dados nao encontrados. Verifique e tente novamente.', 'error');
    }
  } catch (err) {
    showFeedback('Nao foi possivel conectar ao servidor. Tente novamente.', 'error');
  } finally {
    setLoading(false);
  }
});
