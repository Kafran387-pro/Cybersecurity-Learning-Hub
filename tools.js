/* ===== Cybersecurity Learning Hub - Interactive Tools ===== */
(function () {
    'use strict';

    function byId(id) {
        return document.getElementById(id);
    }

    function setStatus(element, message, type) {
        if (!element) return;
        element.textContent = message;
        element.className = 'tool-status' + (type ? ' ' + type : '');
    }

    function fallbackCopy(text) {
        var helper = document.createElement('textarea');
        helper.value = text;
        helper.setAttribute('readonly', '');
        helper.style.position = 'fixed';
        helper.style.top = '-1000px';
        helper.style.opacity = '0';
        document.body.appendChild(helper);
        helper.select();
        var copied = false;
        try {
            copied = document.execCommand('copy');
        } catch (error) {
            copied = false;
        }
        document.body.removeChild(helper);
        return copied;
    }

    function copyText(text, statusElement) {
        if (!text) {
            setStatus(statusElement, 'Nothing to copy yet.', 'error');
            return;
        }

        function succeeded() {
            setStatus(statusElement, 'Copied to clipboard.', 'success');
        }

        function failed() {
            setStatus(statusElement, 'Copy failed. Select the text and copy it manually.', 'error');
        }

        if (navigator.clipboard && window.isSecureContext) {
            navigator.clipboard.writeText(text).then(succeeded).catch(function () {
                if (fallbackCopy(text)) succeeded();
                else failed();
            });
        } else if (fallbackCopy(text)) {
            succeeded();
        } else {
            failed();
        }
    }

    /* ===== Toolkit tabs ===== */
    var toolTabs = Array.prototype.slice.call(document.querySelectorAll('.tool-tab'));
    var toolPanels = Array.prototype.slice.call(document.querySelectorAll('.tool-panel'));

    function activateToolTab(tab) {
        toolTabs.forEach(function (button) {
            var selected = button === tab;
            button.setAttribute('aria-selected', String(selected));
            button.tabIndex = selected ? 0 : -1;
        });

        toolPanels.forEach(function (panel) {
            panel.hidden = panel.id !== tab.getAttribute('aria-controls');
        });
    }

    toolTabs.forEach(function (tab, index) {
        tab.addEventListener('click', function () {
            activateToolTab(tab);
        });

        tab.addEventListener('keydown', function (event) {
            var nextIndex = null;

            if (event.key === 'ArrowRight') nextIndex = (index + 1) % toolTabs.length;
            else if (event.key === 'ArrowLeft') nextIndex = (index - 1 + toolTabs.length) % toolTabs.length;
            else if (event.key === 'Home') nextIndex = 0;
            else if (event.key === 'End') nextIndex = toolTabs.length - 1;

            if (nextIndex === null) return;
            event.preventDefault();
            toolTabs[nextIndex].focus();
            activateToolTab(toolTabs[nextIndex]);
        });
    });

    /* ===== Password analyzer ===== */
    var pwInput = byId('pw-input');
    var pwToggle = byId('pw-toggle');
    var pwMeter = byId('pw-meter');
    var pwLabel = byId('pw-label');
    var pwFeedback = byId('pw-feedback');
    var pwLength = byId('pw-length');
    var pwLengthValue = byId('pw-length-value');
    var pwUpper = byId('pw-upper');
    var pwLower = byId('pw-lower');
    var pwNumber = byId('pw-number');
    var pwSymbol = byId('pw-symbol');
    var pwGenerate = byId('pw-generate');
    var pwOutput = byId('pw-output');
    var pwCopy = byId('pw-copy');
    var pwStatus = byId('pw-status');

    if (pwInput) {
        var commonPasswords = new Set([
            '123456', '12345678', '123456789', '12345', 'password', 'password1',
            'qwerty', 'qwerty123', 'abc123', 'letmein', 'welcome', 'admin',
            'admin123', 'iloveyou', 'monkey', 'dragon', 'football', 'master',
            'sunshine', 'princess', '111111', '000000', 'superman', 'login',
            'passw0rd', 'trustno1', 'shadow', 'baseball', 'whatever', 'freedom'
        ]);

        var scoreLabels = ['Very weak', 'Weak', 'Fair', 'Good', 'Strong'];

        function hasSequence(value) {
            var lower = value.toLowerCase();
            var sequences = [
                'abcdefghijklmnopqrstuvwxyz',
                '0123456789',
                'qwertyuiop',
                'asdfghjkl',
                'zxcvbnm'
            ];

            for (var s = 0; s < sequences.length; s++) {
                var sequence = sequences[s];
                for (var i = 0; i <= sequence.length - 4; i++) {
                    var chunk = sequence.slice(i, i + 4);
                    var reversed = chunk.split('').reverse().join('');
                    if (lower.indexOf(chunk) !== -1 || lower.indexOf(reversed) !== -1) return true;
                }
            }

            return false;
        }

        function analyzePassword(password) {
            var checks = {
                length12: password.length >= 12,
                length16: password.length >= 16,
                lower: /[a-z]/.test(password),
                upper: /[A-Z]/.test(password),
                number: /[0-9]/.test(password),
                symbol: /[^A-Za-z0-9]/.test(password),
                common: commonPasswords.has(password.toLowerCase()),
                sequence: hasSequence(password),
                repeated: /(.)\1{2,}/.test(password)
            };

            var pool = 0;
            if (checks.lower) pool += 26;
            if (checks.upper) pool += 26;
            if (checks.number) pool += 10;
            if (checks.symbol) pool += 33;

            var entropy = password.length ? Math.round(password.length * Math.log2(pool || 1)) : 0;
            var score = 0;

            if (password.length >= 8) score = 1;
            if (entropy >= 45 && password.length >= 10) score = 2;
            if (entropy >= 60 && password.length >= 12 && !checks.common) score = 3;
            if (entropy >= 80 && password.length >= 14 && !checks.common && !checks.sequence && !checks.repeated) score = 4;

            if (checks.common) score = 0;
            else if (checks.sequence || checks.repeated) score = Math.min(score, 2);
            if (password.length < 8) score = 0;

            return { score: score, entropy: entropy, checks: checks };
        }

        function passwordFeedback(password, result) {
            if (!password) return [];

            var messages = [];

            if (result.checks.common) messages.push('This is a commonly used password. Choose something unique.');
            if (password.length < 12) messages.push('Use at least 12 characters.');
            if (!result.checks.upper) messages.push('Add uppercase letters.');
            if (!result.checks.lower) messages.push('Add lowercase letters.');
            if (!result.checks.number) messages.push('Add numbers.');
            if (!result.checks.symbol) messages.push('Add symbols.');
            if (result.checks.sequence) messages.push('Avoid sequences such as "abcd", "1234", or "qwerty".');
            if (result.checks.repeated) messages.push('Avoid repeating the same character three or more times.');

            if (!messages.length && result.score === 4) {
                messages.push('Strong password. Store it in a password manager and never reuse it.');
            } else if (!messages.length && result.score === 3) {
                messages.push('Good password. A few more characters would make it stronger.');
            }

            return messages;
        }

        function updatePasswordAnalysis() {
            var password = pwInput.value;
            var result = analyzePassword(password);

            if (!password) {
                pwMeter.className = '';
                pwLabel.textContent = 'Start typing to see a score.';
                pwFeedback.replaceChildren();
                return;
            }

            pwMeter.className = 'score-' + result.score;
            pwLabel.textContent = scoreLabels[result.score] + ' - estimated entropy: ' + result.entropy + ' bits';

            pwFeedback.replaceChildren();
            passwordFeedback(password, result).forEach(function (message) {
                var item = document.createElement('li');
                item.textContent = message;
                pwFeedback.appendChild(item);
            });
        }

        pwInput.addEventListener('input', updatePasswordAnalysis);

        if (pwToggle) {
            pwToggle.addEventListener('click', function () {
                var isHidden = pwInput.type === 'password';
                pwInput.type = isHidden ? 'text' : 'password';
                pwToggle.setAttribute('aria-label', isHidden ? 'Hide password' : 'Show password');
            });
        }

        if (pwLength && pwLengthValue) {
            pwLength.addEventListener('input', function () {
                pwLengthValue.textContent = pwLength.value;
            });
        }

        function randomInt(max) {
            if (window.crypto && window.crypto.getRandomValues) {
                var values = new Uint32Array(1);
                var limit = Math.floor(0xFFFFFFFF / max) * max;
                do {
                    window.crypto.getRandomValues(values);
                } while (values[0] >= limit);
                return values[0] % max;
            }
            return Math.floor(Math.random() * max);
        }

        function generatePassword() {
            var length = parseInt(pwLength.value, 10) || 20;
            var sets = [];

            if (pwUpper && pwUpper.checked) sets.push('ABCDEFGHIJKLMNOPQRSTUVWXYZ');
            if (pwLower && pwLower.checked) sets.push('abcdefghijklmnopqrstuvwxyz');
            if (pwNumber && pwNumber.checked) sets.push('0123456789');
            if (pwSymbol && pwSymbol.checked) sets.push('!@#$%^&*()-_=+[]{};:,.<>?/');

            if (!sets.length) {
                setStatus(pwStatus, 'Select at least one character type.', 'error');
                return;
            }

            var allCharacters = sets.join('');
            var characters = [];

            sets.forEach(function (set) {
                characters.push(set[randomInt(set.length)]);
            });

            while (characters.length < length) {
                characters.push(allCharacters[randomInt(allCharacters.length)]);
            }

            for (var i = characters.length - 1; i > 0; i--) {
                var j = randomInt(i + 1);
                var temp = characters[i];
                characters[i] = characters[j];
                characters[j] = temp;
            }

            pwOutput.value = characters.slice(0, length).join('');
            setStatus(pwStatus, 'Generated locally with your browser\'s secure random generator.', 'success');
        }

        if (pwGenerate && pwOutput) {
            pwGenerate.addEventListener('click', generatePassword);
        }

        if (pwCopy && pwOutput) {
            pwCopy.addEventListener('click', function () {
                copyText(pwOutput.value, pwStatus);
            });
        }

        updatePasswordAnalysis();
    }

    /* ===== Encoder / decoder ===== */
    var encInput = byId('enc-input');
    var encFormat = byId('enc-format');
    var encAction = byId('enc-action');
    var encShift = byId('enc-shift');
    var encShiftField = byId('enc-shift-field');
    var encOutput = byId('enc-output');
    var encRun = byId('enc-run');
    var encSwap = byId('enc-swap');
    var encCopy = byId('enc-copy');
    var encStatus = byId('enc-status');

    if (encInput && encFormat && encAction && encOutput) {
        function encodeBase64(text) {
            var bytes = new TextEncoder().encode(text);
            var binary = '';
            bytes.forEach(function (byte) {
                binary += String.fromCharCode(byte);
            });
            return btoa(binary);
        }

        function decodeBase64(text) {
            var clean = text.replace(/\s+/g, '');
            if (!clean) throw new Error('Base64 input is empty.');
            var binary;
            try {
                binary = atob(clean);
            } catch (error) {
                throw new Error('That does not look like valid Base64.');
            }
            var bytes = new Uint8Array(binary.length);
            for (var i = 0; i < binary.length; i++) {
                bytes[i] = binary.charCodeAt(i);
            }
            return new TextDecoder().decode(bytes);
        }

        function encodeHex(text) {
            var bytes = new TextEncoder().encode(text);
            return Array.prototype.map.call(bytes, function (byte) {
                return byte.toString(16).padStart(2, '0');
            }).join('');
        }

        function decodeHex(text) {
            var clean = text.replace(/\s+/g, '');
            if (!/^[0-9a-fA-F]*$/.test(clean)) throw new Error('Hex input contains invalid characters.');
            if (clean.length % 2 !== 0) throw new Error('Hex input must have an even number of characters.');
            var bytes = new Uint8Array(clean.length / 2);
            for (var i = 0; i < bytes.length; i++) {
                bytes[i] = parseInt(clean.substr(i * 2, 2), 16);
            }
            return new TextDecoder().decode(bytes);
        }

        function caesar(text, shift) {
            var normalized = ((shift % 26) + 26) % 26;
            return text.replace(/[a-z]/gi, function (character) {
                var base = character <= 'Z' ? 65 : 97;
                return String.fromCharCode((character.charCodeAt(0) - base + normalized) % 26 + base);
            });
        }

        function updateShiftField() {
            if (!encShiftField) return;
            encShiftField.hidden = encFormat.value !== 'caesar';
        }

        function runEncoder() {
            var text = encInput.value;
            var format = encFormat.value;
            var action = encAction.value;

            if (!text) {
                encOutput.value = '';
                setStatus(encStatus, 'Enter some text first.', 'error');
                return;
            }

            try {
                var result;

                if (format === 'base64') {
                    result = action === 'encode' ? encodeBase64(text) : decodeBase64(text);
                } else if (format === 'hex') {
                    result = action === 'encode' ? encodeHex(text) : decodeHex(text);
                } else if (format === 'url') {
                    result = action === 'encode' ? encodeURIComponent(text) : decodeURIComponent(text);
                } else if (format === 'rot13') {
                    result = caesar(text, 13);
                } else {
                    var shift = parseInt(encShift.value, 10);
                    if (isNaN(shift) || shift < 1 || shift > 25) {
                        throw new Error('Shift must be between 1 and 25.');
                    }
                    result = caesar(text, action === 'encode' ? shift : -shift);
                }

                encOutput.value = result;
                setStatus(encStatus, 'Done. The result is ready to copy.', 'success');
            } catch (error) {
                encOutput.value = '';
                setStatus(encStatus, error.message || 'Could not process that input.', 'error');
            }
        }

        if (encRun) encRun.addEventListener('click', runEncoder);

        if (encFormat) {
            encFormat.addEventListener('change', function () {
                updateShiftField();
                setStatus(encStatus, '', '');
            });
        }

        if (encSwap) {
            encSwap.addEventListener('click', function () {
                if (!encOutput.value) {
                    setStatus(encStatus, 'There is no output to move yet.', 'error');
                    return;
                }
                encInput.value = encOutput.value;
                encOutput.value = '';
                setStatus(encStatus, 'Output moved to the input field.', 'success');
            });
        }

        if (encCopy) {
            encCopy.addEventListener('click', function () {
                copyText(encOutput.value, encStatus);
            });
        }

        updateShiftField();
    }

    /* ===== Hash generator ===== */
    var hashInput = byId('hash-input');
    var hashAlgo = byId('hash-algo');
    var hashRun = byId('hash-run');
    var hashOutput = byId('hash-output');
    var hashCompare = byId('hash-compare');
    var hashCopy = byId('hash-copy');
    var hashStatus = byId('hash-status');

    if (hashInput && hashAlgo && hashOutput) {
        function updateHashComparison() {
            if (!hashCompare) return;
            var expected = hashCompare.value.trim();
            if (!expected) return;
            if (!hashOutput.value) {
                setStatus(hashStatus, 'Generate a hash first, then compare.', 'error');
                return;
            }
            if (expected.toLowerCase() === hashOutput.value.toLowerCase()) {
                setStatus(hashStatus, 'Match: the hashes are identical.', 'success');
            } else {
                setStatus(hashStatus, 'No match: the hashes are different.', 'error');
            }
        }

        async function runHash() {
            var text = hashInput.value;

            if (!text) {
                hashOutput.value = '';
                setStatus(hashStatus, 'Enter text to hash.', 'error');
                return;
            }

            if (!window.crypto || !window.crypto.subtle) {
                setStatus(hashStatus, 'Web Crypto is unavailable. Use HTTPS or localhost to enable hashing.', 'error');
                return;
            }

            try {
                var data = new TextEncoder().encode(text);
                var digest = await window.crypto.subtle.digest(hashAlgo.value, data);
                var hex = Array.prototype.map.call(new Uint8Array(digest), function (byte) {
                    return byte.toString(16).padStart(2, '0');
                }).join('');

                hashOutput.value = hex;
                updateHashComparison();
                setStatus(hashStatus, hashAlgo.value + ' hash generated.', 'success');
            } catch (error) {
                hashOutput.value = '';
                setStatus(hashStatus, 'Could not generate the hash: ' + (error.message || 'unknown error'), 'error');
            }
        }

        if (hashRun) hashRun.addEventListener('click', runHash);

        if (hashCompare) {
            hashCompare.addEventListener('input', updateHashComparison);
        }

        if (hashCopy) {
            hashCopy.addEventListener('click', function () {
                copyText(hashOutput.value, hashStatus);
            });
        }
    }

    /* ===== Subnet calculator ===== */
    var subnetIp = byId('subnet-ip');
    var subnetPrefix = byId('subnet-prefix');
    var subnetRun = byId('subnet-run');
    var subnetExample = byId('subnet-example');
    var subnetStatus = byId('subnet-status');

    if (subnetIp && subnetPrefix) {
        function parseIPv4(value) {
            var parts = value.trim().split('.');
            if (parts.length !== 4) return null;

            var octets = [];
            for (var i = 0; i < parts.length; i++) {
                if (!/^\d{1,3}$/.test(parts[i])) return null;
                var octet = Number(parts[i]);
                if (octet < 0 || octet > 255) return null;
                octets.push(octet);
            }

            return ((octets[0] << 24) | (octets[1] << 16) | (octets[2] << 8) | octets[3]) >>> 0;
        }

        function intToIPv4(value) {
            return [
                (value >>> 24) & 255,
                (value >>> 16) & 255,
                (value >>> 8) & 255,
                value & 255
            ].join('.');
        }

        function clearSubnetResults() {
            ['subnet-cidr', 'subnet-mask', 'subnet-network', 'subnet-broadcast', 'subnet-range', 'subnet-total', 'subnet-hosts', 'subnet-wildcard'].forEach(function (id) {
                var element = byId(id);
                if (element) element.textContent = '-';
            });
        }

        function runSubnet() {
            var input = subnetIp.value.trim();
            var prefix = parseInt(subnetPrefix.value, 10);

            if (input.indexOf('/') !== -1) {
                var parts = input.split('/');
                input = parts[0];
                var parsedPrefix = parseInt(parts[1], 10);
                if (!isNaN(parsedPrefix)) prefix = parsedPrefix;
            }

            var ipValue = parseIPv4(input);

            if (ipValue === null) {
                clearSubnetResults();
                setStatus(subnetStatus, 'Enter a valid IPv4 address, for example 192.168.1.10.', 'error');
                return;
            }

            if (isNaN(prefix) || prefix < 0 || prefix > 32) {
                clearSubnetResults();
                setStatus(subnetStatus, 'Prefix length must be between 0 and 32.', 'error');
                return;
            }

            subnetIp.value = input;
            subnetPrefix.value = String(prefix);

            var mask = prefix === 0 ? 0 : (0xFFFFFFFF << (32 - prefix)) >>> 0;
            var network = (ipValue & mask) >>> 0;
            var wildcard = (~mask) >>> 0;
            var broadcast = (network | wildcard) >>> 0;
            var total = Math.pow(2, 32 - prefix);
            var usable;
            var first;
            var last;

            if (prefix === 32) {
                usable = 1;
                first = network;
                last = network;
            } else if (prefix === 31) {
                usable = 2;
                first = network;
                last = broadcast;
            } else {
                usable = total - 2;
                first = network + 1;
                last = broadcast - 1;
            }

            byId('subnet-cidr').textContent = intToIPv4(network) + '/' + prefix;
            byId('subnet-mask').textContent = intToIPv4(mask);
            byId('subnet-network').textContent = intToIPv4(network);
            byId('subnet-broadcast').textContent = intToIPv4(broadcast);
            byId('subnet-range').textContent = intToIPv4(first) + ' - ' + intToIPv4(last);
            byId('subnet-total').textContent = total.toLocaleString('en-US');
            byId('subnet-hosts').textContent = usable.toLocaleString('en-US');
            byId('subnet-wildcard').textContent = intToIPv4(wildcard);

            setStatus(subnetStatus, 'Subnet calculated. Prefix /' + prefix + ' gives ' + usable.toLocaleString('en-US') + ' usable host' + (usable === 1 ? '' : 's') + '.', 'success');
        }

        if (subnetRun) subnetRun.addEventListener('click', runSubnet);

        if (subnetExample) {
            subnetExample.addEventListener('click', function () {
                subnetIp.value = '192.168.1.10';
                subnetPrefix.value = '24';
                runSubnet();
            });
        }

        subnetIp.addEventListener('keydown', function (event) {
            if (event.key === 'Enter') runSubnet();
        });

        subnetPrefix.addEventListener('keydown', function (event) {
            if (event.key === 'Enter') runSubnet();
        });

        runSubnet();
    }

    /* ===== Learning progress ===== */
    var progressList = byId('progress-list');
    var progressCount = byId('progress-count');
    var progressPercent = byId('progress-percent');
    var progressFill = byId('progress-fill');
    var progressBar = byId('progress-bar');
    var progressReset = byId('progress-reset');

    if (progressList) {
        var progressBoxes = Array.prototype.slice.call(progressList.querySelectorAll('input[type="checkbox"]'));
        var progressKey = 'cyberhub-progress-v1';

        function readProgress() {
            try {
                var stored = localStorage.getItem(progressKey);
                var parsed = stored ? JSON.parse(stored) : {};
                return parsed && typeof parsed === 'object' ? parsed : {};
            } catch (error) {
                return {};
            }
        }

        function writeProgress(state) {
            try {
                localStorage.setItem(progressKey, JSON.stringify(state));
            } catch (error) {
                /* Progress still works for this session if storage is blocked. */
            }
        }

        function updateProgress(save) {
            var state = {};
            var completed = 0;

            progressBoxes.forEach(function (box) {
                state[box.getAttribute('data-topic')] = box.checked;
                if (box.checked) completed += 1;
            });

            var total = progressBoxes.length;
            var percent = total ? Math.round((completed / total) * 100) : 0;

            if (progressCount) progressCount.textContent = completed + ' of ' + total + ' complete';
            if (progressPercent) progressPercent.textContent = percent + '%';
            if (progressFill) progressFill.style.width = percent + '%';
            if (progressBar) progressBar.setAttribute('aria-valuenow', String(completed));

            if (save) writeProgress(state);
        }

        var savedProgress = readProgress();
        progressBoxes.forEach(function (box) {
            box.checked = Boolean(savedProgress[box.getAttribute('data-topic')]);
            box.addEventListener('change', function () {
                updateProgress(true);
            });
        });

        if (progressReset) {
            progressReset.addEventListener('click', function () {
                progressBoxes.forEach(function (box) {
                    box.checked = false;
                });
                try {
                    localStorage.removeItem(progressKey);
                } catch (error) {
                    /* Ignore storage errors. */
                }
                updateProgress(false);
            });
        }

        updateProgress(false);
    }

    /* ===== Phishing quiz ===== */
    var quizSender = byId('quiz-sender');
    var quizSubject = byId('quiz-subject');
    var quizBody = byId('quiz-body');
    var quizActions = byId('quiz-actions');
    var quizFeedback = byId('quiz-feedback');
    var quizNext = byId('quiz-next');
    var quizProgress = byId('quiz-progress');
    var quizScoreElement = byId('quiz-score');

    if (quizSender && quizSubject && quizBody && quizActions) {
        var quizData = [
            {
                sender: 'IT Helpdesk <it-support@company-secure-login.com>',
                subject: 'Action required: verify your password',
                body: 'We are upgrading our email system. Click the link below and confirm your password within 24 hours or your account will be locked.',
                suspicious: true,
                explanation: 'It asks for your password, uses urgency, and the domain is a look-alike rather than your real company domain.'
            },
            {
                sender: 'GitHub <noreply@github.com>',
                subject: 'New sign-in to your account',
                body: 'A new sign-in was detected on your account. If this was you, no action is needed. If not, review your security settings from your dashboard.',
                suspicious: false,
                explanation: 'This is a standard notification. It does not ask for a password or an unexpected attachment, and it tells you where to check safely.'
            },
            {
                sender: 'CEO <ceo@company-mail.net>',
                subject: 'Quick favor',
                body: 'I am in a meeting and need you to buy six gift cards for a client. Send me the codes as soon as possible and keep this confidential.',
                suspicious: true,
                explanation: 'Gift-card requests, urgency, and secrecy are classic signs of business email compromise.'
            },
            {
                sender: 'Security Newsletter <news@securityweekly.example>',
                subject: 'This week in security',
                body: 'Your weekly digest is ready. Read the latest articles or unsubscribe using the link at the bottom of this email.',
                suspicious: false,
                explanation: 'A newsletter you subscribed to, with no request for credentials or sensitive information.'
            },
            {
                sender: 'Bank Alert <alerts@bank-security-check.com>',
                subject: 'Unusual activity on your account',
                body: 'Dear customer, we noticed unusual activity. Verify your identity by entering your card number and PIN at the link below.',
                suspicious: true,
                explanation: 'A generic greeting, a look-alike domain, and a request for card details and a PIN are strong phishing indicators.'
            },
            {
                sender: 'HR Department <hr@company-payroll.net>',
                subject: 'Your updated salary document',
                body: 'Please open the attached salary_update.pdf.exe to review your new salary.',
                suspicious: true,
                explanation: 'An executable disguised as a PDF is dangerous. Unexpected attachments should be verified before opening.'
            }
        ];

        var quizIndex = 0;
        var quizScore = 0;
        var quizAnswered = false;

        function updateQuizMeta() {
            if (quizProgress) {
                quizProgress.textContent = quizIndex < quizData.length
                    ? 'Question ' + (quizIndex + 1) + ' of ' + quizData.length
                    : 'Complete';
            }
            if (quizScoreElement) quizScoreElement.textContent = 'Score: ' + quizScore;
        }

        function setQuizButtonsEnabled(enabled) {
            Array.prototype.forEach.call(quizActions.querySelectorAll('button'), function (button) {
                button.disabled = !enabled;
            });
        }

        function renderQuiz() {
            quizFeedback.textContent = '';
            quizFeedback.className = 'quiz-feedback';

            if (quizIndex >= quizData.length) {
                quizSender.textContent = 'Quiz complete';
                quizSubject.textContent = 'You scored ' + quizScore + ' out of ' + quizData.length;
                quizBody.textContent = 'Review the explanations above, then try again or explore the glossary to keep learning.';
                quizActions.hidden = true;
                if (quizNext) {
                    quizNext.hidden = false;
                    quizNext.textContent = 'Restart quiz';
                }
                updateQuizMeta();
                return;
            }

            var item = quizData[quizIndex];
            quizSender.textContent = item.sender;
            quizSubject.textContent = item.subject;
            quizBody.textContent = item.body;
            quizActions.hidden = false;
            setQuizButtonsEnabled(true);
            if (quizNext) {
                quizNext.hidden = true;
                quizNext.textContent = quizIndex === quizData.length - 1 ? 'See results' : 'Next question';
            }
            updateQuizMeta();
        }

        function answerQuiz(answer) {
            if (quizAnswered || quizIndex >= quizData.length) return;

            quizAnswered = true;
            var item = quizData[quizIndex];
            var correctAnswer = item.suspicious ? 'suspicious' : 'safe';
            var isCorrect = answer === correctAnswer;

            if (isCorrect) quizScore += 1;

            quizFeedback.textContent = (isCorrect ? 'Correct. ' : 'Not quite. ') + item.explanation;
            quizFeedback.className = 'quiz-feedback ' + (isCorrect ? 'correct' : 'incorrect');
            setQuizButtonsEnabled(false);

            if (quizNext) {
                quizNext.hidden = false;
                quizNext.textContent = quizIndex === quizData.length - 1 ? 'See results' : 'Next question';
            }

            updateQuizMeta();
        }

        Array.prototype.forEach.call(quizActions.querySelectorAll('button[data-answer]'), function (button) {
            button.addEventListener('click', function () {
                answerQuiz(button.getAttribute('data-answer'));
            });
        });

        if (quizNext) {
            quizNext.addEventListener('click', function () {
                if (quizIndex >= quizData.length) {
                    quizIndex = 0;
                    quizScore = 0;
                } else {
                    quizIndex += 1;
                }
                quizAnswered = false;
                renderQuiz();
            });
        }

        renderQuiz();
    }

    /* ===== Searchable reference ===== */
    var refSearch = byId('ref-search');
    var refList = byId('ref-list');
    var refTabs = Array.prototype.slice.call(document.querySelectorAll('.ref-tab'));
    var activeRef = 'glossary';

    if (refSearch && refList) {
        var glossary = [
            { term: 'Phishing', category: 'Threat', description: 'Fraudulent messages that trick people into revealing information or clicking malicious links.' },
            { term: 'Malware', category: 'Threat', description: 'Software designed to harm, disrupt, or gain unauthorized access to a device.' },
            { term: 'Ransomware', category: 'Threat', description: 'Malware that encrypts data and demands payment to restore access.' },
            { term: 'Social engineering', category: 'Threat', description: 'Manipulating people into breaking normal security procedures.' },
            { term: 'Vulnerability', category: 'Concept', description: 'A weakness that can be exploited to compromise a system.' },
            { term: 'Zero-day', category: 'Threat', description: 'A vulnerability with no available patch or public fix yet.' },
            { term: 'Firewall', category: 'Defense', description: 'Filters network traffic based on a set of security rules.' },
            { term: 'VPN', category: 'Network', description: 'An encrypted tunnel between a device and a network.' },
            { term: 'DNS', category: 'Network', description: 'Translates domain names into IP addresses.' },
            { term: 'TCP/IP', category: 'Network', description: 'The core protocols that power communication on the internet.' },
            { term: 'Subnet', category: 'Network', description: 'A smaller network created by dividing a larger network.' },
            { term: 'Port', category: 'Network', description: 'A numbered endpoint used by a network service.' },
            { term: 'Encryption', category: 'Concept', description: 'Converting plaintext into ciphertext to protect confidentiality.' },
            { term: 'Hashing', category: 'Concept', description: 'A one-way transformation used to verify data integrity.' },
            { term: 'MFA', category: 'Defense', description: 'Multi-factor authentication: requiring two or more verification factors.' },
            { term: 'SOC', category: 'Defense', description: 'Security Operations Center: the team that monitors and responds to threats.' },
            { term: 'SIEM', category: 'Defense', description: 'A platform that collects and correlates logs for security monitoring.' },
            { term: 'IDS/IPS', category: 'Defense', description: 'Tools that detect, and optionally block, suspicious network activity.' },
            { term: 'CIA triad', category: 'Concept', description: 'Confidentiality, integrity, and availability: the three core security goals.' },
            { term: 'Patch', category: 'Defense', description: 'A software update that fixes a vulnerability or bug.' }
        ];

        var linuxCommands = [
            { command: 'ls', category: 'Files', description: 'List files and directories.', example: 'ls -la' },
            { command: 'cd', category: 'Files', description: 'Change the current directory.', example: 'cd /var/log' },
            { command: 'pwd', category: 'Files', description: 'Print the current working directory.', example: 'pwd' },
            { command: 'cat', category: 'Files', description: 'Display the contents of a file.', example: 'cat notes.txt' },
            { command: 'less', category: 'Files', description: 'Read a file one page at a time.', example: 'less /var/log/syslog' },
            { command: 'head', category: 'Files', description: 'Show the first lines of a file.', example: 'head -n 20 access.log' },
            { command: 'tail', category: 'Files', description: 'Show the last lines of a file.', example: 'tail -f auth.log' },
            { command: 'grep', category: 'Search', description: 'Search text using patterns.', example: 'grep "Failed" auth.log' },
            { command: 'find', category: 'Search', description: 'Search for files and directories.', example: 'find . -name "*.log"' },
            { command: 'chmod', category: 'Permissions', description: 'Change file permissions.', example: 'chmod 600 secret.txt' },
            { command: 'chown', category: 'Permissions', description: 'Change file ownership.', example: 'sudo chown user:user file.txt' },
            { command: 'ps', category: 'Processes', description: 'List running processes.', example: 'ps aux' },
            { command: 'top', category: 'Processes', description: 'Monitor processes and resource usage.', example: 'top' },
            { command: 'kill', category: 'Processes', description: 'Send a signal to a process.', example: 'kill -9 1234' },
            { command: 'sudo', category: 'System', description: 'Run a command with elevated privileges.', example: 'sudo apt update' },
            { command: 'apt', category: 'Packages', description: 'Install and manage packages on Debian-based systems.', example: 'sudo apt install nmap' },
            { command: 'systemctl', category: 'System', description: 'Manage system services.', example: 'sudo systemctl status ssh' },
            { command: 'journalctl', category: 'System', description: 'Read system logs managed by systemd.', example: 'journalctl -xe' },
            { command: 'ip', category: 'Network', description: 'Show and manage network interfaces and routes.', example: 'ip addr show' },
            { command: 'ping', category: 'Network', description: 'Test connectivity to a host.', example: 'ping -c 4 example.com' },
            { command: 'ss', category: 'Network', description: 'Show network sockets and listening ports.', example: 'ss -tulpn' },
            { command: 'ssh', category: 'Network', description: 'Connect to a remote host securely.', example: 'ssh user@192.168.1.10' },
            { command: 'scp', category: 'Network', description: 'Copy files over SSH.', example: 'scp file.txt user@host:/tmp/' },
            { command: 'tar', category: 'Files', description: 'Create or extract archive files.', example: 'tar -czf backup.tar.gz folder/' },
            { command: 'man', category: 'System', description: 'Read the manual page for a command.', example: 'man grep' }
        ];

        function currentReferenceData() {
            return activeRef === 'glossary' ? glossary : linuxCommands;
        }

        function renderReference() {
            var query = refSearch.value.trim().toLowerCase();
            var items = currentReferenceData().filter(function (item) {
                return Object.keys(item).some(function (key) {
                    return String(item[key]).toLowerCase().indexOf(query) !== -1;
                });
            });

            refList.replaceChildren();

            if (!items.length) {
                var empty = document.createElement('p');
                empty.className = 'ref-empty';
                empty.textContent = 'No matches found. Try another search.';
                refList.appendChild(empty);
                return;
            }

            items.forEach(function (item) {
                var article = document.createElement('article');
                article.className = 'ref-item';

                var heading = document.createElement('h4');
                heading.appendChild(document.createTextNode(activeRef === 'glossary' ? item.term : item.command));

                var category = document.createElement('span');
                category.className = 'ref-category';
                category.textContent = item.category;
                heading.appendChild(category);
                article.appendChild(heading);

                var description = document.createElement('p');
                description.textContent = item.description;
                article.appendChild(description);

                if (item.example) {
                    var example = document.createElement('code');
                    example.textContent = item.example;
                    article.appendChild(example);
                }

                refList.appendChild(article);
            });
        }

        function activateRefTab(tab) {
            activeRef = tab.id === 'ref-tab-commands' ? 'commands' : 'glossary';

            refTabs.forEach(function (button) {
                var selected = button === tab;
                button.setAttribute('aria-selected', String(selected));
                button.tabIndex = selected ? 0 : -1;
            });

            refSearch.placeholder = activeRef === 'glossary' ? 'Search glossary...' : 'Search Linux commands...';
            refList.setAttribute('aria-labelledby', tab.id);
            renderReference();
        }

        refTabs.forEach(function (tab, index) {
            tab.addEventListener('click', function () {
                activateRefTab(tab);
            });

            tab.addEventListener('keydown', function (event) {
                var nextIndex = null;

                if (event.key === 'ArrowRight') nextIndex = (index + 1) % refTabs.length;
                else if (event.key === 'ArrowLeft') nextIndex = (index - 1 + refTabs.length) % refTabs.length;
                else if (event.key === 'Home') nextIndex = 0;
                else if (event.key === 'End') nextIndex = refTabs.length - 1;

                if (nextIndex === null) return;
                event.preventDefault();
                refTabs[nextIndex].focus();
                activateRefTab(refTabs[nextIndex]);
            });
        });

        refSearch.addEventListener('input', renderReference);
        renderReference();
    }
})();
