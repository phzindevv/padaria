(function(){
  // ---------- DADOS ----------
  const PRODUTOS = [
    {id:1, nome:"Pão Francês", categoria:"Pães", icone:"🥖", preco:0.80, unidade:"unid.", estoque:120},
    {id:2, nome:"Pão de Queijo", categoria:"Salgados", icone:"🧀", preco:3.50, unidade:"unid.", estoque:60},
    {id:3, nome:"Croissant", categoria:"Pães", icone:"🥐", preco:6.00, unidade:"unid.", estoque:30},
    {id:4, nome:"Sonho de Creme", categoria:"Doces", icone:"🍩", preco:5.50, unidade:"unid.", estoque:22},
    {id:5, nome:"Bolo de Fubá", categoria:"Bolos", icone:"🍰", preco:4.00, unidade:"fatia", estoque:40},
    {id:6, nome:"Coxinha de Frango", categoria:"Salgados", icone:"🍗", preco:6.50, unidade:"unid.", estoque:45},
    {id:7, nome:"Pastel de Carne", categoria:"Salgados", icone:"🥟", preco:7.00, unidade:"unid.", estoque:8},
    {id:8, nome:"Café Expresso", categoria:"Bebidas", icone:"☕", preco:4.50, unidade:"xícara", estoque:999},
    {id:9, nome:"Suco de Laranja", categoria:"Bebidas", icone:"🍊", preco:6.00, unidade:"copo", estoque:50},
    {id:10, nome:"Bolo de Chocolate", categoria:"Bolos", icone:"🎂", preco:5.50, unidade:"fatia", estoque:18},
    {id:11, nome:"Pão de Forma", categoria:"Pães", icone:"🍞", preco:9.90, unidade:"pacote", estoque:15},
    {id:12, nome:"Brigadeiro", categoria:"Doces", icone:"🍫", preco:2.50, unidade:"unid.", estoque:80},
  ];

  const CREDENCIAIS = { usuario:"padeiro", senha:"pao123" };

  let fiados = [
    {id:1, cliente:"Dona Marlene", produto:"Pão Francês", qtd:10, valor:8.00, data:"12/07/2026", status:"pendente"},
    {id:2, cliente:"Seu Roberto", produto:"Café Expresso", qtd:2, valor:9.00, data:"13/07/2026", status:"pendente"},
    {id:3, cliente:"Dona Marlene", produto:"Bolo de Chocolate", qtd:1, valor:5.50, data:"10/07/2026", status:"pago"},
  ];
  let fiadoIdCounter = 4;
  let categoriaAtiva = "Todos";

  // ---------- HELPERS ----------
  const fmt = v => v.toLocaleString('pt-BR', {style:'currency', currency:'BRL'});
  const $ = sel => document.querySelector(sel);
  const $$ = sel => document.querySelectorAll(sel);

  function toast(msg, type=""){
    const box = document.createElement('div');
    box.className = 'toast ' + type;
    box.textContent = msg;
    $('#toast-container').appendChild(box);
    setTimeout(()=> box.remove(), 2800);
  }

  // ---------- LOGIN ----------
  const loginForm = $('#login-form');
  const loginBtn = $('#login-btn');
  const loginError = $('#login-error');

  loginForm.addEventListener('submit', function(e){
    e.preventDefault();
    const usuario = $('#usuario').value.trim();
    const senha = $('#senha').value.trim();

    loginBtn.classList.add('loading');
    loginBtn.disabled = true;

    setTimeout(()=>{
      loginBtn.classList.remove('loading');
      loginBtn.disabled = false;

      if(usuario === CREDENCIAIS.usuario && senha === CREDENCIAIS.senha){
        loginError.classList.remove('show');
        $('#login-screen').style.animation = 'cardIn .4s ease reverse';
        setTimeout(()=>{
          $('#login-screen').style.display = 'none';
          $('#dashboard-screen').classList.add('active');
          initDashboard();
        }, 350);
      } else {
        loginError.classList.add('show');
        const card = document.querySelector('.login-card');
        card.classList.remove('shake');
        void card.offsetWidth;
        card.classList.add('shake');
      }
    }, 650);
  });

  $('#logout-btn').addEventListener('click', function(){
    $('#dashboard-screen').classList.remove('active');
    $('#login-screen').style.display = 'flex';
    $('#login-screen').style.animation = 'cardIn .5s ease';
    $('#usuario').value = '';
    $('#senha').value = '';
    toast('Você saiu do sistema.');
  });

  // ---------- TABS ----------
  $$('.tab-btn').forEach(btn=>{
    btn.addEventListener('click', ()=>{
      $$('.tab-btn').forEach(b=>b.classList.remove('active'));
      $$('.view-panel').forEach(p=>p.classList.remove('active'));
      btn.classList.add('active');
      $('#panel-' + btn.dataset.tab).classList.add('active');
    });
  });

  // ---------- PRODUTOS ----------
  function renderFiltros(){
    const categorias = ["Todos", ...new Set(PRODUTOS.map(p=>p.categoria))];
    $('#filtros-categoria').innerHTML = categorias.map(c=>
      `<button class="chip ${c===categoriaAtiva?'active':''}" data-cat="${c}">${c}</button>`
    ).join('');
    $$('.chip').forEach(chip=>{
      chip.addEventListener('click', ()=>{
        categoriaAtiva = chip.dataset.cat;
        renderFiltros();
        renderProdutos();
      });
    });
  }

  function renderProdutos(){
    const termo = $('#search-produtos').value.toLowerCase().trim();
    let lista = PRODUTOS.filter(p =>
      (categoriaAtiva === "Todos" || p.categoria === categoriaAtiva) &&
      p.nome.toLowerCase().includes(termo)
    );

    if(lista.length === 0){
      $('#grid-produtos').innerHTML = `
        <div class="empty-state" style="grid-column:1/-1;">
          <span class="emoji">🔍</span>
          Nenhum produto encontrado.
        </div>`;
      return;
    }

    $('#grid-produtos').innerHTML = lista.map((p, i) => `
      <div class="prod-card" style="animation-delay:${i*0.04}s">
        <span class="prod-icon">${p.icone}</span>
        <h3 class="prod-name">${p.nome}</h3>
        <div class="prod-cat">${p.categoria}</div>
        <div class="prod-row">
          <div class="prod-price">${fmt(p.preco)} <small>/ ${p.unidade}</small></div>
          <div class="prod-stock ${p.estoque <= 10 ? 'low':''}">${p.estoque <= 10 ? 'Estoque baixo' : p.estoque + ' em estoque'}</div>
        </div>
      </div>
    `).join('');
  }

  $('#search-produtos').addEventListener('input', renderProdutos);

  // ---------- FIADOS ----------
  function preencherSelectProdutos(){
    $('#fiado-produto').innerHTML = PRODUTOS.map(p =>
      `<option value="${p.id}">${p.icone} ${p.nome} — ${fmt(p.preco)}</option>`
    ).join('');
    atualizarValorFiado();
  }

  function atualizarValorFiado(){
    const prodId = Number($('#fiado-produto').value);
    const qtd = Number($('#fiado-qtd').value) || 1;
    const prod = PRODUTOS.find(p => p.id === prodId);
    if(prod){
      $('#fiado-valor').value = fmt(prod.preco * qtd);
    }
  }
  $('#fiado-produto').addEventListener('change', atualizarValorFiado);
  $('#fiado-qtd').addEventListener('input', atualizarValorFiado);

  function hojeFormatado(){
    const d = new Date();
    return d.toLocaleDateString('pt-BR');
  }

  $('#fiado-form').addEventListener('submit', function(e){
    e.preventDefault();
    const cliente = $('#fiado-cliente').value.trim();
    const prodId = Number($('#fiado-produto').value);
    const qtd = Number($('#fiado-qtd').value) || 1;
    const prod = PRODUTOS.find(p => p.id === prodId);
    if(!cliente || !prod) return;

    fiados.unshift({
      id: fiadoIdCounter++,
      cliente,
      produto: prod.nome,
      qtd,
      valor: prod.preco * qtd,
      data: hojeFormatado(),
      status: "pendente",
      novo: true
    });

    $('#fiado-form').reset();
    $('#fiado-qtd').value = 1;
    preencherSelectProdutos();
    renderFiados();
    toast(`Fiado de ${cliente} anotado!`, 'success');
  });

  function togglePago(id){
    const item = fiados.find(f => f.id === id);
    if(!item) return;
    item.status = item.status === 'pendente' ? 'pago' : 'pendente';
    renderFiados();
    toast(item.status === 'pago' ? 'Marcado como pago ✓' : 'Marcado como pendente', 'success');
  }

  function excluirFiado(id){
    fiados = fiados.filter(f => f.id !== id);
    renderFiados();
    toast('Fiado removido.', 'danger');
  }

  function renderFiados(){
    const totalAberto = fiados.filter(f=>f.status==='pendente').reduce((s,f)=>s+f.valor,0);
    const totalPago = fiados.filter(f=>f.status==='pago').reduce((s,f)=>s+f.valor,0);
    const clientesDevendo = new Set(fiados.filter(f=>f.status==='pendente').map(f=>f.cliente)).size;

    $('#total-aberto').textContent = fmt(totalAberto);
    $('#total-pago').textContent = fmt(totalPago);
    $('#total-clientes').textContent = clientesDevendo;

    if(fiados.length === 0){
      $('#fiado-list').innerHTML = `
        <div class="empty-state">
          <span class="emoji">📒</span>
          Nenhum fiado anotado ainda. Use o formulário acima para começar.
        </div>`;
      return;
    }

    $('#fiado-list').innerHTML = fiados.map(f => `
      <div class="fiado-item ${f.status==='pago'?'pago':''} ${f.novo?'flash':''}">
        <div class="fiado-info">
          <b>${f.cliente}</b>
          <div class="fiado-meta">${f.qtd}x ${f.produto} · ${f.data}</div>
        </div>
        <div class="fiado-valor">${fmt(f.valor)}</div>
        <span class="status-badge ${f.status==='pago'?'pago':''}">${f.status==='pago'?'Pago':'Pendente'}</span>
        <div class="fiado-actions">
          <button class="icon-btn pay" onclick="window.__togglePago(${f.id})">${f.status==='pago'?'Reabrir':'Marcar pago'}</button>
          <button class="icon-btn del" onclick="window.__excluirFiado(${f.id})">Excluir</button>
        </div>
      </div>
    `).join('');
    fiados.forEach(f => f.novo = false);
  }

  window.__togglePago = togglePago;
  window.__excluirFiado = excluirFiado;

  // ---------- INIT ----------
  function initDashboard(){
    renderFiltros();
    renderProdutos();
    preencherSelectProdutos();
    renderFiados();
  }
})();