const btnTema = document.getElementById('btn-tema');
const cepConteudo = document.getElementById('cep-conteudo');
const btnBuscarCep = document.getElementById('btn-buscar-cep');
const climaconteudo = document.getElementById('clima-conteudo');
const btnAtualizar = document.getElementById('btn-atualizar');
const cpfInput = document.getElementById('cpf-input');
const cpfConteudo = document.getElementById('cpf-conteudo');
const btnCpf = document.getElementById('btn-cpf');
const artistaInput = document.getElementById('artista-input');
const musicaInput = document.getElementById('musica-input');
const letraConteudo = document.getElementById('letra-conteudo');
const btnLetra = document.getElementById('btn-letra');
const arteInput = document.getElementById('arte-input');
const arteConteudo = document.getElementById('arte-conteudo');
const btnArte = document.getElementById('btn-arte');
const wikiInput = document.getElementById('wiki-input');
const wikiConteudo = document.getElementById('wiki-conteudo');
const btnWiki = document.getElementById('btn-wiki');
const livroInput = document.getElementById('livro-input');
const livroConteudo = document.getElementById('livro-conteudo');
const btnLivro = document.getElementById('btn-livro');

function alterarTema() {

    document.body.classList.toggle ('dark-mode');

    const isDark= document.body.classList.contains('dark-mode');

    btnTema.textContent = isDark ? 'Modo Claro' : 'Modo Escuro';
    localStorage.setItem('temaPreferido',isDark ? 'escuro' : 'claro');
}

function carregarTemaSalvo() {
    const temaSalvo = localStorage.getItem('temaPreferido');

    if(temaSalvo === 'escuro') {
        document.body.classList.add('dark-mode');
        btnTema.textContent = 'Modo Claro';
    }
}

async function buscarCep() {
    const cep = document.getElementById('cep-input').value;

    if (cep.length !== 8) {
        alert('Por favor, insira um CEP válido com 8 dígitos.');
        return;
    }

    try {
        const response = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
        const data = await response.json();

        if (data.erro) {
            alert('CEP não encontrado. Por favor, verifique o CEP e tente novamente.');
            return;
        }

        cepConteudo.innerHTML = `
            <p><strong>CEP:</strong> ${data.cep}</p>
            <p><strong>Logradouro:</strong> ${data.logradouro}</p>
            <p><strong>Bairro:</strong> ${data.bairro}</p>
            <p><strong>Cidade:</strong> ${data.localidade}</p>
            <p><strong>Estado:</strong> ${data.uf}</p>
        `;
    } catch (error) {
        alert('Ocorreu um erro ao buscar o CEP. Por favor, tente novamente mais tarde.');
        console.error('Erro ao buscar CEP:', error);
    }
}

async function buscarClima() {
    climaconteudo.innerHTML = '<p>Carregando informações do clima...</p>'; // Limpa o conteúdo anterior

    const lat = -16.6869; // Latitude de Goiânia
    const lon = -49.2648; // Longitude de Goiânia
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,wind_speed_10m`;
    
    try {
        const response = await fetch(url);
        const data = await response.json();

        if(response.status !== 200) {
            throw new Error('Erro ao buscar informações do clima.');
        }

        climaconteudo.innerHTML = `
            <p><strong>Temperatura:</strong> ${data.current.temperature_2m}°C</p>
            <p><strong>Umidade:</strong> ${data.current.relative_humidity_2m}%</p>
            <p><strong>Velocidade do Vento:</strong> ${data.current.wind_speed_10m} km/h</p>
        `;
    } catch (error) {
        alert('Ocorreu um erro ao buscar o clima. Por favor, tente novamente mais tarde.');
        console.error('Erro ao buscar clima:', error);
    }
}

function cpfValido(cpf) {
    // precisa ter 11 números, e não podem ser todos iguais
    if (cpf.length !== 11 || /^(\d)\1{10}$/.test(cpf)) return false;

    // confere os dois dígitos verificadores
    return [9, 10].every((posicao) => {
        let soma = 0;
        for (let i = 0; i < posicao; i++) {
            soma += Number(cpf[i]) * (posicao + 1 - i);
        }
        return (soma * 10) % 11 % 10 === Number(cpf[posicao]);
    });
}

function validarCpf() {
    const cpf = cpfInput.value.replace(/\D/g, ''); // tira pontos e traço
    cpfConteudo.textContent = cpfValido(cpf) ? 'CPF válido.' : 'CPF inválido.';
}

async function buscarLetra() {
    const artista = artistaInput.value.trim();
    const musica = musicaInput.value.trim();

    if (!artista || !musica) {
        alert('Preencha o artista e a música.');
        return;
    }

    letraConteudo.textContent = 'Buscando...';

    try {
        const response = await fetch(
            `https://api.lyrics.ovh/v1/${encodeURIComponent(artista)}/${encodeURIComponent(musica)}`
        );
        const data = await response.json();

        letraConteudo.textContent = response.ok && data.lyrics
            ? data.lyrics
            : 'Letra não encontrada.';
    } catch (error) {
        letraConteudo.textContent = 'Não foi possível buscar a letra. Tente novamente mais tarde.';
        console.error('Erro ao buscar letra:', error);
    }
}

async function buscarWiki() {
    const termo = wikiInput.value.trim().replaceAll(' ', '_');
    if (!termo) return;

    wikiConteudo.textContent = 'Buscando...';

    try {
        const response = await fetch(
            `https://pt.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(termo)}`
        );

        if (response.status === 404) {
            wikiConteudo.textContent = 'Página não encontrada.';
            return;
        }
        if (!response.ok) throw new Error(`Erro ${response.status}`);

        const data = await response.json();

        const titulo = document.createElement('h3');
        titulo.textContent = data.title;

        const resumo = document.createElement('p');
        resumo.textContent = data.extract;

        const link = document.createElement('a');
        link.href = data.content_urls.desktop.page;
        link.target = '_blank';
        link.textContent = 'Ler artigo completo';

        wikiConteudo.replaceChildren(titulo, resumo, link);

        if (data.thumbnail) {
            const imagem = document.createElement('img');
            imagem.src = data.thumbnail.source;
            imagem.alt = data.title;
            imagem.style.maxWidth = '100%';
            titulo.after(imagem);
        }
    } catch (error) {
        wikiConteudo.textContent = 'Não foi possível pesquisar. Tente novamente.';
        console.error('Erro ao buscar na Wikipédia:', error);
    }
}

async function buscarLivro() {
    const termo = livroInput.value.trim();
    if (!termo) return;

    livroConteudo.textContent = 'Buscando...';

    try {
        const response = await fetch(
            `https://openlibrary.org/search.json?q=${encodeURIComponent(termo)}&fields=title,author_name,first_publish_year,cover_i&limit=3`
        );
        if (!response.ok) throw new Error(`Erro ${response.status}`);

        const data = await response.json();

        if (data.docs.length === 0) {
            livroConteudo.textContent = 'Nenhum livro encontrado.';
            return;
        }

        livroConteudo.innerHTML = data.docs.map((livro) => `
            ${livro.cover_i ? `<img src="https://covers.openlibrary.org/b/id/${livro.cover_i}-M.jpg" alt="Capa do livro">` : ''}
            <p><strong>Título:</strong> ${livro.title}</p>
            <p><strong>Autor:</strong> ${livro.author_name?.join(', ') ?? 'Desconhecido'}</p>
            <p><strong>Primeira publicação:</strong> ${livro.first_publish_year ?? 'Não informada'}</p>
        `).join('<hr>');
    } catch (error) {
        livroConteudo.textContent = 'Não foi possível buscar o livro.';
        console.error('Erro ao buscar livro:', error);
    }
}


btnTema.addEventListener('click', alterarTema);
btnBuscarCep.addEventListener('click',buscarCep);
carregarTemaSalvo();
buscarClima();
btnAtualizar.addEventListener('click', buscarClima);
btnCpf.addEventListener('click', validarCpf);
btnLetra.addEventListener('click', buscarLetra);
btnWiki.addEventListener('click', buscarWiki);
btnLivro.addEventListener('click', buscarLivro);