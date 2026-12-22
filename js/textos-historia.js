// Textos da narrativa: capítulos do dia, arcos do amor, atos da semana e do mês, ganchos.
// Regra da casa: o gancho sempre aponta para algo que vai mesmo acontecer no céu, com data.
// Nada de ameaça nem de medo. Escreva sem marcar gênero ("você", "quem", "alguém").

// A Lua fica de 2 a 3 dias em cada casa. Cada dia é uma cena: chegada, desenvolvimento, desfecho.
// CAPITULO_DIA[casa - 1][cena] = [manchete, abertura]
export const CAPITULO_DIA = [
  [
    ["Hoje a história é sobre você", "A Lua chega à parte do céu que fala de você, e o mês recomeça por dentro. O que você sente aparece no rosto, então é melhor dizer do que disfarçar."],
    ["Você no centro da cena", "As pessoas estão reagindo ao que você mostra. Escolha uma coisa que só depende de você e dê o primeiro passo antes que o dia escolha por você."],
    ["O que você decidiu ser", "A Lua se despede desta fase. Antes de passar para o próximo assunto, repare no que mudou em você nos últimos dois dias."],
  ],
  [
    ["Quanto vale o que é seu?", "O assunto agora é segurança: dinheiro, conforto e aquilo que você não negocia. Um gasto ou uma conversa hoje mostra o que você valoriza de verdade."],
    ["O preço de dizer sim", "Você percebe onde está entregando tempo ou dinheiro demais. Colocar um limite pequeno hoje já muda o resto do mês."],
    ["Fique com o que te sustenta", "Fim da fase prática. Guarde o que funciona, corte uma despesa que não faz falta e permita-se um prazer simples."],
  ],
  [
    ["Alguém tem algo a te dizer", "Recados, conversas e encontros rápidos ganham peso. Uma frase solta pode trazer a informação que faltava."],
    ["A conversa que estava pendente", "As palavras saem com facilidade. Se há algo entalado, hoje dá para falar sem transformar em briga."],
    ["Leia nas entrelinhas", "Depois de tanta troca, vale juntar as peças: quem apareceu, o que se repetiu e o que ficou sem resposta."],
  ],
  [
    ["Um passo para dentro", "A Lua puxa você para casa. O barulho de fora perde a graça, e uma lembrança ou alguém da família pede espaço."],
    ["O que a sua casa sabe de você", "Emoções antigas aparecem em situações novas. Cuidar do seu canto hoje é um jeito de cuidar de si."],
    ["Feche a porta com carinho", "Últimas horas de recolhimento. Resolva um detalhe da casa ou faça aquela ligação, porque logo a vontade vai ser de sair."],
  ],
  [
    ["O frio na barriga voltou", "Começam os dias mais leves do mês: paquera, criação, riso. Você tem mais brilho do que imagina, e alguém vai notar."],
    ["Permita-se querer", "O prazer está em pauta. Faça algo só porque dá vontade e repare em quem aparece quando você relaxa."],
    ["Guarde este momento", "A fase do romance chega ao fim em clima de festa. Diga o que gostou de viver; quem ouve pode estar esperando por isso."],
  ],
  [
    ["Arrumar a casa por dentro", "Acabou a festa, e dá até um alívio. Uma lista curta e um corpo bem cuidado devolvem a sensação de controle."],
    ["O detalhe que muda tudo", "Você enxerga o que ninguém viu. Use isso para consertar uma coisa, não para se cobrar por dez."],
    ["Missão cumprida, ou quase", "Encerre o que dá e solte o resto. Daqui a pouco o foco sai das tarefas e vai para as pessoas."],
  ],
  [
    ["O outro entra em cena", "A partir de agora, quase tudo passa por alguém: par, sócio, amigo próximo. O que incomoda no outro costuma contar algo sobre você."],
    ["A dois é diferente", "Uma conversa honesta vale mais do que uma semana de sinais. Pergunte primeiro e só depois conclua."],
    ["O combinado não sai caro", "Hora de fechar acordos. O que ficar claro hoje evita um mal-entendido na próxima fase, que é bem mais intensa."],
  ],
  [
    ["Debaixo da superfície", "O clima fica denso e interessante. Você percebe o que não foi dito, e sua intuição acerta mais do que erra."],
    ["A verdade que dá alívio", "Um assunto guardado pede luz. Falar com cuidado dói menos do que continuar carregando sem ajuda."],
    ["Deixe ir o que já foi", "Algo termina aqui, nem que seja só um jeito de pensar. O espaço que se abre vai fazer sentido muito em breve."],
  ],
  [
    ["O horizonte chamou", "O peso dos últimos dias se dissolve e você volta a pensar grande. Uma ideia, uma viagem ou um curso começa como simples curiosidade."],
    ["E se desse certo?", "Essa é a pergunta do dia. Dê o primeiro passo prático de um plano que você anda tratando como sonho."],
    ["Você já não pensa igual", "Uma certeza antiga perdeu força, e isso é boa notícia. Leve essa visão nova para a próxima fase, a das metas."],
  ],
  [
    ["Tem gente olhando", "Seu trabalho e sua imagem estão em evidência. O que você entrega hoje fala por você em salas onde você não está."],
    ["O degrau seguinte", "Você sabe exatamente qual é a tarefa que evita. É ela que faz diferença agora."],
    ["O reconhecimento vem de dentro", "Feche o ciclo profissional com um balanço honesto. Você avançou mais do que costuma admitir."],
  ],
  [
    ["Sua turma aparece", "Convites, grupos e boas ideias circulam. A pessoa certa pode chegar por meio de alguém que você já conhece."],
    ["Ninguém chega longe sozinho", "Peça ajuda ou ofereça a sua. Um plano para o futuro sai do papel quando você conta para alguém."],
    ["Quem fica quando a festa acaba", "Repare em quem te faz bem de verdade. O fim desta fase pede menos gente e mais verdade."],
  ],
  [
    ["Silêncio no palco", "A Lua entra na última etapa do ciclo. O corpo pede pausa, e os sonhos e as coincidências dizem mais do que as conversas."],
    ["O que você ainda não contou", "Um sentimento guardado bate à porta. Escreva, descanse, chore se precisar; não é dia de decidir."],
    ["A noite antes do recomeço", "Últimas horas antes de o ciclo da Lua recomeçar para você. Solte uma coisa hoje, para começar o próximo ciclo mais leve."],
  ],
];

// Segunda leitura do amor, para o dia não repetir a do dia anterior na mesma casa.
export const AMOR_CENA_2 = [
  "Quem se interessa por você está prestando atenção. Mostre o que quer sem esperar que adivinhem.",
  "Repare em quem demonstra com atitudes. Promessa bonita não substitui presença.",
  "Uma pergunta boa aproxima mais do que um elogio. Puxe a conversa que só vocês dois teriam.",
  "Carinho hoje tem cheiro de casa. Se há mágoa antiga, comece pelo que você sente, não pelo que o outro fez.",
  "O romance pede leveza: menos análise, mais riso. Quem está só pode se surpreender com um convite simples.",
  "Amor também é dividir o peso. Uma ajuda na hora certa vale por uma declaração.",
  "Olhe para a relação de fora por um minuto. O que você pediria, se tivesse certeza de que seria ouvido?",
  "O desejo fica mais forte quando há confiança. Conte um segredo pequeno e veja o que volta.",
  "Saiam do lugar de sempre, nem que seja por uma hora. Quem está só pode se encantar por alguém bem diferente.",
  "Dá para ter ambição e afeto no mesmo dia. Avise que o dia está cheio e marque a hora do encontro.",
  "Um amigo pode enxergar no seu amor algo que você não vê. Ouça, e depois decida com o seu coração.",
  "Saudade, sonho, lembrança: o coração trabalha em silêncio. Não mande a mensagem de madrugada; releia de manhã.",
];

// Aspecto exato da Lua no dia: a tensão ou o empurrão, com hora real.
export const LUA_TENSA = {
  sol: "o que você quer e o que você sente puxam para lados opostos. Não precisa resolver na hora",
  mercurio: "uma mensagem pode soar pior do que era. Releia antes de responder",
  venus: "bate uma carência, ou a sensação de dar mais do que recebe. Peça, em vez de testar",
  marte: "a paciência encurta. É o momento em que uma provocação vira briga, ou vira ação bem usada",
  jupiter: "vem a tentação de exagerar, prometer ou gastar além da conta",
  saturno: "o clima pesa e alguém pode parecer frio. Não leia distância como rejeição",
  urano: "algo sai do roteiro. O imprevisto irrita primeiro e só depois mostra a que veio",
  netuno: "fica difícil separar intuição de fantasia. Deixe a conclusão para depois",
  plutao: "um assunto mexe mais do que deveria. A reação forte mostra onde ainda dói",
};
export const LUA_LEVE = {
  sol: "tudo se encaixa por um momento, e você se sente em paz com quem é",
  mercurio: "as palavras certas aparecem. Boa hora para aquela conversa",
  venus: "o carinho vem fácil. Boa hora para um convite, um elogio ou um abraço",
  marte: "chega um impulso de coragem. Faça o que vinha adiando",
  jupiter: "uma boa notícia ou uma boa companhia abre o dia",
  saturno: "você encontra firmeza. O que combinar nesse momento tende a durar",
  urano: "uma ideia ou uma pessoa diferente dá graça ao dia",
  netuno: "a sensibilidade está afinada: música, arte e gentileza tocam fundo",
  plutao: "você enxerga a raiz de uma questão, e isso traz força",
};

// O que muda quando a Lua troca de casa (completa "a história ...").
export const VIRADA_CASA = [
  "volta para você: energia nova e vontade de começar",
  "fica prática: dinheiro, conforto e o que te dá segurança",
  "ganha voz: conversas, recados e encontros rápidos",
  "vai para dentro de casa: família, memória e descanso",
  "fica romântica: paquera, prazer e riso",
  "pede ordem: corpo, rotina e pequenas pendências",
  "vira a dois: parcerias, acordos e conversas francas",
  "fica intensa: intimidade, verdades e desapego",
  "abre a janela: planos, viagens e vontade de aprender",
  "sobe ao palco: trabalho, metas e reconhecimento",
  "chama a turma: amigos, convites e futuro",
  "desacelera: silêncio, sonhos e recolhimento",
];

// Perguntas que ficam no ar sobre a próxima virada.
export const PERGUNTA_CASA = [
  "Que versão sua está pronta para aparecer?",
  "O que você vai parar de dar barato?",
  "Quem vai puxar a conversa que muda o rumo?",
  "O que a sua casa está pedindo há tempos?",
  "Quem aparece quando você se permite brilhar?",
  "Que hábito pequeno vira o jogo?",
  "O que vocês dois ainda não disseram em voz alta?",
  "O que termina para outra coisa poder começar?",
  "Para onde você iria se o medo não opinasse?",
  "Quem está reparando no seu trabalho?",
  "Que amizade está prestes a mudar de lugar?",
  "O que o seu coração já sabe e você ainda não admitiu?",
];

// Arco do amor: Vênus por casa solar. Dura semanas e tem começo, meio e fim.
export const CAPITULO_AMOR = [
  { titulo: "Todo mundo repara em você", meio: "Seu charme abre portas. O risco é gostar mais da admiração do que da pessoa." },
  { titulo: "O valor do que é seu", meio: "Você descobre quem oferece presença e quem oferece só promessa." },
  { titulo: "A mensagem que muda tudo", meio: "O amor anda pelas palavras: um recado, um áudio, uma conversa que se estende." },
  { titulo: "De volta para casa", meio: "O coração procura abrigo. Alguém do passado, ou um jeito antigo de amar, pode reaparecer." },
  { titulo: "Borboletas no estômago", meio: "É a fase mais apaixonada do ciclo. Viva sem pedir garantia no primeiro encontro." },
  { titulo: "Amor de todo dia", meio: "O sentimento se prova nos detalhes. Quem ajuda, fica." },
  { titulo: "Nós dois", meio: "A relação vira assunto principal: assumir, renovar ou deixar claro o que cada um quer." },
  { titulo: "Sem disfarces", meio: "A atração aprofunda e as máscaras caem. Ciúme é convite para conversar, não para vigiar." },
  { titulo: "Um amor fora do mapa", meio: "O encanto mora no diferente: outra cidade, outra cultura, outra forma de pensar." },
  { titulo: "Amor à vista de todos", meio: "O romance sai do privado. Admiração e trabalho se misturam com o afeto." },
  { titulo: "De amizade a algo mais", meio: "A pessoa certa pode já estar no seu círculo. Repare em quem sempre puxa a cadeira ao seu lado." },
  { titulo: "O que o coração guarda", meio: "O amor fica em segredo por um tempo. É quando você entende o que realmente quer." },
];

// Cena de abertura e de fechamento da semana e do mês (completa "De segunda a quarta, ...").
export const CENA_CASA = [
  "o foco é você: vontade de recomeçar e de fazer do seu jeito",
  "o assunto é segurança: dinheiro, conforto e o que você não negocia",
  "a vida acontece nas conversas: recados, encontros e ideias que se cruzam",
  "a cena é em casa: família, lembranças e necessidade de colo",
  "o clima é de romance: brilho, prazer e coragem para se mostrar",
  "o roteiro é prático: colocar ordem, cuidar do corpo e resolver pendências",
  "tudo passa pelo outro: parceria, acordo e conversa franca",
  "o tom é intenso: intimidade, verdades e coisas que pedem fim",
  "o horizonte abre: planos, viagens e vontade de aprender",
  "os olhos se voltam para o seu trabalho: metas, imagem e reconhecimento",
  "os amigos entram em cena: convites, grupos e planos de futuro",
  "o ritmo baixa: descanso, sonhos e um balanço silencioso",
];

// Guia do Ano: nome do ano (Ascendente da revolução solar) e de cada mês (casa por onde o Sol passa).
export const TITULO_ANO = [
  "O ano do recomeço", "O ano de criar raízes", "O ano das conversas que mudam tudo", "O ano de voltar para casa",
  "O ano de brilhar", "O ano de pôr a vida em ordem", "O ano dos encontros", "O ano da transformação",
  "O ano de ir mais longe", "O ano da grande meta", "O ano da liberdade", "O ano de ouvir a si",
];
export const TITULO_MES = [
  "Você em primeiro plano", "O que tem valor", "A palavra certa", "A volta para casa", "O coração acelera", "A vida em ordem",
  "O encontro", "O que precisa mudar", "O mundo é maior", "O topo da montanha", "A sua gente", "Antes do recomeço",
];

// Relatório do Amor: o que você deseja (Vênus) contra o que você precisa (Lua), por elemento.
export const PADRAO_AMOR = {
  "fogo-fogo": "Você deseja paixão e precisa de paixão. Entra de cabeça, vive intensamente e se desencanta quando o ritmo cai. O padrão: confundir calmaria com fim. A virada é descobrir que o amor também respira nos dias comuns.",
  "fogo-terra": "Você se atrai por quem incendeia, mas só dorme em paz com quem fica. O padrão: escolher a faísca e depois cobrar segurança dela. A virada é procurar alguém que tenha as duas coisas, mesmo que em doses menores.",
  "fogo-ar": "Você quer emoção e precisa de espaço. Conquista rápido e se afasta quando a relação pesa. O padrão: sumir antes de explicar. A virada é avisar que precisa de ar, em vez de simplesmente abrir a janela e ir embora.",
  "fogo-água": "Você se mostra forte e sente tudo fundo. Conquista com ousadia e depois teme não encontrar acolhimento. O padrão: atacar quando, na verdade, está doendo. A virada é dizer \"isso me magoou\" antes de levantar a voz.",
  "terra-fogo": "Você escolhe pela estabilidade e, por dentro, precisa de aventura. O padrão: construir algo seguro e depois sentir tédio dentro dele. A virada é levar novidade para a relação, e não para fora dela.",
  "terra-terra": "Você ama com constância e espera o mesmo. O padrão: ficar tempo demais no que já não funciona, por lealdade ou costume. A virada é entender que segurança também se perde por falta de movimento.",
  "terra-ar": "Você quer algo concreto, mas precisa de liberdade para pensar. O padrão: resolver sentimento como se fosse tarefa. A virada é conversar sobre o que sente antes de já ter a solução pronta.",
  "terra-água": "Você oferece chão e precisa de carinho. O padrão: cuidar de todo mundo e esperar, em silêncio, que alguém perceba o seu cansaço. A virada é pedir com todas as letras.",
  "ar-fogo": "Você se encanta pela mente e se prende pela paixão. O padrão: conversas incríveis que viram corrida, e o interesse que cai quando não há mais desafio. A virada é deixar que te conheçam depois da conquista.",
  "ar-terra": "Você gosta de leveza, mas por dentro quer garantia. O padrão: dizer que está tudo bem sem compromisso, quando não está. A virada é assumir o que quer antes de a relação decidir por você.",
  "ar-ar": "Você ama conversando e precisa de espaço. O padrão: explicar o sentimento em vez de sentir. A virada é ficar em silêncio ao lado de alguém e descobrir que isso também é intimidade.",
  "ar-água": "Você parece leve e sente em profundidade. O padrão: fazer piada quando algo dói, e se ressentir porque ninguém notou. A virada é deixar que vejam o que está por baixo do bom humor.",
  "água-fogo": "Você sonha com fusão, mas se irrita quando se sente em dependência. O padrão: aproximar, sufocar e afastar. A virada é perceber que pedir espaço não diminui o amor.",
  "água-terra": "Você se entrega e precisa de provas concretas. O padrão: ler cada atraso como sinal de desamor. A virada é combinar o que é importante para você, em vez de medir em segredo.",
  "água-ar": "Você ama com a alma e se acalma com a razão. O padrão: mergulhar fundo e, de repente, analisar tudo de longe. A virada é avisar quando está processando, para o outro não achar que você foi embora.",
  "água-água": "Você sente por dois. O padrão: absorver a dor do outro e se perder nela. A virada é perguntar \"isso é meu?\" antes de carregar. Amor bom também tem margem.",
};
