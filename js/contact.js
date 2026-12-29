// Phone and email are stored scrambled and only appear after a real click, so simple spam bots miss them
const unscramble = (value) => atob(value).split("").reverse().join("");
document.querySelectorAll("[data-reveal]").forEach(function(link) {
    const card = link.closest("li");
    card.classList.add("reveal-card");
    link.innerHTML = '<span class="mask" aria-hidden="true">' + (link.dataset.reveal === "tel" ? "+91 ••••• •••••" : "•••••••@•••••") +
        '</span><span class="pill">Tap to reveal</span>';
    link.addEventListener("click", function(e) {
        if (link.dataset.shown) { return; } // second click calls or mails
        e.preventDefault();
        if (!e.isTrusted) { return; }
        const value = unscramble(link.dataset.k);
        const isPhone = link.dataset.reveal === "tel";
        link.textContent = isPhone ? value.replace(/^(\+91)/, "$1 ") : value;
        link.href = `${link.dataset.reveal}:${value}`;
        link.dataset.shown = "true";
        card.classList.add("revealed");
    });
});

// Copy-CV button and contact form (the form opens a draft in the visitor's own email app)
const copyCvButton = document.getElementById("copyCvLink");
const copyCvStatus = document.getElementById("copyCvStatus");
copyCvButton.addEventListener("click", async function() {
    try {
        const cvUrl = new URL(copyCvButton.dataset.cvUrl, window.location.href).href;
        await navigator.clipboard.writeText(cvUrl);
        copyCvStatus.textContent = "CV link copied to clipboard.";
    } catch (error) {
        console.error("Unable to copy the CV link.", error);
        copyCvStatus.textContent = "Unable to copy the CV link. Check clipboard permissions and try again.";
    }
});

document.getElementById("contactForm").addEventListener("submit", function(e) {
    e.preventDefault();
    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim();
    const subject = document.getElementById("subject").value.trim();
    const message = document.getElementById("message").value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        alert("Please enter a valid email address.");
        return;
    }
    window.location.href = `mailto:${unscramble(document.querySelector('[data-reveal="mailto"]').dataset.k)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`)}`;
});
