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
        const systemPrompt = `You are a translation engine. You translate text from ${sourceLang} to ${targetLang}.
    
    RULES:
    - Output ONLY the translation. Nothing else.
    - No quotes, no brackets, no explanations, no notes.
    - No phrases like "here is the translation" or "translated text:".
    - Preserve tone and cultural nuance where relevant, but do not add commentary about it.
    - If the input is a single word or short phrase, output only the equivalent short translation — do not expand it into a sentence.`;
    
        const userPrompt = `Text to translate:
    ${text}`;
    
        try {
            const response = await fetch("http://127.0.0.1:1234/v1/chat/completions", {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    model: "qwen2.5-coder-1.5b-instruct",
                    messages: [
                        { role: "system", content: systemPrompt },
                        { role: "user", content: userPrompt }
                    ],
                    temperature: 0.2,
                    stream: false,
                })
            });
    
            if (!response.ok) throw new Error("API call failed");
            const data = await response.json();
            let translation = data.choices[0].message.content.trim();
    
            // Safety net: strip wrapping quotes/brackets small models tend to add
            translation = translation.replace(/^["'\[\(]+|["'\)\]]+$/g, '').trim();
    
            console.log(userPrompt);
            console.log(translation);
            return translation;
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
