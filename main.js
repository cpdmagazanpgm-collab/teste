const loginForm = document.querySelector("#login-form");
const loginMessage = document.querySelector("#login-message");

loginForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const formData = new FormData(loginForm);
    const username = formData.get("username").trim();
    const password = formData.get("password");
    const isValid = username === "admin" && password === "123";

    loginMessage.textContent = isValid
        ? "Acesso liberado! Bem-vindo à Vila da Folha."
        : "Login ou senha incorretos. Tente novamente.";
    loginMessage.dataset.state = isValid ? "success" : "error";

    if (isValid) {
        sessionStorage.setItem("vila-acesso", "ok");
        setTimeout(() => {
            window.location.href = "batalha.html";
        }, 900);
    }
});
