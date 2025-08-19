document.addEventListener('DOMContentLoaded', () => {
    const productionDateInput = document.getElementById('production-date');
    const characteristicsContainer = document.getElementById('characteristics-container');
    const saveButton = document.getElementById('save-button');
    const clearButton = document.getElementById('clear-button');
    const historyList = document.getElementById('history-list');

    const productNameInput = document.getElementById('product-name');
    const productCodeInput = document.getElementById('product-code');
    const productDescriptionNewInput = document.getElementById('product-description-new');
    const saveProductButton = document.getElementById('save-product-button');
    const productList = document.getElementById('product-list');

    const userNameInput = document.getElementById('user-name');
    const userEmailInput = document.getElementById('user-email');
    const userPasswordInput = document.getElementById('user-password');
    const userAccessLevelSelect = document.getElementById('user-access-level');
    const saveUserButton = document.getElementById('save-user-button');
    const userList = document.getElementById('user-list');

    const generateExcelReportButton = document.getElementById('generate-excel-report');
    const generatePdfReportButton = document.getElementById('generate-pdf-report');

    const characteristics = [
        { name: 'Espessura', unit: 'μm' },
        { name: 'Espessura Dupla', unit: 'μm' },
        { name: 'Gramatura', unit: 'g/m²' },
        { name: 'Largura Total', unit: 'mm' },
        { name: 'Largura Aparente', unit: 'mm' },
        { name: 'Contração', unit: '%' },
        { name: 'Tratamento Dynas', unit: 'dyn/cm' },
        { name: 'COF 0 hora', unit: '' },
        { name: 'COF 2 horas', unit: '' },
        { name: 'COF 24 horas', unit: '' },
        { name: 'Sanfona', unit: 'mm' },
        { name: 'Estática', unit: 'kV' },
        { name: 'Passo', unit: 'mm' },
        { name: 'Dist. Foto Cél', unit: 'mm' },
        { name: 'Opacidade', unit: '' },
        { name: 'Desencontro', unit: '' }
    ];

    // Tab switching logic
    document.querySelectorAll('.tab-button').forEach(button => {
        button.addEventListener('click', () => {
            document.querySelectorAll('.tab-button').forEach(btn => btn.classList.remove('active'));
            document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));

            button.classList.add('active');
            document.getElementById(button.dataset.tab).classList.add('active');
        });
    });

    // Preenche a data de produção automaticamente
    productionDateInput.valueAsDate = new Date();

    // Renderiza as características técnicas
    characteristics.forEach(char => {
        const div = document.createElement('div');
        div.classList.add('characteristic-item');
        div.innerHTML = `
            <label>${char.name} ${char.unit ? `(${char.unit})` : ''}:</label>
            <input type="number" class="measurement-input" data-char="${char.name}" data-index="0">
            <input type="number" class="measurement-input" data-char="${char.name}" data-index="1">
            <input type="number" class="measurement-input" data-char="${char.name}" data-index="2">
            <div class="calculated-value" data-char="${char.name}" data-type="min">Min: -</div>
            <div class="calculated-value" data-char="${char.name}" data-type="max">Max: -</div>
            <div class="calculated-value" data-char="${char.name}" data-type="avg">Média: -</div>
            <div class="calculated-value" data-char="${char.name}" data-type="range">Range: -</div>
        `;
        characteristicsContainer.appendChild(div);
    });

    // Função para calcular e exibir min, max, média e range
    const calculateStats = (charName) => {
        const inputs = document.querySelectorAll(`.measurement-input[data-char="${charName}"]`);
        const values = Array.from(inputs)
            .map(input => parseFloat(input.value))
            .filter(value => !isNaN(value));

        const minElement = document.querySelector(`.calculated-value[data-char="${charName}"][data-type="min"]`);
        const maxElement = document.querySelector(`.calculated-value[data-char="${charName}"][data-type="max"]`);
        const avgElement = document.querySelector(`.calculated-value[data-char="${charName}"][data-type="avg"]`);
        const rangeElement = document.querySelector(`.calculated-value[data-char="${charName}"][data-type="range"]`);

        if (values.length > 0) {
            const min = Math.min(...values);
            const max = Math.max(...values);
            const avg = values.reduce((sum, val) => sum + val, 0) / values.length;
            const range = max - min;

            minElement.textContent = `Min: ${min.toFixed(2)}`;
            maxElement.textContent = `Max: ${max.toFixed(2)}`;
            avgElement.textContent = `Média: ${avg.toFixed(2)}`;
            rangeElement.textContent = `Range: ${range.toFixed(2)}`;
        } else {
            minElement.textContent = 'Min: -';
            maxElement.textContent = 'Max: -';
            avgElement.textContent = 'Média: -';
            rangeElement.textContent = 'Range: -';
        }
    };

    // Adiciona listeners para os inputs de medição
    characteristicsContainer.addEventListener('input', (event) => {
        if (event.target.classList.contains('measurement-input')) {
            const charName = event.target.dataset.char;
            calculateStats(charName);

            // Validação de borda
            if (event.target.value.trim() === '') {
                event.target.classList.remove('valid', 'invalid');
            } else if (!isNaN(parseFloat(event.target.value))) {
                event.target.classList.add('valid');
                event.target.classList.remove('invalid');
            } else {
                event.target.classList.add('invalid');
                event.target.classList.remove('valid');
            }
        }
    });

    // Função para limpar o formulário de registro de testes
    const clearForm = () => {
        document.getElementById('inspector').value = '';
        document.getElementById('product-description').value = '';
        document.getElementById('lot-ext').value = '';
        document.getElementById('lot-imp').value = '';
        document.getElementById('lot-acab').value = '';
        productionDateInput.valueAsDate = new Date();

        document.querySelectorAll('.measurement-input').forEach(input => {
            input.value = '';
            input.classList.remove('valid', 'invalid');
        });

        characteristics.forEach(char => calculateStats(char.name)); // Limpa os cálculos
    };

    clearButton.addEventListener('click', clearForm);

    // Gerenciamento de dados (LocalStorage) para registros de testes
    let records = JSON.parse(localStorage.getItem('plasticFilmTests')) || [];

    const saveRecord = () => {
        const inspector = document.getElementById('inspector').value;
        const productDescription = document.getElementById('product-description').value;
        const lotExt = document.getElementById('lot-ext').value;
        const lotImp = document.getElementById('lot-imp').value;
        const lotAcab = document.getElementById('lot-acab').value;
        const productionDate = productionDateInput.value;

        if (!inspector || !productDescription || !lotExt) {
            alert('Por favor, preencha os campos obrigatórios: Inspetor(a), Descrição do Produto e Lote/Ext.');
            return;
        }

        const newRecord = {
            id: Date.now(),
            timestamp: new Date().toLocaleString(),
            header: {
                inspector,
                productDescription,
                lotExt,
                lotImp,
                lotAcab,
                productionDate
            },
            measurements: {}
        };

        characteristics.forEach(char => {
            const inputs = document.querySelectorAll(`.measurement-input[data-char="${char.name}"]`);
            const values = Array.from(inputs).map(input => {
                const val = parseFloat(input.value);
                return isNaN(val) ? null : val;
            });

            const validValues = values.filter(v => v !== null);

            if (validValues.length > 0) {
                const min = Math.min(...validValues);
                const max = Math.max(...validValues);
                const avg = validValues.reduce((sum, val) => sum + val, 0) / validValues.length;
                const range = max - min;

                newRecord.measurements[char.name] = {
                    values: values,
                    min: min.toFixed(2),
                    max: max.toFixed(2),
                    avg: avg.toFixed(2),
                    range: range.toFixed(2),
                    unit: char.unit
                };
            }
        });

        records.unshift(newRecord); // Adiciona no início para os mais recentes aparecerem primeiro
        localStorage.setItem('plasticFilmTests', JSON.stringify(records));
        renderHistory();
        clearForm();
        alert('Registro salvo com sucesso!');
    };

    saveButton.addEventListener('click', saveRecord);

    const renderHistory = () => {
        historyList.innerHTML = '';
        if (records.length === 0) {
            historyList.innerHTML = '<p>Nenhum registro encontrado.</p>';
            return;
        }

        records.forEach(record => {
            const div = document.createElement('div');
            div.classList.add('history-item');
            div.innerHTML = `
                <h3>Registro #${record.id} - ${record.timestamp}</h3>
                <p><strong>Inspetor(a):</strong> ${record.header.inspector}</p>
                <p><strong>Produto:</strong> ${record.header.productDescription}</p>
                <p><strong>Lote/Ext:</strong> ${record.header.lotExt}</p>
                <p><strong>Data de Produção:</strong> ${record.header.productionDate}</p>
                <h4>Medições:</h4>
                <table class="summary-table">
                    <thead>
                        <tr>
                            <th>Característica</th>
                            <th>Valores</th>
                            <th>Min</th>
                            <th>Max</th>
                            <th>Média</th>
                            <th>Range</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${Object.entries(record.measurements).map(([key, value]) => `
                            <tr>
                                <td>${key} ${value.unit ? `(${value.unit})` : ''}</td>
                                <td>${value.values.filter(v => v !== null).join(', ')}</td>
                                <td>${value.min}</td>
                                <td>${value.max}</td>
                                <td>${value.avg}</td>
                                <td>${value.range}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            `;
            historyList.appendChild(div);
        });
    };

    // Gerenciamento de dados (LocalStorage) para produtos
    let products = JSON.parse(localStorage.getItem('plasticFilmProducts')) || [];

    const saveProduct = () => {
        const name = productNameInput.value.trim();
        const code = productCodeInput.value.trim();
        const description = productDescriptionNewInput.value.trim();

        if (!name || !code) {
            alert('Por favor, preencha o Nome e o Código do Produto.');
            return;
        }

        const newProduct = {
            id: Date.now(),
            name,
            code,
            description
        };

        products.unshift(newProduct);
        localStorage.setItem('plasticFilmProducts', JSON.stringify(products));
        renderProducts();
        productNameInput.value = '';
        productCodeInput.value = '';
        productDescriptionNewInput.value = '';
        alert('Produto salvo com sucesso!');
    };

    const renderProducts = () => {
        productList.innerHTML = '';
        if (products.length === 0) {
            productList.innerHTML = '<p>Nenhum produto cadastrado.</p>';
            return;
        }
        products.forEach(product => {
            const li = document.createElement('li');
            li.innerHTML = `
                <span>${product.name} (${product.code}) - ${product.description}</span>
                <button data-id="${product.id}">Excluir</button>
            `;
            productList.appendChild(li);
        });

        productList.querySelectorAll('button').forEach(button => {
            button.addEventListener('click', (event) => {
                const idToDelete = parseInt(event.target.dataset.id);
                products = products.filter(p => p.id !== idToDelete);
                localStorage.setItem('plasticFilmProducts', JSON.stringify(products));
                renderProducts();
            });
        });
    };

    saveProductButton.addEventListener('click', saveProduct);

    // Gerenciamento de dados (LocalStorage) para usuários
    let users = JSON.parse(localStorage.getItem('plasticFilmUsers')) || [];

    const saveUser = () => {
        const name = userNameInput.value.trim();
        const email = userEmailInput.value.trim();
        const password = userPasswordInput.value.trim();
        const accessLevel = userAccessLevelSelect.value;

        if (!name || !email || !password || !accessLevel) {
            alert('Por favor, preencha todos os campos do usuário.');
            return;
        }

        const newUser = {
            id: Date.now(),
            name,
            email,
            password, // In a real application, hash passwords!
            accessLevel
        };

        users.unshift(newUser);
        localStorage.setItem('plasticFilmUsers', JSON.stringify(users));
        renderUsers();
        userNameInput.value = '';
        userEmailInput.value = '';
        userPasswordInput.value = '';
        userAccessLevelSelect.value = '';
        alert('Usuário salvo com sucesso!');
    };

    const renderUsers = () => {
        userList.innerHTML = '';
        if (users.length === 0) {
            userList.innerHTML = '<p>Nenhum usuário cadastrado.</p>';
            return;
        }
        users.forEach(user => {
            const li = document.createElement('li');
            li.innerHTML = `
                <span>${user.name} (${user.email}) - Nível: ${user.accessLevel}</span>
                <button data-id="${user.id}">Excluir</button>
            `;
            userList.appendChild(li);
        });

        userList.querySelectorAll('button').forEach(button => {
            button.addEventListener('click', (event) => {
                const idToDelete = parseInt(event.target.dataset.id);
                users = users.filter(u => u.id !== idToDelete);
                localStorage.setItem('plasticFilmUsers', JSON.stringify(users));
                renderUsers();
            });
        });
    };

    saveUserButton.addEventListener('click', saveUser);

    // Relatórios (Excel e PDF)
    generateExcelReportButton.addEventListener('click', () => {
        // Basic Excel (CSV-like) export for test records
        if (records.length === 0) {
            alert('Não há registros para exportar para Excel.');
            return;
        }

        let csvContent = "data:text/csv;charset=utf-8,";
        // Headers
        const headers = ["ID", "Timestamp", "Inspetor(a)", "Produto", "Lote/Ext", "Lote/Imp", "Lote/Acab", "Data de Produção"];
        characteristics.forEach(char => {
            headers.push(`${char.name} (Valores)`);
            headers.push(`${char.name} (Min)`);
            headers.push(`${char.name} (Max)`);
            headers.push(`${char.name} (Média)`);
            headers.push(`${char.name} (Range)`);
        });
        csvContent += headers.join(";") + "\n";

        // Data rows
        records.forEach(record => {
            let row = [
                record.id,
                record.timestamp,
                record.header.inspector,
                record.header.productDescription,
                record.header.lotExt,
                record.header.lotImp,
                record.header.lotAcab,
                record.header.productionDate
            ];
            characteristics.forEach(char => {
                const measurement = record.measurements[char.name];
                if (measurement) {
                    row.push(`"${measurement.values.filter(v => v !== null).join(', ')}"`);
                    row.push(measurement.min);
                    row.push(measurement.max);
                    row.push(measurement.avg);
                    row.push(measurement.range);
                } else {
                    row.push("", "", "", "", "");
                }
            });
            csvContent += row.join(";") + "\n";
        });

        const encodedUri = encodeURI(csvContent);
        const link = document.createElement('a');
        link.setAttribute('href', encodedUri);
        link.setAttribute('download', `relatorio_testes_${new Date().toISOString().slice(0,10)}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        alert('Relatório Excel (CSV) gerado com sucesso!');
    });

    generatePdfReportButton.addEventListener('click', () => {
        alert('A funcionalidade de geração de PDF requer uma biblioteca externa e não pode ser implementada diretamente no navegador sem um servidor ou uma biblioteca JavaScript robusta. Para esta demonstração, a funcionalidade de PDF não estará disponível. Por favor, considere a exportação para Excel (CSV) como alternativa.');
        // Para PDF real, seria necessário usar uma biblioteca como jsPDF ou enviar dados para um backend para geração.
    });

    // Auto-save a cada 5 minutos (apenas para registros de testes, como antes)
    setInterval(() => {
        console.log('Auto-save: Nenhum dado de formulário pendente para salvar.');
    }, 5 * 60 * 1000);

    // Comandos do console (atualizados para incluir novos dados)
    window.qualitySystem = {
        exportData: () => {
            const allData = {
                testRecords: records,
                products: products,
                users: users
            };
            const dataStr = JSON.stringify(allData, null, 4);
            const blob = new Blob([dataStr], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `sistema_qualidade_dados_${new Date().toISOString().slice(0,10)}.json`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            alert('Todos os dados exportados com sucesso!');
        },
        clearHistory: () => {
            if (confirm('Tem certeza que deseja limpar todo o histórico de registros, produtos e usuários? Esta ação é irreversível.')) {
                records = [];
                products = [];
                users = [];
                localStorage.removeItem('plasticFilmTests');
                localStorage.removeItem('plasticFilmProducts');
                localStorage.removeItem('plasticFilmUsers');
                renderHistory();
                renderProducts();
                renderUsers();
                alert('Todos os dados limpos com sucesso!');
            }
        }
    };

    // Atalhos de teclado
    document.addEventListener('keydown', (event) => {
        if (event.ctrlKey && event.key === 's') {
            event.preventDefault();
            // Decide qual formulário salvar com base na aba ativa
            const activeTab = document.querySelector('.tab-content.active').id;
            if (activeTab === 'test-registration') {
                saveRecord();
            } else if (activeTab === 'product-registration') {
                saveProduct();
            } else if (activeTab === 'user-registration') {
                saveUser();
            }
        }
        if (event.ctrlKey && event.key === 'r') {
            event.preventDefault();
            // Decide qual formulário limpar com base na aba ativa
            const activeTab = document.querySelector('.tab-content.active').id;
            if (activeTab === 'test-registration') {
                clearForm();
            } else if (activeTab === 'product-registration') {
                productNameInput.value = '';
                productCodeInput.value = '';
                productDescriptionNewInput.value = '';
            } else if (activeTab === 'user-registration') {
                userNameInput.value = '';
                userEmailInput.value = '';
                userPasswordInput.value = '';
                userAccessLevelSelect.value = '';
            }
        }
    });

    // Carrega o histórico e os cadastros ao iniciar
    renderHistory();
    renderProducts();
    renderUsers();
});


