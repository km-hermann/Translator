document.addEventListener('DOMContentLoaded', () => {
    // Theme Toggle Logic
    const themeToggle = document.getElementById('theme-toggle');
    const sunIcon = themeToggle.querySelector('.sun-icon');
    const moonIcon = themeToggle.querySelector('.moon-icon');

    // Check for saved theme preference
    const savedTheme = localStorage.getItem('theme') || 'dark';
    document.documentElement.setAttribute('data-theme', savedTheme);
    updateThemeIcons(savedTheme);

    themeToggle.addEventListener('click', () => {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';

        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
        updateThemeIcons(newTheme);
    });

    function updateThemeIcons(theme) {
        if (theme === 'dark') {
            sunIcon.style.display = 'block';
            moonIcon.style.display = 'none';
        } else {
            sunIcon.style.display = 'none';
            moonIcon.style.display = 'block';
        }
    }

    const sourceText = document.getElementById('source-text');
    const targetText = document.getElementById('target-text');
    const charCount = document.querySelector('.char-count');
    const swapBtn = document.getElementById('swap-btn');
    const translateBtn = document.getElementById('translate-btn');

    const sourceLangBtn = document.getElementById('source-lang-btn');
    const targetLangBtn = document.getElementById('target-lang-btn');

    // Update character count
    sourceText.addEventListener('input', () => {
        const length = sourceText.value.length;
        charCount.textContent = `${length} / 5000`;

        if (length > 0) {
            targetText.classList.remove('placeholder');
        } else {
            targetText.classList.add('placeholder');
            targetText.textContent = "Translation will appear here...";
        }
    });

    // Swap languages (Visual only for now)
    swapBtn.addEventListener('click', () => {
        const sourceSpan = sourceLangBtn.querySelector('span');
        const targetSpan = targetLangBtn.querySelector('span');

        const temp = sourceSpan.textContent;
        sourceSpan.textContent = targetSpan.textContent;
        targetSpan.textContent = temp;

        // Visual feedback for swap
        sourceText.value = "";
        targetText.textContent = "Translation will appear here...";
        targetText.classList.add('placeholder');
        charCount.textContent = "0 / 5000";
    });

    // --- AI Integration Point ---       

    async function translateText(text, sourceLang, targetLang) {
         const prompt = `Translate the following ${sourceLang} sentence or word into ${targetLang}: [${text}], please ensure it captures both the literal meaning and cultural context where applicable. NEED JUST THE TRANSLATION NO EXTRA TEXT NOR EXPLANATION.`;

        try {
            const response = await fetch("http://192.168.1.182:11434/api/generate", {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    model: "phi3:latest",
                    prompt: prompt,
                    stream: false,
                })
            });

            if (!response.ok) throw new Error("API call failed");
            const data = await response.json();
            console.log(prompt)
            console.log(data.response)
            return data.response
        }

        catch(e) {
            console.error("Translation Error:", e);
            throw e;
        }
    }

    // Main Translate Action
    translateBtn.addEventListener('click', async () => {
        const text = sourceText.value.trim();
        const sourceLang = sourceLangBtn.querySelector('span').textContent;
        const targetLang = targetLangBtn.querySelector('span').textContent;

        if (!text) return;

        targetText.textContent = "Processing...";
        targetText.classList.remove('placeholder');
        translateBtn.disabled = true;
        translateBtn.style.opacity = "0.5";

        try {
            const result = await translateText(text, sourceLang, targetLang);
            targetText.textContent = result;
        } catch (error) {
            targetText.textContent = "Error during translation. Please try again.";
        } finally {
            translateBtn.disabled = false;
            translateBtn.style.opacity = "1";
        }
    });
});
