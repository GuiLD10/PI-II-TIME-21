/**
 * login.js — Validação, interações e envio do login para a API.
 * Autor: Bruno Arias Alves Cruz
 * O servidor confere e-mail e senha no banco antes de liberar a navegação.
 */

// Espera o HTML carregar antes de procurar os campos e botões.
document.addEventListener('DOMContentLoaded', () => {
  const formLogin = document.getElementById('form-login');
  if (!formLogin) return;

  // Cada variável guarda um elemento do HTML pelo seu id.
  const email = document.getElementById('email');
  const senha = document.getElementById('senha');
  const erroEmail = document.getElementById('erro-email');
  const erroSenha = document.getElementById('erro-senha');
  const botaoMostrarSenha = document.getElementById('mostrar-senha');
  const erroLogin = document.getElementById('erro-login');
  const botaoEntrar = document.getElementById('btn-entrar');
  const textoEntrar = document.getElementById('texto-entrar');

  // Essas duas funções evitam repetir o código que mostra e limpa os erros.
  function mostrarErro(campo, aviso, mensagem) {
    aviso.textContent = mensagem;
    campo.classList.add('campo-erro');
    campo.setAttribute('aria-invalid', 'true');
  }

  function limparErro(campo, aviso) {
    aviso.textContent = '';
    campo.classList.remove('campo-erro');
    campo.removeAttribute('aria-invalid');
  }

  // O evento input acontece sempre que a pessoa altera o conteúdo do campo.
  email.addEventListener('input', () => {
    limparErro(email, erroEmail);
    erroLogin.textContent = '';
  });

  senha.addEventListener('input', () => {
    limparErro(senha, erroSenha);
    erroLogin.textContent = '';
  });

  // password esconde os caracteres; text permite ler a senha digitada.
  botaoMostrarSenha.addEventListener('click', () => {
    const senhaEstaOculta = senha.type === 'password';
    senha.type = senhaEstaOculta ? 'text' : 'password';
    botaoMostrarSenha.textContent = senhaEstaOculta ? 'Ocultar' : 'Mostrar';
    botaoMostrarSenha.setAttribute('aria-pressed', String(senhaEstaOculta));
  });

  formLogin.addEventListener('submit', async (evento) => {
    // Impede o envio padrão, para validar antes de mudar de página.
    evento.preventDefault();
    // Evita enviar duas requisições se a pessoa clicar ou apertar Enter novamente.
    if (botaoEntrar.disabled) return;
    limparErro(email, erroEmail);
    limparErro(senha, erroSenha);
    erroLogin.textContent = '';

    // trim remove espaços das pontas do e-mail, sem alterar a senha.
    email.value = email.value.trim();

    // Exige texto antes do @, um domínio com ponto e nenhum espaço.
    const formatoEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (email.value === '') {
      mostrarErro(email, erroEmail, 'Digite seu e-mail.');
    } else if (email.validity.typeMismatch || !formatoEmail.test(email.value)) {
      mostrarErro(email, erroEmail, 'Digite um e-mail válido. Exemplo: nome@dominio.com.');
    }

    // Mantém a regra atual do protótipo: senha com pelo menos 6 caracteres.
    if (senha.value.trim() === '') {
      mostrarErro(senha, erroSenha, 'Digite sua senha.');
    } else if (senha.value.length < 6) {
      mostrarErro(senha, erroSenha, 'A senha deve ter pelo menos 6 caracteres.');
    }

    // Leva o cursor ao primeiro campo com erro e interrompe o envio com return.
    if (erroEmail.textContent !== '') {
      email.focus();
      return;
    }
    if (erroSenha.textContent !== '') {
      senha.focus();
      return;
    }

    // Desabilita o botão enquanto espera o servidor responder.
    botaoEntrar.disabled = true;
    textoEntrar.textContent = 'Entrando...';

    try {
      // POST envia os dados no corpo da requisição, sem colocá-los na URL.
      // JSON.stringify transforma o objeto JavaScript no texto JSON esperado pela API.
      const resposta = await window.DemandasAPI.requisitar('/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.value, senha: senha.value }),
      });

      // await só continua aqui se a API aceitar as credenciais.
      // Guarda o usuário (js/sessao.js) para as outras telas saberem quem entrou.
      // Com "Lembrar de mim" marcado, ele continua logado mesmo depois de fechar o navegador.
      window.Sessao.entrar(resposta.dados, document.getElementById('lembrar').checked);
      window.location.href = formLogin.action;
    } catch (erro) {
      // Exibe tanto erros de credenciais quanto falhas de conexão, sem sair da tela.
      erroLogin.textContent = erro.message;
    } finally {
      // finally executa mesmo quando há erro e permite uma nova tentativa.
      botaoEntrar.disabled = false;
      textoEntrar.textContent = 'Entrar';
    }
  });
});
