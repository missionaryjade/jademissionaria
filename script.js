function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = "flex";
        document.body.style.overflow = "hidden";
    }
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = "none";
        document.body.style.overflow = "auto";
    }
}

window.onclick = function(event) {
    if (event.target.classList.contains('modal')) {
        event.target.style.display = "none";
        document.body.style.overflow = "auto";
    }
}

function showDonateMessage() {
    document.getElementById('donate-step-pix').style.display = 'none';
    document.getElementById('donate-step-message').style.display = 'block';
    document.getElementById('donate-step-message').style.animation = 'fadeIn 0.5s';
}

function backToPix() {
    document.getElementById('donate-step-message').style.display = 'none';
    document.getElementById('donate-step-pix').style.display = 'block';
}

function copyPix() {
    var copyText = document.getElementById("pix-code");
    
    copyText.select();
    copyText.setSelectionRange(0, 99999); 

    navigator.clipboard.writeText(copyText.value).then(function() {
        var feedback = document.getElementById("copy-feedback");
        feedback.style.display = "block";
        
        setTimeout(function() {
            feedback.style.display = "none";
        }, 2000);
        
    }, function(err) {
        alert("Não foi possível copiar automaticamente. Por favor, selecione e copie manualmente.");
    });
}

function showToast(title, message, type) {
    const toast = document.getElementById("custom-toast");
    const toastTitle = document.getElementById("toast-title");
    const toastText = document.getElementById("toast-text");
    const toastIcon = document.getElementById("toast-icon");
    const progress = document.querySelector(".toast-progress");

    toastTitle.innerText = title;
    toastText.innerText = message;

    toast.className = "toast active"; 
    toastIcon.className = "fas"; 
    progress.style.backgroundColor = "transparent";

    if (type === "success") {
        toast.classList.add("success");
        toastIcon.classList.add("fa-check-circle");
        progress.style.backgroundColor = "#4CAF50";
    } else if (type === "error") {
        toast.classList.add("error");
        toastIcon.classList.add("fa-times-circle");
        progress.style.backgroundColor = "#f44336";
    } else if (type === "warning") {
        toast.classList.add("warning");
        toastIcon.classList.add("fa-exclamation-circle");
        progress.style.backgroundColor = "#ff9800";
    }

    setTimeout(() => {
        toast.classList.remove("active");
    }, 5000);
}

const missionRevealed = false;

document.addEventListener("DOMContentLoaded", function() {
    const mysteryState = document.getElementById("mystery-state");
    const mapState = document.getElementById("map-state");

    if (mysteryState && mapState) {
        if (missionRevealed) {
            mysteryState.style.display = "none";
            mapState.style.display = "block";
        } else {
            mysteryState.style.display = "block";
            mapState.style.display = "none";
        }
    }
});

async function handleSubmit(event) {
    event.preventDefault();
    
    const form = event.target;
    const formId = form.id;
    
    let storageKey = "";
    let limitMessage = "";
    
    if (formId === "guessForm") {
        storageKey = "sisterDittrich_PalpiteEnviado"; 
        limitMessage = "Você já enviou seu palpite. Agradecemos a participação!";
    } else if (formId === "donateForm") {
        storageKey = "sisterDittrich_MensagemDoacaoEnviada";
        limitMessage = "Sua mensagem de carinho já foi enviada. Muito obrigado!";
    }

    if (storageKey && localStorage.getItem(storageKey) === "true") {
        if (formId === "guessForm") closeModal('guessModal');
        if (formId === "donateForm") closeModal('donateModal');
        
        showToast("Ops!", limitMessage, "warning");
        return;
    }

    const btn = form.querySelector("button[type='submit']");
    const originalBtnText = btn.innerText;
    btn.innerText = "Enviando...";
    btn.disabled = true;

    const data = new FormData(form);

    fetch(form.action, {
        method: form.method,
        body: data,
        headers: { 'Accept': 'application/json' }
    }).then(response => {
        if (response.ok) {
            if (formId === "guessForm") {
                closeModal('guessModal');
                showToast("Recebido!", "Seu palpite foi enviado com sucesso!", "success");
            }
            if (formId === "donateForm") {
                closeModal('donateModal');
                showToast("Recebido!", "Mensagem enviada com sucesso!", "success");
                setTimeout(backToPix, 1000);
            }
            
            if (storageKey) localStorage.setItem(storageKey, "true");
            
            form.reset();
        } else {
            response.json().then(data => {
                showToast("Erro", "Ocorreu um erro no servidor.", "error");
            })
        }
    }).catch(error => {
        showToast("Sem Conexão", "Verifique sua internet e tente novamente.", "error");
    }).finally(() => {
        btn.innerText = originalBtnText;
        btn.disabled = false;
    });
}

const guessForm = document.getElementById("guessForm");
if (guessForm) {
    guessForm.addEventListener("submit", handleSubmit);
}

const donateForm = document.getElementById("donateForm");
if (donateForm) {
    donateForm.addEventListener("submit", handleSubmit);
}