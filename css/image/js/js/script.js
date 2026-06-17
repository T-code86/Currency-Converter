// Live production dataset containing world regions, tickers, and cryptocurrencies
    let currencyData = [
        { code: "USD", name: "US Dollar", flagCode: "us", rateToUSD: 1 },
        { code: "NGN", name: "Nigerian Naira", flagCode: "ng", rateToUSD: 1355 },
        { code: "EUR", name: "Euro", flagCode: "eu", rateToUSD: 0.92 },
        { code: "GBP", name: "British Pound", flagCode: "gb", rateToUSD: 0.78 },
        { code: "INR", name: "Indian Rupee", flagCode: "in", rateToUSD: 83.5 },
        { code: "BTC", name: "Bitcoin", flagCode: "btc", rateToUSD: 0.000015 },
        { code: "ETH", name: "Ethereum", flagCode: "eth", rateToUSD: 0.0003 },
        { code: "ZAR", name: "South African Rand", flagCode: "za", rateToUSD: 18.4 }
    ];

    // Map linking global standards to descriptive titles and image keys
    const currencyMetaMap = {
        "USD": { name: "US Dollar", flagCode: "us" },
        "NGN": { name: "Nigerian Naira", flagCode: "ng" },
        "EUR": { name: "Euro", flagCode: "eu" },
        "GBP": { name: "British Pound", flagCode: "gb" },
        "INR": { name: "Indian Rupee", flagCode: "in" },
        "AUD": { name: "Australian Dollar", flagCode: "au" },
        "CAD": { name: "Canadian Dollar", flagCode: "ca" },
        "JPY": { name: "Japanese Yen", flagCode: "jp" },
        "CNY": { name: "Chinese Yuan", flagCode: "cn" },
        "ZAR": { name: "South African Rand", flagCode: "za" },
        "GHS": { name: "Ghanaian Cedi", flagCode: "gh" },
        "KES": { name: "Kenyan Shilling", flagCode: "ke" },
        "BTC": { name: "Bitcoin", flagCode: "btc" },
        "ETH": { name: "Ethereum", flagCode: "eth" },
        "USDT": { name: "Tether", flagCode: "usdt" },
        "SOL": { name: "Solana", flagCode: "sol" }
    };

    // Generates an external image node for flags or fallbacks for crypto
    function getFlagHTML(item) {
        const code = item.flagCode || item.code.toLowerCase();
        
        // Check if it's a cryptocurrency
        if (["btc", "eth", "usdt", "sol"].includes(code)) {
            const cryptoSymbols = { btc: "₿", eth: "Ξ", usdt: "💵", sol: "☀️" };
            return `<div class="crypto-icon">${cryptoSymbols[code] || "🪙"}</div>`;
        }
        
        // Generate secure cross-platform responsive SVG element structure 
        return `<img class="flag-img" src="https://flagcdn.com/${code}.svg" alt="${item.code} Flag" onerror="this.src='https://flagcdn.com/un.svg'">`;
    }

    // Layout Configuration State
    let currentInput = "4000";
    let activeTarget = "source";
    let sourceCurrency = currencyData[0]; // USD Default
    let targetCurrency = currencyData[1]; // NGN Default

    // DOM Selections
    const sourceDisplay = document.getElementById('source-display');
    const targetDisplay = document.getElementById('target-display');
    const sourceCode = document.getElementById('source-code');
    const targetCode = document.getElementById('target-code');
    const sourceFlag = document.getElementById('source-flag');
    const targetFlag = document.getElementById('target-flag');
    const modal = document.getElementById('currency-modal');
    const currencyListContainer = document.getElementById('currency-list-container');
    const searchInput = document.getElementById('search-input');
    let selectionTargetMode = "source";

    async function init() {
        await fetchLiveRates();
        updateUI();
        buildCurrencyList(currencyData);
        setupEventListeners();
    }

    async function fetchLiveRates() {
        try {
            const res = await fetch('https://open.er-api.com/v6/latest/USD');
            const data = await res.json();
            
            if (data && data.rates) {
                const freshList = [];
                for (const [code, rate] of Object.entries(data.rates)) {
                    const meta = currencyMetaMap[code] || { name: `${code} Currency`, flagCode: code.toLowerCase().slice(0,2) };
                    freshList.push({
                        code: code,
                        name: meta.name,
                        flagCode: meta.flagCode,
                        rateToUSD: rate
                    });
                }
                
                // Push missing fallback coins dynamically
                if(!data.rates['BTC']) freshList.push({ code: "BTC", name: "Bitcoin", flagCode: "btc", rateToUSD: 0.000015 });
                if(!data.rates['ETH']) freshList.push({ code: "ETH", name: "Ethereum", flagCode: "eth", rateToUSD: 0.0003 });

                currencyData = freshList;
                sourceCurrency = currencyData.find(c => c.code === sourceCurrency.code) || currencyData[0];
                targetCurrency = currencyData.find(c => c.code === targetCurrency.code) || currencyData[1];
            }
        } catch (error) {
            console.warn("API disconnect. Falling back to default system arrays:", error);
        }
    }

    function formatNum(val) {
        if(!val || val === "0") return "0";
        let pieces = val.split('.');
        pieces[0] = parseInt(pieces[0], 10).toLocaleString('en-US');
        return pieces.join('.');
    }

    function updateUI() {
        if (activeTarget === "source") {
            sourceDisplay.textContent = formatNum(currentInput);
            let numericValue = parseFloat(currentInput) || 0;
            let baseInUSD = numericValue / sourceCurrency.rateToUSD;
            let converted = baseInUSD * targetCurrency.rateToUSD;
            targetDisplay.textContent = formatNum(converted.toFixed(2).replace(/\.00$/, ''));
        } else {
            targetDisplay.textContent = formatNum(currentInput);
            let numericValue = parseFloat(currentInput) || 0;
            let baseInUSD = numericValue / targetCurrency.rateToUSD;
            let converted = baseInUSD * sourceCurrency.rateToUSD;
            sourceDisplay.textContent = formatNum(converted.toFixed(2).replace(/\.00$/, ''));
        }

        sourceCode.textContent = sourceCurrency.code;
        sourceFlag.innerHTML = getFlagHTML(sourceCurrency);
        targetCode.textContent = targetCurrency.code;
        targetFlag.innerHTML = getFlagHTML(targetCurrency);

        const rateRelation = (1 / sourceCurrency.rateToUSD) * targetCurrency.rateToUSD;
        document.getElementById('rate-conversion').textContent = `1 ${sourceCurrency.code} = ${rateRelation.toLocaleString('en-US', {maximumFractionDigits: 4})} ${targetCurrency.code}`;
    }

    function buildCurrencyList(list) {
        currencyListContainer.innerHTML = "";
        list.forEach(item => {
            const li = document.createElement('li');
            li.className = "currency-item";
            li.innerHTML = `
                <div class="currency-name-group">
                    <div class="flag">${getFlagHTML(item)}</div>
                    <div>${item.name}</div>
                </div>
                <div class="item-code">${item.code}</div>
            `;
            li.addEventListener('click', () => selectCurrency(item));
            currencyListContainer.appendChild(li);
        });
    }

    function selectCurrency(item) {
        if (selectionTargetMode === "source") {
            sourceCurrency = item;
        } else {
            targetCurrency = item;
        }
        closeModalWindow();
        updateUI();
    }

    function openModalWindow(mode) {
        selectionTargetMode = mode;
        modal.classList.add('open');
        searchInput.value = "";
        buildCurrencyList(currencyData);
        searchInput.focus();
    }

    function closeModalWindow() {
        modal.classList.remove('open');
    }

    function handleKeypadInput(key) {
        if (key >= '0' && key <= '9') {
            if (currentInput === "0") currentInput = key;
            else currentInput += key;
        } else if (key === '.') {
            if (!currentInput.includes('.')) currentInput += '.';
        } else if (key === 'C') {
            currentInput = "0";
        } else if (key === 'back') {
            if (currentInput.length > 1) currentInput = currentInput.slice(0, -1);
            else currentInput = "0";
        } else if (key === 'swap') {
            let temp = sourceCurrency;
            sourceCurrency = targetCurrency;
            targetCurrency = temp;
            currentInput = activeTarget === "source" ? sourceDisplay.textContent.replace(/,/g, '') : targetDisplay.textContent.replace(/,/g, '');
        }
        updateUI();
    }

    function setupEventListeners() {
        document.getElementById('source-trigger').addEventListener('click', () => {
            activeTarget = "source";
            document.getElementById('source-trigger').classList.add('active-row');
            document.getElementById('target-trigger').classList.remove('active-row');
            currentInput = sourceDisplay.textContent.replace(/,/g, '');
        });

        document.getElementById('target-trigger').addEventListener('click', () => {
            activeTarget = "target";
            document.getElementById('target-trigger').classList.add('active-row');
            document.getElementById('source-trigger').classList.remove('active-row');
            currentInput = targetDisplay.textContent.replace(/,/g, '');
        });

        sourceFlag.addEventListener('click', (e) => { e.stopPropagation(); openModalWindow("source"); });
        targetFlag.addEventListener('click', (e) => { e.stopPropagation(); openModalWindow("target"); });
        document.getElementById('close-modal').addEventListener('click', closeModalWindow);

        document.querySelectorAll('.btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const key = btn.getAttribute('data-key');
                handleKeypadInput(key);
            });
        });

        document.getElementById('clear-all').addEventListener('click', async () => {
            document.getElementById('rate-conversion').textContent = "Updating live rates...";
            await fetchLiveRates();
            currentInput = "0";
            updateUI();
        });

        searchInput.addEventListener('input', (e) => {
            const query = e.target.value.toLowerCase();
            const filtered = currencyData.filter(c => 
                c.name.toLowerCase().includes(query) || 
                c.code.toLowerCase().includes(query)
            );
            buildCurrencyList(filtered);
        });
    }

    init();