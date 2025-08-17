document.addEventListener('DOMContentLoaded', function() {
    // Inicializa o modal do Bootstrap
    const modal = new bootstrap.Modal(document.getElementById('modal'));
    
    // Dados de exemplo (simulando um banco de dados)
    const moradores = [
        { id: 1, nome: "João Silva", apartamento: "101", telefone: "11999999999" },
        { id: 2, nome: "Maria Souza", apartamento: "202", telefone: "11988888888" },
        { id: 3, nome: "Carlos Oliveira", apartamento: "303", telefone: "11977777777" },
        { id: 4, nome: "Ana Santos", apartamento: "404", telefone: "11966666666" }
    ];

    let encomendas = [];
    let reservas = [];
    let ocorrencias = [];
    let votacoes = [];
    let achados = [];
    let visitantes = [];

    // Elementos do DOM
    const sections = document.querySelectorAll('.content-section');
    const navLinks = document.querySelectorAll('.sidebar-nav .nav-link');
    const navLinksMobile = document.querySelectorAll('#mobile-menu .nav-link');
    const mobileMenuButton = document.getElementById('mobile-menu-button');
    const mobileMenu = document.getElementById('mobile-menu');
    const closeMobileMenu = document.getElementById('close-mobile-menu');
    const modalTitle = document.getElementById('modal-title');
    const modalBody = document.getElementById('modal-body');

    // Mobile Menu Toggle
    mobileMenuButton.addEventListener('click', function() {
        mobileMenu.classList.remove('d-none');
        mobileMenu.classList.add('animate__fadeIn');
    });

    closeMobileMenu.addEventListener('click', function() {
        mobileMenu.classList.add('d-none');
    });

    // Fechar menu ao clicar em um link mobile
    navLinksMobile.forEach(link => {
        link.addEventListener('click', function() {
            mobileMenu.classList.add('d-none');
        });
    });

    // Modal functions
    function openModal(title, content) {
        modalTitle.textContent = title;
        modalBody.innerHTML = content;
        modal.show();
    }

    // Navegação entre seções
    function setActiveSection(target) {
        sections.forEach(section => {
            section.classList.remove('active', 'animate__fadeIn');
            section.classList.add('d-none');
        });

        const activeSection = document.getElementById(target);
        activeSection.classList.remove('d-none');
        activeSection.classList.add('active', 'animate__fadeIn');
    }

    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            
            // Remove a classe active de todos os links
            navLinks.forEach(navLink => {
                navLink.classList.remove('active');
            });
            
            // Adiciona a classe active ao link clicado
            this.classList.add('active');
            
            // Mostra a seção correspondente
            const sectionId = this.getAttribute('data-section');
            setActiveSection(sectionId);
        });
    });

    navLinksMobile.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            
            // Remove a classe active de todos os links mobile
            navLinksMobile.forEach(navLink => {
                navLink.classList.remove('active');
            });
            
            // Adiciona a classe active ao link clicado
            this.classList.add('active');
            
            // Mostra a seção correspondente
            const sectionId = this.getAttribute('data-section');
            setActiveSection(sectionId);
        });
    });

    // Função para formatar data
    function formatarData(dataString) {
        if (!dataString) return '';
        
        const data = new Date(dataString);
        return data.toLocaleString('pt-BR', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }

    // Preencher selects de moradores
    function preencherMoradores() {
        const selects = document.querySelectorAll('select[id^="morador-"], select[id="morador-visitante"]');
        
        selects.forEach(select => {
            // Limpa opções existentes, mantendo a primeira opção padrão
            while (select.options.length > 1) {
                select.remove(1);
            }
            
            // Adiciona os moradores
            moradores.forEach(morador => {
                const option = document.createElement('option');
                option.value = morador.id;
                option.textContent = `${morador.nome} (Apto ${morador.apartamento})`;
                select.appendChild(option);
            });
        });
    }

    // Seção de Encomendas
    const encomendaForm = document.getElementById('encomenda-form');
    const gerarQrBtn = document.getElementById('gerar-qr-btn');
    const qrCodeEncomenda = document.getElementById('qr-code-encomenda');
    const tabelaEncomendas = document.getElementById('tabela-encomendas').querySelector('tbody');

    gerarQrBtn.addEventListener('click', function() {
        const moradorId = document.getElementById('morador-encomenda').value;
        const descricao = document.getElementById('descricao-encomenda').value;
        
        if (!moradorId || !descricao) {
            openModal('Atenção', '<div class="alert alert-danger">Selecione um morador e preencha a descrição antes de gerar o QR Code</div>');
            return;
        }
        
        const morador = moradores.find(m => m.id == moradorId);
        const data = new Date().toISOString();
        
        // Limpa o QR Code anterior
        qrCodeEncomenda.innerHTML = '';
        
        // Gera o QR Code
        const textoCurto = `ENCOMENDA|${morador.nome}|${morador.apartamento}|${descricao}|${data}`;
        new QRCode(qrCodeEncomenda, {
            text: textoCurto, // Certifique-se que o texto não é muito longo!
            width: 150,
            height: 150,
            correctLevel: QRCode.CorrectLevel.L // Use o nível mais baixo para caber mais dados
        });
        
        // Cria link para WhatsApp
        const whatsappLink = `https://wa.me/${morador.telefone}?text=${encodeURIComponent(`Olá ${morador.nome}, você tem uma nova encomenda: ${descricao}. Por favor, retire na portaria.`)}`;
        
        // Adiciona botão para enviar aviso
        const avisoDiv = document.createElement('div');
        avisoDiv.className = 'mt-3';
        avisoDiv.innerHTML = `<a href="${whatsappLink}" target="_blank" class="btn btn-success btn-sm"><i class="fab fa-whatsapp me-1"></i> Enviar Aviso</a>`;
        qrCodeEncomenda.appendChild(avisoDiv);
    });

    encomendaForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const moradorId = document.getElementById('morador-encomenda').value;
        const descricao = document.getElementById('descricao-encomenda').value;
        const data = document.getElementById('data-encomenda').value;
        
        if (!moradorId || !descricao || !data || qrCodeEncomenda.innerHTML === '') {
            openModal('Atenção', '<div class="alert alert-danger">Preencha todos os campos e gere o QR Code antes de cadastrar</div>');
            return;
        }
        
        const morador = moradores.find(m => m.id == moradorId);
        
        const novaEncomenda = {
            id: Date.now(),
            morador: morador.nome,
            apartamento: morador.apartamento,
            descricao,
            data,
            status: 'Pendente'
        };
        
        encomendas.push(novaEncomenda);
        atualizarTabelaEncomendas();
        encomendaForm.reset();
        qrCodeEncomenda.innerHTML = '';
        
        openModal('Sucesso', '<div class="alert alert-success">Encomenda cadastrada com sucesso!</div>');
    });

    function atualizarTabelaEncomendas() {
        tabelaEncomendas.innerHTML = '';
        
        if (encomendas.length === 0) {
            const tr = document.createElement('tr');
            tr.innerHTML = `<td colspan="5" class="text-center py-4 text-muted">Nenhuma encomenda registrada</td>`;
            tabelaEncomendas.appendChild(tr);
            return;
        }
        
        encomendas.forEach(encomenda => {
            const tr = document.createElement('tr');
            
            tr.innerHTML = `
                <td>${encomenda.morador} (Apto ${encomenda.apartamento})</td>
                <td>${encomenda.descricao}</td>
                <td>${formatarData(encomenda.data)}</td>
                <td>
                    <span class="badge ${encomenda.status === 'Pendente' ? 'bg-warning text-dark' : 'bg-success'}">
                        ${encomenda.status}
                    </span>
                </td>
                <td>
                    <button class="btn btn-sm ${encomenda.status === 'Pendente' ? 'btn-outline-primary' : 'btn-outline-secondary'}" data-id="${encomenda.id}">
                        ${encomenda.status === 'Pendente' ? 'Marcar como Retirada' : 'Retirada'}
                    </button>
                </td>
            `;
            
            tabelaEncomendas.appendChild(tr);
        });
        
        // Adiciona eventos aos botões de status
        document.querySelectorAll('.btn-outline-primary').forEach(btn => {
            btn.addEventListener('click', function() {
                const id = parseInt(this.getAttribute('data-id'));
                const encomenda = encomendas.find(e => e.id === id);
                
                if (encomenda) {
                    encomenda.status = 'Retirada';
                    atualizarTabelaEncomendas();
                }
            });
        });
    }

    // Seção de Reservas
    const reservaForm = document.getElementById('reserva-form');
    const gerarPixBtn = document.getElementById('gerar-pix-btn');
    const qrCodePix = document.getElementById('qr-code-pix');
    const tabelaReservas = document.getElementById('tabela-reservas').querySelector('tbody');

    gerarPixBtn.addEventListener('click', function() {
        const area = document.getElementById('area-reserva').value;
        const moradorId = document.getElementById('morador-reserva').value;
        
        if (!area || !moradorId) {
            openModal('Atenção', '<div class="alert alert-danger">Selecione a área e o morador antes de gerar o PIX</div>');
            return;
        }
        
        const morador = moradores.find(m => m.id == moradorId);
        const valor = area === 'salao-de-festas' ? '150.00' : 
                      area === 'churrasqueira' ? '80.00' : 
                      area === 'quadra' ? '50.00' : 
                      '100.00';
        
        // Limpa o QR Code anterior
        qrCodePix.innerHTML = '';
        
        // Gera o QR Code PIX (simulado)
        new QRCode(qrCodePix, {
            text: `PIX|Condomínio|12345678900|${valor}|Reserva ${area}`,
            width: 150,
            height: 150
        });
        
        // Adiciona informações de pagamento
        const infoDiv = document.createElement('div');
        infoDiv.className = 'mt-3 small';
        infoDiv.innerHTML = `
            <p class="fw-bold mb-1">Informações do PIX:</p>
            <p class="mb-1"><span class="fw-semibold">Valor:</span> R$ ${valor}</p>
            <p class="mb-1"><span class="fw-semibold">Chave PIX:</span> condominio@email.com</p>
            <p class="mb-0"><span class="fw-semibold">Beneficiário:</span> Condomínio Edifício Solar</p>
        `;
        qrCodePix.appendChild(infoDiv);
    });

    reservaForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const area = document.getElementById('area-reserva').value;
        const moradorId = document.getElementById('morador-reserva').value;
        const data = document.getElementById('data-reserva').value;
        const duracao = document.getElementById('duracao-reserva').value;
        
        if (!area || !moradorId || !data || !duracao || qrCodePix.innerHTML === '') {
            openModal('Atenção', '<div class="alert alert-danger">Preencha todos os campos e gere o QR Code PIX antes de confirmar</div>');
            return;
        }
        
        const morador = moradores.find(m => m.id == moradorId);
        const areaText = document.getElementById('area-reserva').options[document.getElementById('area-reserva').selectedIndex].text;
        
        const novaReserva = {
            id: Date.now(),
            area: areaText,
            morador: morador.nome,
            apartamento: morador.apartamento,
            data,
            duracao,
            statusPagamento: 'Pendente'
        };
        
        reservas.push(novaReserva);
        atualizarTabelaReservas();
        reservaForm.reset();
        qrCodePix.innerHTML = '';
        
        openModal('Sucesso', '<div class="alert alert-success">Reserva confirmada com sucesso! O pagamento deve ser realizado para garantir a vaga.</div>');
    });

    function atualizarTabelaReservas() {
        tabelaReservas.innerHTML = '';
        
        if (reservas.length === 0) {
            const tr = document.createElement('tr');
            tr.innerHTML = `<td colspan="6" class="text-center py-4 text-muted">Nenhuma reserva registrada</td>`;
            tabelaReservas.appendChild(tr);
            return;
        }
        
        reservas.forEach(reserva => {
            const tr = document.createElement('tr');
            
            tr.innerHTML = `
                <td>${reserva.area}</td>
                <td>${reserva.morador} (Apto ${reserva.apartamento})</td>
                <td>${formatarData(reserva.data)}</td>
                <td>${reserva.duracao} horas</td>
                <td>
                    <span class="badge ${reserva.statusPagamento === 'Pendente' ? 'bg-warning text-dark' : 'bg-success'}">
                        ${reserva.statusPagamento}
                    </span>
                </td>
                <td>
                    <button class="btn btn-sm ${reserva.statusPagamento === 'Pendente' ? 'btn-outline-primary' : 'btn-outline-secondary'}" data-id="${reserva.id}">
                        ${reserva.statusPagamento === 'Pendente' ? 'Confirmar Pagamento' : 'Confirmado'}
                    </button>
                </td>
            `;
            
            tabelaReservas.appendChild(tr);
        });
        
        // Adiciona eventos aos botões de confirmação
        document.querySelectorAll('.btn-outline-primary').forEach(btn => {
            btn.addEventListener('click', function() {
                const id = parseInt(this.getAttribute('data-id'));
                const reserva = reservas.find(r => r.id === id);
                
                if (reserva && reserva.statusPagamento === 'Pendente') {
                    reserva.statusPagamento = 'Confirmado';
                    atualizarTabelaReservas();
                }
            });
        });
    }

    // Seção de Ocorrências
    const ocorrenciaForm = document.getElementById('ocorrencia-form');
    const tabelaOcorrencias = document.getElementById('tabela-ocorrencias').querySelector('tbody');

    ocorrenciaForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const tipo = document.getElementById('tipo-ocorrencia').value;
        const moradorId = document.getElementById('morador-ocorrencia').value;
        const descricao = document.getElementById('descricao-ocorrencia').value;
        const data = document.getElementById('data-ocorrencia').value;
        
        if (!tipo || !moradorId || !descricao || !data) {
            openModal('Atenção', '<div class="alert alert-danger">Preencha todos os campos antes de registrar</div>');
            return;
        }
        
        const morador = moradores.find(m => m.id == moradorId);
        const tipoText = document.getElementById('tipo-ocorrencia').options[document.getElementById('tipo-ocorrencia').selectedIndex].text;
        
        const novaOcorrencia = {
            id: Date.now(),
            tipo: tipoText,
            morador: morador.nome,
            apartamento: morador.apartamento,
            descricao,
            data,
            status: 'Registrada'
        };
        
        ocorrencias.push(novaOcorrencia);
        atualizarTabelaOcorrencias();
        ocorrenciaForm.reset();
        
        openModal('Sucesso', '<div class="alert alert-success">Ocorrência registrada com sucesso!</div>');
    });

    function atualizarTabelaOcorrencias() {
        tabelaOcorrencias.innerHTML = '';
        
        if (ocorrencias.length === 0) {
            const tr = document.createElement('tr');
            tr.innerHTML = `<td colspan="5" class="text-center py-4 text-muted">Nenhuma ocorrência registrada</td>`;
            tabelaOcorrencias.appendChild(tr);
            return;
        }
        
        ocorrencias.forEach(ocorrencia => {
            const tr = document.createElement('tr');
            
            tr.innerHTML = `
                <td>${ocorrencia.tipo}</td>
                <td>${ocorrencia.morador} (Apto ${ocorrencia.apartamento})</td>
                <td>${ocorrencia.descricao.substring(0, 50)}${ocorrencia.descricao.length > 50 ? '...' : ''}</td>
                <td>${formatarData(ocorrencia.data)}</td>
                <td>
                    <span class="badge bg-primary">
                        ${ocorrencia.status}
                    </span>
                </td>
            `;
            
            tabelaOcorrencias.appendChild(tr);
        });
    }

    // Seção de Votações
    const votacaoForm = document.getElementById('votacao-form');
    const listaVotacoes = document.getElementById('lista-votacoes');
    const listaVotacoesEncerradas = document.getElementById('lista-votacoes-encerradas');

    votacaoForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const titulo = document.getElementById('titulo-votacao').value;
        const descricao = document.getElementById('descricao-votacao').value;
        const dataInicio = document.getElementById('data-inicio-votacao').value;
        const dataFim = document.getElementById('data-fim-votacao').value;
        
        if (!titulo || !descricao || !dataInicio || !dataFim) {
            openModal('Atenção', '<div class="alert alert-danger">Preencha todos os campos antes de criar a votação</div>');
            return;
        }
        
        const agora = new Date();
        const inicio = new Date(dataInicio);
        
        const novaVotacao = {
            id: Date.now(),
            titulo,
            descricao,
            dataInicio,
            dataFim,
            status: inicio > agora ? 'Agendada' : 'Ativa',
            votos: []
        };
        
        votacoes.push(novaVotacao);
        atualizarListaVotacoes();
        votacaoForm.reset();
        
        openModal('Sucesso', '<div class="alert alert-success">Votação criada com sucesso!</div>');
    });

    function atualizarListaVotacoes() {
        listaVotacoes.innerHTML = '';
        listaVotacoesEncerradas.innerHTML = '';
        
        if (votacoes.length === 0) {
            listaVotacoes.innerHTML = '<div class="col-12 text-center py-5 text-muted">Nenhuma votação criada</div>';
            return;
        }
        
        votacoes.forEach(votacao => {
            const agora = new Date();
            const inicio = new Date(votacao.dataInicio);
            const fim = new Date(votacao.dataFim);
            
            // Atualiza status
            if (agora > fim) {
                votacao.status = 'Encerrada';
            } else if (agora >= inicio && agora <= fim) {
                votacao.status = 'Ativa';
            }
            
            const card = document.createElement('div');
            card.className = 'col';
            
            // Contagem de votos
            const votosSim = votacao.votos.filter(v => v.opcao === 'sim').length;
            const votosNao = votacao.votos.filter(v => v.opcao === 'nao').length;
            const votosAbstencao = votacao.votos.filter(v => v.opcao === 'abstencao').length;
            const totalVotos = votacao.votos.length;
            
            card.innerHTML = `
                <div class="card h-100">
                    <div class="card-body">
                        <h5 class="card-title">${votacao.titulo}</h5>
                        <p class="card-text text-muted small">${votacao.descricao.substring(0, 100)}${votacao.descricao.length > 100 ? '...' : ''}</p>
                        
                        <div class="d-flex justify-content-between small mb-2">
                            <span class="text-muted">Início:</span>
                            <span class="fw-semibold">${formatarData(votacao.dataInicio)}</span>
                        </div>
                        <div class="d-flex justify-content-between small mb-3">
                            <span class="text-muted">Término:</span>
                            <span class="fw-semibold">${formatarData(votacao.dataFim)}</span>
                        </div>
                        
                        <div class="mb-3">
                            <span class="badge ${votacao.status === 'Ativa' ? 'bg-success' : votacao.status === 'Encerrada' ? 'bg-danger' : 'bg-warning text-dark'}">
                                ${votacao.status}
                            </span>
                        </div>
                        
                        ${votacao.status === 'Encerrada' ? `
                            <div class="mt-3">
                                <h6 class="fw-bold small mb-2">Resultado:</h6>
                                <div class="small">
                                    <div class="d-flex justify-content-between mb-1">
                                        <span>Sim:</span>
                                        <span>${votosSim} (${totalVotos > 0 ? Math.round((votosSim/totalVotos)*100) : 0}%)</span>
                                    </div>
                                    <div class="d-flex justify-content-between mb-1">
                                        <span>Não:</span>
                                        <span>${votosNao} (${totalVotos > 0 ? Math.round((votosNao/totalVotos)*100) : 0}%)</span>
                                    </div>
                                    <div class="d-flex justify-content-between">
                                        <span>Abstenção:</span>
                                        <span>${votosAbstencao} (${totalVotos > 0 ? Math.round((votosAbstencao/totalVotos)*100) : 0}%)</span>
                                    </div>
                                </div>
                            </div>
                        ` : `
                            <div class="votacao-opcoes mt-3">
                                <div class="form-check mb-2">
                                    <input class="form-check-input" type="radio" name="voto-${votacao.id}" id="sim-${votacao.id}" value="sim">
                                    <label class="form-check-label small" for="sim-${votacao.id}">Sim</label>
                                </div>
                                <div class="form-check mb-2">
                                    <input class="form-check-input" type="radio" name="voto-${votacao.id}" id="nao-${votacao.id}" value="nao">
                                    <label class="form-check-label small" for="nao-${votacao.id}">Não</label>
                                </div>
                                <div class="form-check mb-3">
                                    <input class="form-check-input" type="radio" name="voto-${votacao.id}" id="abstencao-${votacao.id}" value="abstencao">
                                    <label class="form-check-label small" for="abstencao-${votacao.id}">Abstenção</label>
                                </div>
                                <button class="btn btn-primary btn-sm w-100 ${votacao.status !== 'Ativa' ? 'disabled' : ''}" 
                                        data-id="${votacao.id}" ${votacao.status !== 'Ativa' ? 'disabled' : ''}>
                                    Votar
                                </button>
                            </div>
                        `}
                    </div>
                </div>
            `;
            
            if (votacao.status === 'Encerrada') {
                listaVotacoesEncerradas.appendChild(card);
            } else {
                listaVotacoes.appendChild(card);
            }
        });
        
        // Adiciona eventos aos botões de votar
        document.querySelectorAll('.btn-primary').forEach(btn => {
            btn.addEventListener('click', function() {
                const id = parseInt(this.getAttribute('data-id'));
                const votacao = votacoes.find(v => v.id === id);
                const opcaoSelecionada = document.querySelector(`input[name="voto-${id}"]:checked`);
                
                if (!opcaoSelecionada) {
                    openModal('Atenção', '<div class="alert alert-danger">Selecione uma opção antes de votar</div>');
                    return;
                }
                
                // Simulando voto de um morador (na prática, seria associado ao morador logado)
                votacao.votos.push({
                    moradorId: 1, // ID do morador logado
                    opcao: opcaoSelecionada.value
                });
                
                openModal('Sucesso', '<div class="alert alert-success">Voto registrado com sucesso!</div>');
                atualizarListaVotacoes();
            });
        });
    }

    // Seção de Achados e Perdidos
    const achadoForm = document.getElementById('achado-form');
    const tabelaAchados = document.getElementById('tabela-achados').querySelector('tbody');

    achadoForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const tipo = document.getElementById('tipo-achado').value;
        const item = document.getElementById('item-achado').value;
        const local = document.getElementById('local-achado').value;
        const data = document.getElementById('data-achado').value;
        const contato = document.getElementById('contato-achado').value;
        const foto = document.getElementById('foto-achado').files[0];
        
        if (!tipo || !item || !local || !data || !contato) {
            openModal('Atenção', '<div class="alert alert-danger">Preencha os campos obrigatórios antes de registrar</div>');
            return;
        }
        
        let fotoUrl = '';
        if (foto) {
            // Simulando upload (na prática, seria enviado para um servidor)
            fotoUrl = URL.createObjectURL(foto);
        }
        
        const novoItem = {
            id: Date.now(),
            tipo: tipo === 'achado' ? 'Achado' : 'Perdido',
            item,
            local,
            data,
            contato,
            foto: fotoUrl,
            status: tipo === 'achado' ? 'Aguardando dono' : 'Proprietário procurando'
        };
        
        achados.push(novoItem);
        atualizarTabelaAchados();
        achadoForm.reset();
        
        openModal('Sucesso', '<div class="alert alert-success">Item registrado com sucesso!</div>');
    });

    function atualizarTabelaAchados() {
        tabelaAchados.innerHTML = '';
        
        if (achados.length === 0) {
            const tr = document.createElement('tr');
            tr.innerHTML = `<td colspan="6" class="text-center py-4 text-muted">Nenhum item registrado</td>`;
            tabelaAchados.appendChild(tr);
            return;
        }
        
        achados.forEach(item => {
            const tr = document.createElement('tr');
            
            tr.innerHTML = `
                <td>${item.tipo}</td>
                <td>${item.item}</td>
                <td>${item.local}</td>
                <td>${formatarData(item.data)}</td>
                <td>${item.contato}</td>
                <td>
                    <span class="badge ${item.status === 'Aguardando dono' ? 'bg-warning text-dark' : 'bg-primary'}">
                        ${item.status}
                    </span>
                </td>
            `;
            
            tabelaAchados.appendChild(tr);
        });
    }

    // Seção de Visitantes
    const visitanteForm = document.getElementById('visitante-form');
    const tabelaVisitantes = document.getElementById('tabela-visitantes').querySelector('tbody');

    visitanteForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const nome = document.getElementById('nome-visitante').value;
        const documento = document.getElementById('documento-visitante').value;
        const moradorId = document.getElementById('morador-visitante').value;
        const dataEntrada = document.getElementById('data-entrada-visitante').value;
        const dataSaida = document.getElementById('data-saida-visitante').value;
        const veiculo = document.getElementById('veiculo-visitante').value;
        
        if (!nome || !documento || !moradorId || !dataEntrada) {
            openModal('Atenção', '<div class="alert alert-danger">Preencha os campos obrigatórios antes de cadastrar</div>');
            return;
        }
        
        const morador = moradores.find(m => m.id == moradorId);
        const agora = new Date();
        
        const novoVisitante = {
            id: Date.now(),
            nome,
            documento,
            morador: morador.nome,
            apartamento: morador.apartamento,
            dataEntrada,
            dataSaida,
            veiculo,
            status: dataSaida && new Date(dataSaida) < agora ? 'Finalizada' : 'Ativa'
        };
        
        visitantes.push(novoVisitante);
        atualizarTabelaVisitantes();
        visitanteForm.reset();
        
        openModal('Sucesso', '<div class="alert alert-success">Visitante cadastrado com sucesso!</div>');
    });

    function atualizarTabelaVisitantes() {
        tabelaVisitantes.innerHTML = '';
        
        if (visitantes.length === 0) {
            const tr = document.createElement('tr');
            tr.innerHTML = `<td colspan="7" class="text-center py-4 text-muted">Nenhum visitante registrado</td>`;
            tabelaVisitantes.appendChild(tr);
            return;
        }
        
        visitantes.forEach(visitante => {
            const tr = document.createElement('tr');
            
            tr.innerHTML = `
                <td>${visitante.nome}</td>
                <td>${visitante.documento}</td>
                <td>${visitante.morador} (Apto ${visitante.apartamento})</td>
                <td>${formatarData(visitante.dataEntrada)}</td>
                <td>${visitante.dataSaida ? formatarData(visitante.dataSaida) : 'Não informada'}</td>
                <td>${visitante.veiculo || 'Não informado'}</td>
                <td>
                    <button class="btn btn-sm ${visitante.status === 'Ativa' ? 'btn-outline-primary' : 'btn-outline-secondary'}" 
                            data-id="${visitante.id}" ${visitante.status === 'Finalizada' ? 'disabled' : ''}>
                        ${visitante.status === 'Finalizada' ? 'Saída registrada' : 'Registrar Saída'}
                    </button>
                </td>
            `;
            
            tabelaVisitantes.appendChild(tr);
        });
        
        // Adiciona eventos aos botões de finalizar
        document.querySelectorAll('.btn-outline-primary').forEach(btn => {
            btn.addEventListener('click', function() {
                const id = parseInt(this.getAttribute('data-id'));
                const visitante = visitantes.find(v => v.id === id);
                
                if (visitante && visitante.status === 'Ativa') {
                    const agora = new Date();
                    visitante.dataSaida = agora.toISOString();
                    visitante.status = 'Finalizada';
                    atualizarTabelaVisitantes();
                    
                    openModal('Sucesso', '<div class="alert alert-success">Saída do visitante registrada com sucesso!</div>');
                }
            });
        });
    }

    // Inicialização
    preencherMoradores();
    atualizarTabelaEncomendas();
    atualizarTabelaReservas();
    atualizarTabelaOcorrencias();
    atualizarListaVotacoes();
    atualizarTabelaAchados();
    atualizarTabelaVisitantes();
});