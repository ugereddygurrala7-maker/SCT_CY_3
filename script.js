document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements - Theme & Modal
    const body = document.body;
    const themeToggleBtn = document.getElementById('theme-toggle');
    const aboutBtn = document.getElementById('about-btn');
    const infoModal = document.getElementById('info-modal');
    const modalCloseBtn = document.getElementById('modal-close');

    // DOM Elements - Checker
    const passwordInput = document.getElementById('password-input');
    const toggleVisibilityBtn = document.getElementById('toggle-visibility');
    const eyeIcon = toggleVisibilityBtn.querySelector('.eye-icon');
    const eyeOffIcon = toggleVisibilityBtn.querySelector('.eye-off-icon');
    const resetInputBtn = document.getElementById('reset-input');
    const strengthLabel = document.getElementById('strength-label');
    const strengthScoreDisplay = document.getElementById('strength-score');
    const strengthBar = document.getElementById('strength-bar');
    const crackTimeValue = document.getElementById('crack-time-value');
    
    // Checklist Items
    const reqLength = document.getElementById('req-length');
    const reqUppercase = document.getElementById('req-uppercase');
    const reqLowercase = document.getElementById('req-lowercase');
    const reqNumber = document.getElementById('req-number');
    const reqSpecial = document.getElementById('req-special');

    // DOM Elements - Suggestions
    const suggestionsList = document.getElementById('suggestions-list');

    // DOM Elements - Generator
    const generatedDisplay = document.getElementById('generated-password-display');
    const generateBtn = document.getElementById('generate-btn');
    const copyBtn = document.getElementById('copy-password-btn');
    const clipboardIcon = copyBtn.querySelector('.clipboard-icon');
    const checkCopiedIcon = copyBtn.querySelector('.check-copied-icon');
    const lengthSlider = document.getElementById('length-slider');
    const lengthValue = document.getElementById('length-value');
    const genUppercase = document.getElementById('gen-uppercase');
    const genLowercase = document.getElementById('gen-lowercase');
    const genNumbers = document.getElementById('gen-numbers');
    const genSpecial = document.getElementById('gen-special');

    /* ==========================================================================
       1. THEME TOGGLE & PERSISTENCE
       ========================================================================== */
    const savedTheme = localStorage.getItem('theme') || 'dark-theme';
    body.className = savedTheme;

    themeToggleBtn.addEventListener('click', () => {
        if (body.classList.contains('dark-theme')) {
            body.classList.replace('dark-theme', 'light-theme');
            localStorage.setItem('theme', 'light-theme');
        } else {
            body.classList.replace('light-theme', 'dark-theme');
            localStorage.setItem('theme', 'dark-theme');
        }
    });

    /* ==========================================================================
       2. SECURITY MODAL INTERACTION
       ========================================================================== */
    const openModal = () => {
        infoModal.classList.remove('hide');
        modalCloseBtn.focus();
        document.addEventListener('keydown', handleModalKeyDown);
    };

    const closeModal = () => {
        infoModal.classList.add('hide');
        aboutBtn.focus();
        document.removeEventListener('keydown', handleModalKeyDown);
    };

    const handleModalKeyDown = (e) => {
        if (e.key === 'Escape') {
            closeModal();
        }
    };

    aboutBtn.addEventListener('click', (e) => {
        e.preventDefault();
        openModal();
    });

    modalCloseBtn.addEventListener('click', closeModal);
    infoModal.addEventListener('click', (e) => {
        if (e.target === infoModal) {
            closeModal();
        }
    });

    /* ==========================================================================
       3. PASSWORD CHECKER CORE LOGIC
       ========================================================================== */
    
    // Toggle password text visibility
    toggleVisibilityBtn.addEventListener('click', () => {
        const isPassword = passwordInput.getAttribute('type') === 'password';
        passwordInput.setAttribute('type', isPassword ? 'text' : 'password');
        
        if (isPassword) {
            eyeIcon.classList.add('hide');
            eyeOffIcon.classList.remove('hide');
            toggleVisibilityBtn.setAttribute('aria-label', 'Hide password');
            toggleVisibilityBtn.setAttribute('title', 'Hide Password');
            toggleVisibilityBtn.classList.add('active');
        } else {
            eyeIcon.classList.remove('hide');
            eyeOffIcon.classList.add('hide');
            toggleVisibilityBtn.setAttribute('aria-label', 'Show password');
            toggleVisibilityBtn.setAttribute('title', 'Show Password');
            toggleVisibilityBtn.classList.remove('active');
        }
    });

    // Reset password input
    resetInputBtn.addEventListener('click', () => {
        passwordInput.value = '';
        analyzePassword();
        passwordInput.focus();
    });

    // Analysis trigger
    passwordInput.addEventListener('input', analyzePassword);

    function analyzePassword() {
        const val = passwordInput.value;
        
        // 1. Evaluate individual criteria
        const hasMinLen = val.length >= 8;
        const hasStrongLen = val.length >= 12;
        const hasUpper = /[A-Z]/.test(val);
        const hasLower = /[a-z]/.test(val);
        const hasDigit = /[0-9]/.test(val);
        const hasSpecial = /[!@#$%^&*()_+\-=\[\]{}|;:'",.<>/?]/.test(val);

        // Update requirements checklist UI
        updateChecklistItem(reqLength, hasMinLen);
        updateChecklistItem(reqUppercase, hasUpper);
        updateChecklistItem(reqLowercase, hasLower);
        updateChecklistItem(reqNumber, hasDigit);
        updateChecklistItem(reqSpecial, hasSpecial);

        // 2. Score Calculation (Total out of 100)
        let score = 0;
        if (val.length > 0) {
            // Length Factor (Max 40 points)
            if (hasStrongLen) score += 40;
            else if (hasMinLen) score += 25;
            else score += 10;

            // Character types (Max 60 points - 15 points per class)
            if (hasUpper) score += 15;
            if (hasLower) score += 15;
            if (hasDigit) score += 15;
            if (hasSpecial) score += 15;
        }

        // Update score UI
        strengthScoreDisplay.textContent = `${score}%`;
        
        // 3. Score-based Rating & Color
        let strengthName = 'Very Weak';
        let barColor = 'var(--color-very-weak)';
        
        if (score > 0) {
            if (score <= 20) {
                strengthName = 'Very Weak';
                barColor = 'var(--color-very-weak)';
            } else if (score <= 40) {
                strengthName = 'Weak';
                barColor = 'var(--color-weak)';
            } else if (score <= 60) {
                strengthName = 'Medium';
                barColor = 'var(--color-medium)';
            } else if (score <= 80) {
                strengthName = 'Strong';
                barColor = 'var(--color-strong)';
            } else {
                strengthName = 'Very Strong';
                barColor = 'var(--color-very-strong)';
            }
        } else {
            strengthName = 'Very Weak';
            barColor = 'var(--color-very-weak)';
        }

        strengthLabel.textContent = strengthName;
        strengthLabel.style.color = barColor;
        strengthBar.style.width = `${score}%`;
        strengthBar.style.backgroundColor = barColor;

        // 4. Estimate Cracking Time (Entropy-based)
        const timeEstimate = calculateCrackTime(val, hasUpper, hasLower, hasDigit, hasSpecial);
        crackTimeValue.textContent = timeEstimate;

        // 5. Dynamic improvement suggestions
        updateSuggestions(val, hasMinLen, hasStrongLen, hasUpper, hasLower, hasDigit, hasSpecial, score);
    }

    function updateChecklistItem(itemEl, isSuccess) {
        const circleIcon = itemEl.querySelector('.circle-svg');
        const checkIcon = itemEl.querySelector('.check-svg');
        
        if (isSuccess) {
            itemEl.classList.add('success');
            circleIcon.classList.add('hide');
            checkIcon.classList.remove('hide');
        } else {
            itemEl.classList.remove('success');
            circleIcon.classList.remove('hide');
            checkIcon.classList.add('hide');
        }
    }

    /* ==========================================================================
       4. SECURITY SUGGESTION GENERATOR
       ========================================================================== */
    function updateSuggestions(password, hasMinLen, hasStrongLen, hasUpper, hasLower, hasDigit, hasSpecial, score) {
        suggestionsList.innerHTML = '';

        if (password.length === 0) {
            const li = document.createElement('li');
            li.className = 'suggestion-placeholder';
            li.textContent = 'Enter a password to receive security recommendations.';
            suggestionsList.appendChild(li);
            return;
        }

        const tips = [];

        // 1. Evaluate suggestions based on deficits
        if (!hasMinLen) {
            tips.push({ text: 'Make the password longer (minimum 8 characters).', iconColor: 'var(--color-very-weak)' });
        } else if (!hasStrongLen) {
            tips.push({ text: 'Increase length to 12+ characters for a stronger score.', iconColor: 'var(--color-weak)' });
        }

        if (!hasUpper) {
            tips.push({ text: 'Add an uppercase letter (A-Z).', iconColor: 'var(--color-very-weak)' });
        }
        if (!hasLower) {
            tips.push({ text: 'Include a lowercase letter (a-z).', iconColor: 'var(--color-very-weak)' });
        }
        if (!hasDigit) {
            tips.push({ text: 'Add numbers (0-9).', iconColor: 'var(--color-very-weak)' });
        }
        if (!hasSpecial) {
            tips.push({ text: 'Include a special character (e.g., !, @, #, $).', iconColor: 'var(--color-very-weak)' });
        }

        // Display suggestions list
        if (tips.length > 0) {
            tips.forEach(tip => {
                const li = document.createElement('li');
                li.className = 'suggestion-item';
                li.style.borderLeftColor = tip.iconColor;
                
                // SVG Alert Icon
                li.innerHTML = `
                    <svg class="sugg-icon" viewBox="0 0 24 24" width="16" height="16" stroke="${tip.iconColor}" stroke-width="2.5" fill="none" stroke-linecap="round" stroke-linejoin="round">
                        <circle cx="12" cy="12" r="10"></circle>
                        <line x1="12" y1="8" x2="12" y2="12"></line>
                        <line x1="12" y1="16" x2="12.01" y2="16"></line>
                    </svg>
                    <span>${tip.text}</span>
                `;
                suggestionsList.appendChild(li);
            });
        } else if (score >= 100) {
            const li = document.createElement('li');
            li.className = 'suggestion-item success-item';
            
            // SVG Check Circle
            li.innerHTML = `
                <svg class="sugg-icon" viewBox="0 0 24 24" width="16" height="16" stroke="var(--color-very-strong)" stroke-width="2.5" fill="none" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                    <polyline points="22 4 12 14.01 9 11.01"></polyline>
                </svg>
                <span>Excellent! Your password follows best cybersecurity standards.</span>
            `;
            suggestionsList.appendChild(li);
        }
    }

    /* ==========================================================================
       5. INFORMATION ENTROPY / CRACK TIME CALCULATIONS
       ========================================================================== */
    function calculateCrackTime(password, hasUpper, hasLower, hasDigit, hasSpecial) {
        if (!password) return 'Instantly';

        // Calculate pool size
        let poolSize = 0;
        if (hasLower) poolSize += 26;
        if (hasUpper) poolSize += 26;
        if (hasDigit) poolSize += 10;
        if (hasSpecial) poolSize += 33; // Standard printable special ASCII characters

        // If characters don't fall neatly into standard categories, default to fallback
        if (poolSize === 0) {
            poolSize = 95; // Full ASCII printable character set
        }

        const length = password.length;
        
        // Total possible combinations C = PoolSize ^ Length
        // We use Math.pow for standard representation. For massive numbers, JS handles Infinity.
        const combinations = Math.pow(poolSize, length);
        
        // Assuming a heavy offline attacker executing 10 billion guesses/second
        // Average attempts needed to guess password is C / 2
        const attackSpeed = 10000000000;
        const secondsToCrack = combinations / (2 * attackSpeed);

        if (secondsToCrack < 1) {
            return 'Instantly';
        }

        // Time units in seconds
        const minute = 60;
        const hour = 3600;
        const day = 86400;
        const month = 2592000;
        const year = 31536000;

        if (secondsToCrack < minute) {
            return 'Few seconds';
        } else if (secondsToCrack < hour) {
            return 'Few minutes';
        } else if (secondsToCrack < day) {
            return 'Few hours';
        } else if (secondsToCrack < month) {
            return 'Few days';
        } else if (secondsToCrack < year) {
            return 'Few months';
        } else if (secondsToCrack < year * 100) {
            const years = Math.floor(secondsToCrack / year);
            return `Several years (~${years} yrs)`;
        } else {
            return 'Centuries';
        }
    }

    /* ==========================================================================
       6. CRYPTOGRAPHIC PASSWORD GENERATOR
       ========================================================================== */
    
    // Length Slider binding
    lengthSlider.addEventListener('input', () => {
        lengthValue.textContent = lengthSlider.value;
    });

    // Helper for secure random indexing
    function getRandomInt(max) {
        const array = new Uint32Array(1);
        window.crypto.getRandomValues(array);
        return array[0] % max;
    }

    // Secure Fisher-Yates shuffle using CSPRNG values
    function shuffleArray(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = getRandomInt(i + 1);
            const temp = array[i];
            array[i] = array[j];
            array[j] = temp;
        }
        return array;
    }

    function generateSecurePassword() {
        const length = parseInt(lengthSlider.value);
        
        // Build character pools based on selections
        const upperPool = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
        const lowerPool = 'abcdefghijklmnopqrstuvwxyz';
        const numberPool = '0123456789';
        const specialPool = '!@#$%^&*()_+-=[]{}|;:\'",.<>/?';

        let combinedPool = '';
        const poolsToInclude = [];

        if (genUppercase.checked) {
            combinedPool += upperPool;
            poolsToInclude.push(upperPool);
        }
        if (genLowercase.checked) {
            combinedPool += lowerPool;
            poolsToInclude.push(lowerPool);
        }
        if (genNumbers.checked) {
            combinedPool += numberPool;
            poolsToInclude.push(numberPool);
        }
        if (genSpecial.checked) {
            combinedPool += specialPool;
            poolsToInclude.push(specialPool);
        }

        // Edge case: If no pools selected, default check lowercase
        if (poolsToInclude.length === 0) {
            genLowercase.checked = true;
            combinedPool += lowerPool;
            poolsToInclude.push(lowerPool);
        }

        let passwordArray = [];

        // 1. Guarantee at least one character from each active category
        poolsToInclude.forEach(pool => {
            const randIdx = getRandomInt(pool.length);
            passwordArray.push(pool[randIdx]);
        });

        // 2. Fill the remaining slots with random choices from the combined selection pool
        const remainingLength = length - passwordArray.length;
        for (let i = 0; i < remainingLength; i++) {
            const randIdx = getRandomInt(combinedPool.length);
            passwordArray.push(combinedPool[randIdx]);
        }

        // 3. Shuffle the generated values to secure the starting positions
        passwordArray = shuffleArray(passwordArray);

        const password = passwordArray.join('');
        
        // Update display
        generatedDisplay.textContent = password;
        generatedDisplay.classList.remove('placeholder-style');
        
        // Enable copy button
        copyBtn.removeAttribute('disabled');
        
        // Reset copy button status
        clipboardIcon.classList.remove('hide');
        checkCopiedIcon.classList.add('hide');
    }

    // Auto-correct checkbox selections to prevent leaving everything unchecked
    const checkboxes = [genUppercase, genLowercase, genNumbers, genSpecial];
    checkboxes.forEach(chk => {
        chk.addEventListener('change', () => {
            const checkedCount = checkboxes.filter(c => c.checked).length;
            if (checkedCount === 0) {
                // If checking off the last item, force turn back on
                chk.checked = true;
            }
        });
    });

    // Generator trigger
    generateBtn.addEventListener('click', generateSecurePassword);

    /* ==========================================================================
       7. CLIPBOARD COPY UTILITY WITH VISUAL FEEDBACK
       ========================================================================== */
    copyBtn.addEventListener('click', () => {
        const textToCopy = generatedDisplay.textContent.trim();
        if (textToCopy === 'Click Generate below' || copyBtn.hasAttribute('disabled')) {
            return;
        }

        navigator.clipboard.writeText(textToCopy)
            .then(() => {
                // Show copied success checkmark animation
                clipboardIcon.classList.add('hide');
                checkCopiedIcon.classList.remove('hide');
                
                // Restore button icon state after delay
                setTimeout(() => {
                    clipboardIcon.classList.remove('hide');
                    checkCopiedIcon.classList.add('hide');
                }, 2000);
            })
            .catch(err => {
                console.error('Could not copy generated password: ', err);
            });
    });

    // Initialize the checker on load (in case of cached browser data)
    analyzePassword();
});
