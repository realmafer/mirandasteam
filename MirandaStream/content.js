(function() {
    // Função principal que faz a mágica acontecer
    function injectMirandaDirectPlayer() {
        // 1. Pega as informações da URL do TMDB
        const pathParts = window.location.pathname.split('/');
        const type = pathParts[1]; // 'movie' ou 'tv'
        const id = pathParts[2] ? pathParts[2].split('-')[0] : null;

        // 2. Segurança: Se não for filme/série ou se o botão já existir, para aqui
        if (!id || !['movie', 'tv'].includes(type) || document.querySelector('#miranda-direct-container')) return;

        // 3. Localiza onde o botão deve ser inserido no site
        const target = document.querySelector('.auto.actions') || document.querySelector('.header_poster_wrapper');
        if (!target) return;

        // 4. Cria o container (a caixinha azul que você vê)
        const container = document.createElement('div');
        container.id = 'miranda-direct-container';
        container.style.cssText = "margin: 20px 0; padding: 15px; background: #032541; border-radius: 12px; border: 2px solid #00d573; display: inline-block; box-shadow: 0 4px 15px rgba(0,0,0,0.4);";

        // 5. Lógica de Temporadas/Episódios (só aparece se for 'tv')
        let inputsHtml = "";
        if (type === 'tv') {
            inputsHtml = `
                <div style="margin-bottom: 10px; color: white; font-weight: bold; font-family: sans-serif; display: flex; gap: 10px; align-items: center;">
                    T: <input type="number" id="m-s" value="1" min="1" style="width: 50px; border-radius: 4px; border: none; padding: 5px; color: black; font-weight: bold;">
                    E: <input type="number" id="m-e" value="1" min="1" style="width: 50px; border-radius: 4px; border: none; padding: 5px; color: black; font-weight: bold;">
                </div>
            `;
        }

        // 6. Coloca o conteúdo (inputs + botão) dentro do container
        container.innerHTML = `
        ${inputsHtml}
        <button id="play-superflix" style="background: #00d573; color: #032541; border: none; padding: 12px 25px; border-radius: 8px; font-weight: bold; cursor: pointer; text-transform: uppercase; width: 100%; font-family: sans-serif; margin-bottom: 10px;">
            ▶ Opção 1 (SuperFlix)
        </button>

        <button id="play-embedmovies" style="background: #ffaa00; color: #032541; border: none; padding: 12px 25px; border-radius: 8px; font-weight: bold; cursor: pointer; text-transform: uppercase; width: 100%; font-family: sans-serif;">
            ▶ Opção 2 (EmbedMovies)
        </button>
`;

        // 7. Adiciona o container pronto na página do TMDB
        target.appendChild(container);

        // 8. O que acontece quando você clica no botão
        document.getElementById('play-embedmovies').onclick = () => {
    const s = document.querySelector('#m-s') ? document.querySelector('#m-s').value : "1";
    const e = document.querySelector('#m-e') ? document.querySelector('#m-e').value : "1";
    
    // Monta a URL do iframe baseada na imagem que você mandou
    const videoUrl = (type === 'movie') 
        ? `https://playerflixapi.com/filme/${id}` 
        : `https://playerflixapi.com/serie/${id}/${s}/${e}`;

    // Cria o elemento de Iframe (o player incorporado)
    const playerHtml = `
        <div id="miranda-player-wrapper" style="width:100%; margin-top:20px; background:#000; border-radius:12px; overflow:hidden; border: 2px solid #ffaa00;">
            <iframe src="${videoUrl}" width="100%" height="500px" frameborder="0" allowfullscreen scrolling="no"></iframe>
        </div>
    `;

    // Se já tiver um player aberto, remove ele antes de colocar o novo
    const oldPlayer = document.querySelector('#miranda-player-wrapper');
    if (oldPlayer) oldPlayer.remove();

    // Injeta o player logo abaixo dos botões
    container.insertAdjacentHTML('beforeend', playerHtml);
};

async function abrirPlayer(id, tipo) {
    const overlay = document.getElementById('player-overlay');
    const seasonSelect = document.getElementById('season-select');
    
    if (tipo === 'tv') {
        // Busca detalhes da série para ver quantas temporadas tem
        const resp = await fetch(`https://api.themoviedb.org/3/tv/${id}?api_key=${API_KEY}&language=pt-BR`);
        const data = await resp.json();
        
        // Preenche o seletor de temporadas
        seasonSelect.innerHTML = data.seasons.map(s => `<option value="${s.season_number}">${s.name}</option>`).join('');
        seasonSelect.dataset.id = id; // Guarda o ID para usar depois
        document.getElementById('episode-list').style.display = 'grid';
        
        carregarEpisodios(); // Carrega os episódios da 1ª temporada
    } else {
        document.getElementById('episode-list').style.display = 'none';
        document.getElementById('season-selector-container').style.display = 'none';
        atualizarVideo(id, 'movie');
    }
    overlay.style.display = 'flex';
}
async function carregarEpisodios() {
    const id = document.getElementById('season-select').dataset.id;
    const season = document.getElementById('season-select').value;
    const container = document.getElementById('episode-list');

    const resp = await fetch(`https://api.themoviedb.org/3/tv/${id}/season/${season}?api_key=${API_KEY}&language=pt-BR`);
    const data = await resp.json();

    container.innerHTML = data.episodes.map(ep => `
        <button onclick="atualizarVideo('${id}', 'tv', ${season}, ${ep.episode_number})" 
                style="background: #161b22; color: white; border: 1px solid #00d573; padding: 10px; cursor: pointer; border-radius: 5px;">
            Ep ${ep.episode_number}
        </button>
    `).join('');
}
function atualizarVideo(id, tipo, s = 1, e = 1) {
    const iframe = document.getElementById('main-player');
    const rota = (tipo === 'movie') ? `filme/${id}` : `serie/${id}/${s}/${e}`;
    iframe.src = `https://playerflixapi.com/${rota}`;
}
        
    }

    // Executa a função a cada 2 segundos para garantir que o botão apareça
    setInterval(injectMirandaDirectPlayer, 2000);
})();