react
axios 
lucide-react
react router doom
json-server
tailwindcss 
postcss 
autoprefixer

Nome da plataforma: AimBet

Membros: Matheus José Lopes & Pedro Silveira Costa

O sistema:

Uma aplicação web utilizando React, que simula uma plataforma acadêmica de apostas fictícias focada em e-sports de jogos FPS. Na plataforma, o administrador disponibiliza partidas de jogos competitivos como Counter-Strike 2, Valorant, Tom Clancy's Rainbow Six Siege e Call of Duty: Modern Warfare  para apostas simuladas.
Os usuários poderão visualizar os confrontos disponíveis, analisar informações básicas (times, formato da partida, placar simulado), realizar apostas utilizando um saldo fictício e acompanhar os resultados em tempo real.
Após o encerramento de cada partida, o  administrador define o resultado final. A aplicação deverá então atualizar automaticamente todas as apostas realizadas, indicando quais foram vencedoras ou perdedoras, além de recalcular o saldo fictício dos usuários conforme as regras definidas pela equipe.

Funcionalidade extra: (clutch chllenge)

Em vez de apostar contra a plataforma, o sistema contará com um modo de apostas diretas entre usuários (Peer-to-Peer / 1v1). O Usuário A poderá criar um desafio selecionando uma partida de e-sports (ex: FURIA vs NAVI no CS2), definindo o valor da aposta (ex: 100 reais) e escolhendo seu palpite (ex: vitória da FURIA).
Ao criar o desafio, será gerado um link compartilhável.
O Usuário B, ao acessar o link, deverá fazer login e visualizar os detalhes do desafio. Para aceitá-lo, será obrigatório escolher um resultado oposto ao do Usuário A (ex: vitória da NAVI) e possuir saldo suficiente para cobrir a aposta.
Após a confirmação, o sistema bloqueia automaticamente o valor apostado de ambos os usuários.
Quando a partida for finalizada (com resultado definido pelo sistema ou simulação), o vencedor receberá o valor total acumulado da aposta (ex: 200 reais), enquanto o perdedor terá seu valor apostado descontado. Em caso de cancelamento da partida, ambos os usuários recebem o reembolso integral de suas apostas.


Organização de tarefas iniciais:

Matheus Lopes:

estrutura inicial do projeto 
criação das telas principais (Home, Partida, Desafio)
estilização geral
componentes 
responsividade e refinamento visual
simulação de partidas ao vivo (eventos e atualização de placar)

Pedro Silveira:

gerenciamento de estado 
sistema de saldo fictício
lógica de apostas padrão (contra o sistema)
implementação do "clutch challenge" , a funcionalidade extra
histórico de apostas e resultados
