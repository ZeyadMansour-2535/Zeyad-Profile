const MAX_ATTEMPTS = 5;
const LOCK_TIME = 60 * 1000;
const BUSY_LABEL = "جارٍ التحقق...";

function loginInput() {
    return document.getElementById("password");
}

function loginButton() {
    return document.getElementById("login-button") ||
        document.querySelector("button[onclick*='checkPassword']") ||
        document.querySelector("button[type='submit']");
}

function showMessage(text) {
    const message = document.getElementById("error-message");
    if (message) {
        message.textContent = text;
    }
}

function setBusy(button, busy) {
    if (!button) {
        return;
    }
    if (busy) {
        button.dataset.idleLabel = button.innerHTML;
        button.disabled = true;
        button.textContent = BUSY_LABEL;
        return;
    }
    button.disabled = false;
    if (button.dataset.idleLabel !== undefined) {
        button.innerHTML = button.dataset.idleLabel;
        delete button.dataset.idleLabel;
    }
}

async function checkPassword() {
    const input = loginInput();
    const button = loginButton();

    if (!input) {
        return;
    }

    const lockedUntil = Number(sessionStorage.getItem("passwordLockedUntil") || 0);
    if (Date.now() < lockedUntil) {
        showMessage(`حاول مرة أخرى بعد ${Math.ceil((lockedUntil - Date.now()) / 1000)} ثانية`);
        return;
    }

    setBusy(button, true);

    try {
        const response = await fetch(
            MEDIA_CONFIG.endpoint,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    action: "login",
                    site: MEDIA_CONFIG.site,
                    password: input.value
                })
            }
        );

        if (response.ok) {
            const data = await response.json();
            sessionStorage.setItem("mediaToken", data.token);
            sessionStorage.setItem("mediaTokenExpires", String(Date.now() + data.expiresIn * 1000));
            sessionStorage.removeItem("passwordLockedUntil");
            window.location.href = "memories-list.html";
            return;
        }

        if (response.status === 429) {
            const data = await response.json().catch(() => ({ retryAfter: LOCK_TIME / 1000 }));
            sessionStorage.setItem("passwordLockedUntil", String(Date.now() + (data.retryAfter || 60) * 1000));
            showMessage("تم القفل مؤقتًا بسبب محاولات كثيرة");
            return;
        }

        showMessage("كلمة المرور غير صحيحة");
        input.value = "";
        input.focus();
    } catch (error) {
        showMessage("تعذر الاتصال، حاول مرة أخرى");
    } finally {
        setBusy(button, false);
    }
}

document.addEventListener("DOMContentLoaded", () => {
    const input = loginInput();
    const button = loginButton();

    if (input) {
        input.addEventListener("keydown", event => {
            if (event.key === "Enter") {
                event.preventDefault();
                checkPassword();
            }
        });
    }

    if (button && !button.getAttribute("onclick")) {
        button.addEventListener("click", event => {
            event.preventDefault();
            checkPassword();
        });
    }
});
