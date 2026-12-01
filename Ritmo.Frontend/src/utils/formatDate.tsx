function formatDate(data = new Date()) {
    const formatador = new Intl.DateTimeFormat('pt-BR', {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
        year: 'numeric',
    });

    // O padrão pt-BR gera "dom., 29 de nov. de 2026"
    const texto = formatador.format(data);

    // Remove os pontos das abreviações e deixa a primeira letra maiúscula
    const semPontos = texto.replace(/\./g, '');
    return semPontos.charAt(0).toUpperCase() + semPontos.slice(1);
}

export default function TodaysDate() {
    const hojeFormatado = formatDate();

    return <p>{hojeFormatado}</p>;
}
