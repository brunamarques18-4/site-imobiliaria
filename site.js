const conteudo = document.querySelector('#conteudo');
const pagina = document.body.dataset.pagina;
const moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

function texto(valor) {
  return String(valor ?? '').replaceAll('&', '&amp;').replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;');
}

function foto(imagem, classe = '') {
  if (!imagem?.arquivo) return '';
  return `<img class="${texto(classe)}" src="${texto(imagem.arquivo)}" alt="${texto(imagem.alt)}">`;
}

function linkWhatsApp(mensagem) {
  const numero = String(corretor.whatsapp || '').replace(/\D/g, '');
  return numero ? `https://wa.me/${numero}?text=${encodeURIComponent(mensagem)}` : '';
}

function botaoWhatsApp(mensagem, rotulo = 'Conversar no WhatsApp') {
  const link = linkWhatsApp(mensagem);
  return link ? `<a class="botao" href="${texto(link)}">${texto(rotulo)}</a>` : '';
}

function canaisContato() {
  return [
    ['WhatsApp', linkWhatsApp('Olá! Gostaria de conversar sobre imóveis.'), 'Converse diretamente com o corretor'],
    ['Telefone', corretor.telefone && `tel:${corretor.telefone}`, 'Ligue para conversar'],
    ['E-mail', corretor.email && `mailto:${corretor.email}`, corretor.email],
    ['Instagram', corretor.instagram, 'Acompanhe os imóveis e novidades'],
    ['Facebook', corretor.facebook, 'Acompanhe o corretor']
  ].filter(([, link]) => link);
}

function contatos() {
  return canaisContato().map(([nome, link]) => `<a href="${texto(link)}">${texto(nome)}</a>`).join('');
}

function caracteristicas(imovel) {
  const itens = [
    [imovel.quartos, 'quarto', 'quartos'],
    [imovel.suites, 'suíte', 'suítes'],
    [imovel.vagas, 'vaga', 'vagas']
  ];
  const detalhes = itens.filter(([valor]) => valor != null && valor !== '')
    .map(([valor, singular, plural]) => `<span>${texto(valor)} ${Number(valor) === 1 ? singular : plural}</span>`);
  if (imovel.area != null && imovel.area !== '') detalhes.push(`<span>${texto(imovel.area)} m²</span>`);
  return detalhes.join('');
}

function cartoes(anuncios) {
  if (!anuncios.length) return '<p class="empty-state">Nenhum imóvel disponível no momento.</p>';
  return `<div class="property-grid">${anuncios.map(imovel => `
    <article class="property-card">
      <a class="property-image" href="detalhes.html?id=${encodeURIComponent(imovel.id)}" aria-label="Ver detalhes de ${texto(imovel.titulo)}">
        ${foto(imovel.fotos?.[0])}
        ${imovel.status ? `<span class="status-badge" data-status="${texto(imovel.status)}">${texto(imovel.status)}</span>` : ''}
      </a>
      <div class="property-body">
        <p class="property-meta">${texto(imovel.tipo)} · ${texto(imovel.bairro)}</p>
        <h3>${texto(imovel.titulo)}</h3>
        <div class="property-features">${caracteristicas(imovel)}</div>
        <div class="property-bottom"><p class="property-price">${moeda.format(imovel.valor)}</p>
        <a class="property-link" href="detalhes.html?id=${encodeURIComponent(imovel.id)}">Ver detalhes</a></div>
      </div>
    </article>`).join('')}</div>`;
}

function detalhes() {
  const id = new URLSearchParams(window.location.search).get('id');
  const imovel = imoveis.find(item => item.id === id);
  if (!imovel) return '<div class="page-heading"><h1>Imóvel não encontrado</h1><p>Escolha um imóvel no catálogo para ver os detalhes.</p><a class="botao" href="imoveis.html">Ver imóveis</a></div>';
  document.title = `${imovel.titulo} | ${corretor.nome}`;
  const fotos = imovel.fotos || [];
  const compartilhamento = `https://wa.me/?text=${encodeURIComponent(`Confira este imóvel: ${imovel.titulo} - ${window.location.href}`)}`;
  return `
    <a class="back-link" href="imoveis.html">Voltar para imóveis</a>
    <div class="detail-header"><div><p class="eyebrow">${texto(imovel.tipo)} · ${texto(imovel.bairro)}</p><h1>${texto(imovel.titulo)}</h1>
      <div class="property-features">${caracteristicas(imovel)}</div></div>
      <p class="detail-price">${moeda.format(imovel.valor)}</p></div>
    <div class="detail-gallery">${fotos.map((imagem, indice) => `
      <button class="gallery-item" type="button" data-indice="${indice}" aria-label="Ampliar foto ${indice + 1}: ${texto(imagem.alt)}">${foto(imagem)}</button>`).join('')}</div>
    <dialog id="visor-fotos" class="photo-dialog" aria-label="Fotos do imóvel">
      <div class="photo-viewport" tabindex="0" aria-label="Área da foto. Quando ampliada, use a rolagem para ver os detalhes.">
        <img id="foto-ampliada" alt="">
      </div>
      <p id="contador-fotos" role="status"></p>
      <div class="dialog-controls"><button type="button" id="foto-anterior">Anterior</button><button type="button" id="proxima-foto">Próxima</button><button type="button" id="zoom-foto" aria-pressed="false">Ampliar mais</button><form method="dialog"><button autofocus>Fechar</button></form></div>
    </dialog>
    <section class="detail-info"><div><p class="eyebrow">CONHEÇA O IMÓVEL</p><h2>Sobre este imóvel</h2><p>${texto(imovel.descricao)}</p>
      <h3>Características</h3><ul>${(imovel.caracteristicas || []).map(item => `<li>${texto(item)}</li>`).join('')}</ul></div>
      <aside class="detail-actions"><h3>Gostou deste imóvel?</h3><p>Converse com José Maria Marques para saber mais ou agendar uma visita.</p>
        ${botaoWhatsApp(`Olá! Gostaria de agendar uma visita ao imóvel ${imovel.titulo}, no bairro ${imovel.bairro}. Quais horários estão disponíveis?`, 'Agendar visita')}
        <a class="botao botao-secundario" href="${texto(compartilhamento)}">Compartilhar pelo WhatsApp</a></aside></section>`;
}

const paginas = {
  inicio: () => `
    <section class="hero"><div class="hero-copy"><p class="eyebrow">CORRETOR DE IMÓVEIS ${corretor.creci ? `· CRECI ${texto(corretor.creci)}` : ''}</p>
      <h1>Um novo lugar para chamar de seu.</h1>
      <p>Encontre seu próximo imóvel com o acompanhamento de ${texto(corretor.nome)}.</p>
      <div class="hero-actions"><a class="botao" href="imoveis.html">Conhecer imóveis</a>${botaoWhatsApp('Olá! Gostaria de conversar sobre os imóveis.')}</div>
      <span class="hero-signature"><img class="foto-corretor" src="${texto(corretor.foto)}" alt="${texto(corretor.nome)}" hidden>${texto(corretor.nome)} · Corretor de imóveis</span></div>
      <div class="hero-media">${foto(imoveis.find(item => item.destaque && item.fotos?.length)?.fotos[0] || imoveis[0]?.fotos?.[0])}</div></section>
    <section class="featured-section"><div class="section-heading"><div><p class="section-kicker">ENCONTRE SEU ESPAÇO</p><h2>Imóveis em destaque</h2><p>Conheça oportunidades selecionadas para você.</p></div><a class="section-link" href="imoveis.html">Ver todos os imóveis</a></div>
      ${cartoes(imoveis.filter(item => item.destaque))}</section>
    <section class="intro-section"><div class="intro-content"><p class="section-kicker">ATENDIMENTO PRÓXIMO</p><h2>Conte com orientação em cada etapa.</h2><p>${texto(corretor.resumo)}</p>
      <ul class="intro-list">${(corretor.diferenciais || []).map(item => `<li>${texto(item)}</li>`).join('')}</ul><a class="section-link" href="sobre.html">Conheça o corretor</a></div>
      <div class="intro-image">${foto(imoveis[0]?.fotos?.find(imagem => /cozinha/i.test(imagem.alt || '')) || imoveis[0]?.fotos?.[0])}</div></section>
    <section class="contact-banner"><div><p class="eyebrow">VAMOS CONVERSAR?</p><h2>Seu próximo imóvel começa com uma conversa.</h2></div>${botaoWhatsApp('Olá! Gostaria de conversar sobre imóveis.')}</section>`,

  sobre: () => `
    <section class="page-heading"><p class="eyebrow">SOBRE O CORRETOR</p><h1>${texto(corretor.nome)}</h1><p>Atendimento para quem procura um imóvel.</p></section>
    <section class="about-layout"><div class="about-copy"><img class="foto-corretor" src="${texto(corretor.foto)}" alt="${texto(corretor.nome)}" hidden><p class="section-kicker">ATENDIMENTO IMOBILIÁRIO</p><h2>Conte com acompanhamento para encontrar seu imóvel.</h2>
      <p>${texto(corretor.apresentacao && corretor.apresentacao !== 'Texto de exemplo.' ? corretor.apresentacao : corretor.resumo)}</p>
      ${corretor.creci ? `<p class="creci">CRECI ${texto(corretor.creci)}</p>` : ''}
      ${botaoWhatsApp('Olá! Gostaria de conversar sobre imóveis.')}</div>
      <div class="about-facts"><h3>Diferenciais</h3><ul>${(corretor.diferenciais || []).map(item => `<li>${texto(item)}</li>`).join('')}</ul><h3>Serviços</h3><ul>${(corretor.servicos || []).map(item => `<li>${texto(item)}</li>`).join('')}</ul></div></section>`,

  imoveis: () => `
    <section class="page-heading"><p class="eyebrow">ENCONTRE SEU ESPAÇO</p><h1>Imóveis disponíveis</h1><p>Explore os imóveis e encontre o que procura.</p></section>
    <form id="busca-imoveis" class="search-form">
      <label>Bairro ou cidade<input name="localidade" type="search" placeholder="Digite a localização"></label>
      <label>Tipo do imóvel<select name="tipo"><option value="">Todos os tipos</option>${[...new Set(imoveis.map(item => item.tipo))].sort().map(tipo => `<option value="${texto(tipo)}">${texto(tipo)}</option>`).join('')}</select></label>
      <label>Faixa de preço<select name="preco"><option value="">Todos os preços</option><option value="ate-500">Até R$ 500 mil</option><option value="500-1000">De R$ 500 mil a R$ 1 milhão</option><option value="acima-1000">Acima de R$ 1 milhão</option></select></label>
      <label>Ordenar por<select name="ordem"><option value="">Ordem do cadastro</option><option value="menor">Menor preço</option><option value="maior">Maior preço</option></select></label>
      <div class="search-actions"><button class="botao" type="submit">Buscar imóveis</button><button class="botao botao-secundario" type="button" id="limpar-filtros">Limpar filtros</button></div>
    </form><p id="resumo-busca" class="results-summary" role="status"></p><div id="resultados-imoveis">${cartoes(imoveis)}</div>`,

  detalhes,

  contato: () => `
    <section class="page-heading"><p class="eyebrow">FALE COM O CORRETOR</p><h1>Vamos conversar?</h1><p>Escolha a melhor forma de entrar em contato com ${texto(corretor.nome)}.</p></section>
    <div class="contact-grid">${canaisContato().map(([nome, link, detalhe]) => `<a class="contact-card" href="${texto(link)}"><span class="contact-name">${texto(nome)}</span><span>${texto(detalhe)}</span><strong>Entrar em contato</strong></a>`).join('')}</div>`
};

conteudo.innerHTML = (paginas[pagina] || paginas.inicio)();
const fotoCorretor = document.querySelector('.foto-corretor');
if (fotoCorretor) {
  fotoCorretor.addEventListener('load', () => { fotoCorretor.hidden = false; });
  if (fotoCorretor.complete && fotoCorretor.naturalWidth > 0) fotoCorretor.hidden = false;
}
document.querySelector('#contatos-rodape').innerHTML = contatos();
const whatsapp = document.querySelector('#whatsapp');
const urlWhatsapp = linkWhatsApp('Olá! Encontrei seu contato pelo site.');
if (urlWhatsapp) { whatsapp.href = urlWhatsapp; whatsapp.hidden = false; }

function normalizarBusca(valor) {
  return String(valor || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
}

const formularioBusca = document.querySelector('#busca-imoveis');
if (formularioBusca) {
  document.querySelector('#limpar-filtros').addEventListener('click', () => {
    formularioBusca.reset();
    document.querySelector('#resultados-imoveis').innerHTML = cartoes(imoveis);
    document.querySelector('#resumo-busca').textContent = '';
    formularioBusca.elements.localidade.focus();
  });
  formularioBusca.addEventListener('submit', evento => {
    evento.preventDefault();
    const campos = new FormData(formularioBusca);
    const localidade = normalizarBusca(campos.get('localidade'));
    const tipo = campos.get('tipo');
    const preco = campos.get('preco');
    const ordem = campos.get('ordem');
    const encontrados = imoveis.filter(imovel => {
      const local = normalizarBusca(imovel.bairro).includes(localidade) || normalizarBusca(imovel.cidade).includes(localidade);
      const tipoIgual = !tipo || tipo === imovel.tipo;
      const valor = Number(imovel.valor);
      const faixa = !preco || (preco === 'ate-500' && valor <= 500000) || (preco === '500-1000' && valor > 500000 && valor <= 1000000) || (preco === 'acima-1000' && valor > 1000000);
      return local && tipoIgual && faixa;
    });
    if (ordem === 'menor') encontrados.sort((a, b) => Number(a.valor) - Number(b.valor));
    if (ordem === 'maior') encontrados.sort((a, b) => Number(b.valor) - Number(a.valor));
    document.querySelector('#resultados-imoveis').innerHTML = encontrados.length ? cartoes(encontrados) : '';
    document.querySelector('#resumo-busca').textContent = encontrados.length === 0 ? 'Nenhum imóvel corresponde à busca.' : encontrados.length === 1 ? '1 imóvel encontrado.' : `${encontrados.length} imóveis encontrados.`;
  });
}

const visorFotos = document.querySelector('#visor-fotos');
if (visorFotos) {
  const miniaturas = document.querySelectorAll('.gallery-item');
  const fotoAmpliada = document.querySelector('#foto-ampliada');
  const contadorFotos = document.querySelector('#contador-fotos');
  const areaFoto = document.querySelector('.photo-viewport');
  const botaoZoom = document.querySelector('#zoom-foto');
  let indiceAtual = 0;
  function restaurarZoom() {
    areaFoto.classList.remove('com-zoom');
    areaFoto.scrollTop = 0;
    areaFoto.scrollLeft = 0;
    botaoZoom.textContent = 'Ampliar mais';
    botaoZoom.setAttribute('aria-pressed', 'false');
  }
  function mostrarFoto(indice) {
    restaurarZoom();
    indiceAtual = (indice + miniaturas.length) % miniaturas.length;
    const imagem = miniaturas[indiceAtual].querySelector('img');
    fotoAmpliada.src = imagem.src;
    fotoAmpliada.alt = imagem.alt;
    contadorFotos.textContent = `Foto ${indiceAtual + 1} de ${miniaturas.length}`;
  }
  miniaturas.forEach(botao => botao.addEventListener('click', () => { mostrarFoto(Number(botao.dataset.indice)); visorFotos.showModal(); }));
  document.querySelector('#foto-anterior').addEventListener('click', () => mostrarFoto(indiceAtual - 1));
  document.querySelector('#proxima-foto').addEventListener('click', () => mostrarFoto(indiceAtual + 1));
  botaoZoom.addEventListener('click', () => {
    const ampliada = areaFoto.classList.toggle('com-zoom');
    botaoZoom.textContent = ampliada ? 'Ajustar foto' : 'Ampliar mais';
    botaoZoom.setAttribute('aria-pressed', String(ampliada));
    areaFoto.scrollTop = 0;
    areaFoto.scrollLeft = 0;
  });
  visorFotos.addEventListener('close', restaurarZoom);
}
