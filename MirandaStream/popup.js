// Este script roda apenas dentro da janelinha da extensão
document.addEventListener('DOMContentLoaded', function() {
    const botao = document.getElementById('btn-msg');
    
    botao.addEventListener('click', () => {
        // Envia uma mensagem para o script que está na página (content.js)
        alert("Miranda no comando! O popup está funcionando.");
    });
});