function navigateTo(page) {
    if (page === 'password') window.location.href = '/';
    else if (page === 'crypto') window.location.href = '/crypto';
    else if (page === 'hash') window.location.href = '/hash';
}

function copyToClipboard(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).catch(() => {
            fallbackCopy(text);
        });
    } else {
        fallbackCopy(text);
    }
}

function fallbackCopy(text) {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.top = '-9999px';
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand('copy');
    document.body.removeChild(textarea);
}

if (window.location.pathname === '/') {
    const passwordField = document.getElementById('password');
    const lengthSlider = document.getElementById('lengthSlider');
    const lengthValue = document.getElementById('lengthValue');
    const uppercase = document.getElementById('uppercase');
    const lowercase = document.getElementById('lowercase');
    const digits = document.getElementById('digits');
    const special = document.getElementById('special');
    const noSimilar = document.getElementById('noSimilar');
    const avoidRepeat = document.getElementById('avoidRepeat');
    const generateBtn = document.getElementById('generateBtn');
    const copyBtn = document.getElementById('copyBtn');
    const strengthText = document.getElementById('strengthText');

    const originalHTML = copyBtn.innerHTML;

    async function generatePassword() {
        const data = {
            length: parseInt(lengthSlider.value),
            uppercase: uppercase.checked,
            lowercase: lowercase.checked,
            digits: digits.checked,
            special: special.checked,
            noSimilar: noSimilar.checked,
            avoidRepeat: avoidRepeat.checked
        };

        try {
            const response = await fetch('/generate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
            const result = await response.json();
            passwordField.value = result.password;
            
            let strengthTextRu = result.strength === 'weak' ? 'Слабый' : result.strength === 'medium' ? 'Средний' : 'Сильный';
            strengthText.innerText = strengthTextRu;
            strengthText.className = result.strength;
        } catch (error) {
            console.error('Ошибка:', error);
        }
    }

    function copyPassword() {
        const val = passwordField.value;
        if (val && val !== 'Ошибка') {
            copyToClipboard(val);
            copyBtn.innerHTML = 'Готово!';
            setTimeout(() => copyBtn.innerHTML = originalHTML, 1500);
        }
    }

    lengthSlider.addEventListener('input', () => {
        lengthValue.innerText = lengthSlider.value;
        generatePassword();
    });

    [uppercase, lowercase, digits, special, noSimilar, avoidRepeat].forEach(el => {
        el.addEventListener('change', generatePassword);
    });

    generateBtn.addEventListener('click', generatePassword);
    copyBtn.addEventListener('click', copyPassword);

    generatePassword();
}

if (window.location.pathname === '/crypto') {
    const encryptBtn = document.getElementById('encryptBtn');
    const decryptBtn = document.getElementById('decryptBtn');
    const copyKeyBtn = document.getElementById('copyKeyBtn');

    let originalHTML = null;
    if (copyKeyBtn) originalHTML = copyKeyBtn.innerHTML;

    if (encryptBtn) {
        encryptBtn.addEventListener('click', async () => {
            const text = document.getElementById('plainText').value;
            if (!text) return;
            
            const response = await fetch('/encrypt', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ text: text })
            });
            const data = await response.json();
            document.getElementById('encryptedText').value = data.encrypted;
            document.getElementById('keyField').value = data.key;
        });
    }

    if (decryptBtn) {
        decryptBtn.addEventListener('click', async () => {
            const encrypted = document.getElementById('decryptInput').value;
            const key = document.getElementById('decryptKey').value;
            if (!encrypted || !key) return;
            
            const response = await fetch('/decrypt', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ encrypted: encrypted, key: key })
            });
            const data = await response.json();
            const resultSpan = document.getElementById('decryptResult');
            if (data.decrypted) {
                resultSpan.innerText = data.decrypted;
                resultSpan.className = 'strong';
            } else {
                resultSpan.innerText = data.error;
                resultSpan.className = 'weak';
            }
        });
    }

    if (copyKeyBtn && originalHTML) {
        copyKeyBtn.addEventListener('click', () => {
            const key = document.getElementById('keyField').value;
            if (key) {
                copyToClipboard(key);
                copyKeyBtn.innerHTML = 'Готово!';
                setTimeout(() => copyKeyBtn.innerHTML = originalHTML, 1500);
            }
        });
    }
}

if (window.location.pathname === '/hash') {
    const hashBtn = document.getElementById('hashBtn');
    const copyHashBtn = document.getElementById('copyHashBtn');

    let originalHTML = null;
    if (copyHashBtn) originalHTML = copyHashBtn.innerHTML;

    if (hashBtn) {
        hashBtn.addEventListener('click', async () => {
            const text = document.getElementById('hashInput').value;
            const algo = document.querySelector('input[name="algo"]:checked').value;
            if (!text) return;
            
            const response = await fetch('/gen-hash', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ text: text, algo: algo })
            });
            const data = await response.json();
            document.getElementById('hashResult').value = data.hash;
        });
    }

    if (copyHashBtn && originalHTML) {
        copyHashBtn.addEventListener('click', () => {
            const val = document.getElementById('hashResult').value;
            if (val) {
                copyToClipboard(val);
                copyHashBtn.innerHTML = 'Готово!';
                setTimeout(() => copyHashBtn.innerHTML = originalHTML, 1500);
            }
        });
    }
}

const navButtons = document.querySelectorAll('.nav-btn');
navButtons.forEach(btn => {
    const page = btn.getAttribute('data-page');
    if ((page === 'password' && window.location.pathname === '/') ||
        (page === 'crypto' && window.location.pathname === '/crypto') ||
        (page === 'hash' && window.location.pathname === '/hash')) {
        btn.classList.add('active');
    }
    
    btn.addEventListener('click', () => {
        navigateTo(page);
    });
});