// Leitura completa da alma gêmea. Sem gênero marcado: "essa pessoa", "alguém", "quem".
// Cada capítulo sai de um ponto diferente do mapa, na ordem Áries a Peixes.

// Casa 7: quem é essa pessoa.
export const TRACOS = [
  ["Direta", "Corajosa", "Impaciente", "Divertida", "Leal"], ["Calma", "Sensual", "Teimosa", "Generosa", "Confiável"], ["Curiosa", "Falante", "Leve", "Inquieta", "Esperta"],
  ["Protetora", "Sensível", "Caseira", "Intuitiva", "Orgulhosa"], ["Calorosa", "Vaidosa", "Criativa", "Generosa", "Marcante"], ["Atenta", "Discreta", "Prática", "Exigente", "Prestativa"],
  ["Gentil", "Charmosa", "Diplomática", "Indecisa", "Justa"], ["Intensa", "Reservada", "Magnética", "Desconfiada", "Fiel"], ["Otimista", "Livre", "Sincera", "Aventureira", "Distraída"],
  ["Madura", "Ambiciosa", "Reservada", "Constante", "Irônica"], ["Original", "Independente", "Amiga", "Imprevisível", "Idealista"], ["Sonhadora", "Empática", "Artística", "Distraída", "Romântica"],
];

export const PERSONA = [
  ["Essa pessoa vive no presente. Decide rápido, erra rápido e recomeça sem drama. Desde cedo aprendeu a se virar, e por isso tem um jeito de quem resolve primeiro e explica depois.", "Em grupo, é quem chama todo mundo para sair e quem defende um amigo sem pensar duas vezes. A sós, mostra um lado que pouca gente conhece: gosta de ouvir que fez bem e guarda uma ternura quase infantil para quem conquista a sua confiança."],
  ["Essa pessoa escolhe com calma e, quando escolhe, fica. Tem gosto pelas coisas boas da vida: comida feita sem pressa, lençol limpo, música baixa, uma casa com cheiro de casa.", "Parece tranquila, e quase sempre é. Mas tem opinião firme e não muda de ideia por pressão. Quem insiste, perde; quem espera, ganha. Por trás da calma mora alguém que sente muito e demonstra com o corpo: o abraço, a mão nas costas, o prato servido."],
  ["Essa pessoa tem três assuntos abertos ao mesmo tempo e consegue voltar a todos. Lê de tudo um pouco, faz perguntas boas e transforma qualquer fila em conversa.", "Muda de humor como muda de aba, e raramente guarda rancor. O que pouca gente nota é que fala bastante também para esconder quando algo doeu. Quem aprende a ouvir o silêncio entre duas piadas chega perto de verdade."],
  ["Essa pessoa tem memória para o que importa: datas, cheiros, a história que você contou de passagem. Chega devagar, observa o ambiente e só relaxa quando sente que pode.", "Cuida de todo mundo e demora a pedir cuidado. Tem uma casca que confunde quem olha de longe, às vezes até parece frieza. De perto, é o contrário: é alguém que chora com filme, guarda bilhete antigo e faz da própria casa um abrigo para os seus."],
  ["Essa pessoa ocupa espaço sem precisar de esforço. Conta histórias com o corpo inteiro, lembra de elogiar e faz quem está por perto se sentir importante.", "Gosta de ser vista, sim, mas gosta ainda mais de ter motivo para isso. Por trás da confiança existe alguém que se cobra e que sente quando não é notado. Quem percebe esse detalhe, e elogia na hora certa, ganha uma lealdade rara."],
  ["Essa pessoa vê o que falta antes de todo mundo. Chega no horário, lembra do guarda-chuva, sabe qual remédio você toma. Não faz alarde: resolve.", "É mais engraçada do que parece à primeira vista, com um humor seco que aparece quando confia. Cobra muito de si, às vezes demais, e nem sempre percebe quanto é querida. Ao lado de quem elogia o esforço, e não só o resultado, essa pessoa floresce."],
  ["Essa pessoa tem o dom de deixar os outros à vontade. Sabe o que vestir, o que dizer e, principalmente, quando não dizer. Gosta de gente, de beleza e de conversa equilibrada.", "Detesta grosseria e evita briga até onde dá. Por isso, às vezes, engole o que queria falar. Ao seu lado, aprende a dizer não sem culpa, e você aprende que delicadeza também é força."],
  ["Essa pessoa observa muito antes de falar. Lê o ambiente, percebe a mentira pequena e guarda para si. Tem poucos amigos e colocaria a mão no fogo por todos eles.", "Já passou por alguma coisa que ensinou a não se entregar fácil, e isso aparece no olhar. Não gosta de conversa rasa. Quando abre a porta, abre inteira: conta o que nunca contou e espera que você faça o mesmo."],
  ["Essa pessoa tem planos para daqui a pouco e para daqui a dez anos. Ri de si, aceita convite em cima da hora e acha sempre um lado bom, mesmo em dia ruim.", "Fala o que pensa, às vezes antes de pensar. Precisa de espaço para respirar e não lida bem com cobrança. Mas não confunda: quando encontra alguém que caminha junto, em vez de segurar, essa pessoa volta por vontade própria. Todas as vezes."],
  ["Essa pessoa amadureceu cedo. Tem responsabilidade, tem horário e tem um plano que quase ninguém conhece. No começo parece séria demais, até soltar a primeira ironia no momento perfeito.", "Não promete o que não pode cumprir, e por isso às vezes parece distante. O carinho vem em forma de presença: aparece na mudança, leva ao aeroporto, fica até o fim. Com o tempo, fica mais leve. É alguém que rejuvenesce quando ama."],
  ["Essa pessoa não cabe em descrição. Tem um gosto estranho para alguma coisa, uma opinião que ninguém espera e amigos de mundos que não combinam entre si.", "Defende causas, defende os amigos e defende a própria liberdade. Pode parecer distante quando está só pensando. Não gosta de joguinho nem de rótulo apressado. Quando ama, ama como quem escolhe todo dia, e não como quem se acostumou."],
  ["Essa pessoa sente o ambiente antes de entrar. Tem alma de artista, mesmo que trabalhe com planilha: canta no banho, chora com música, inventa apelido para tudo.", "Perde a chave, esquece o horário, mas nunca esquece como você estava se sentindo naquele dia. Às vezes some para dentro de si e precisa de silêncio para voltar. Quem respeita esse mar recebe uma forma de amor que não cobra e não mede."],
];

export const LUZ = [
  ["Diz o que quer, sem fazer você adivinhar", "Defende você na sua frente e pelas suas costas", "Transforma uma terça comum em programa"], ["Cumpre o que promete", "Faz você descansar de verdade", "Sabe demonstrar carinho sem precisar de palavra"], ["Nunca falta assunto", "Faz você rir no meio de um dia ruim", "Tem curiosidade sincera pela sua vida"],
  ["Lembra do que é importante para você", "Faz você ter para onde voltar", "Percebe quando algo não está bem"], ["Comemora as suas vitórias como se fossem próprias", "Tem coragem de demonstrar amor em público", "Coloca cor na rotina"], ["Cuida dos detalhes que ninguém vê", "Está presente quando dá problema", "Melhora a sua vida em coisas concretas"],
  ["Sabe ouvir os dois lados", "Trata bem quem não tem nada a oferecer", "Faz tudo parecer mais bonito"], ["Guarda segredo", "Fica quando os outros vão embora", "Vê quem você é, sem maquiagem"], ["Empurra você para a vida que você quer", "Ri dos próprios erros", "Não esconde o que pensa"],
  ["Constrói com você, passo a passo", "Mantém a cabeça no lugar na crise", "Leva a sério o que é sério"], ["Aceita você sem tentar consertar", "Traz ideias que mudam o seu caminho", "É alguém com quem dá para ter amizade antes de tudo"], ["Entende sem você explicar", "Perdoa de verdade", "Faz o romance caber em um dia comum"],
];

export const SOMBRA = [
  ["Perde a paciência rápido e fala no calor do momento.", "Espere dez minutos. A raiva dessa pessoa passa antes da sua, e ela pede desculpa sem rodeio."], ["Empaca quando sente pressão e pode demorar para mudar.", "Apresente a ideia e deixe amadurecer. Dias depois, a ideia volta como se fosse dessa pessoa."], ["Foge de conversa difícil com uma piada.", "Ria e pergunte de novo. Na segunda vez, a resposta costuma ser verdadeira."],
  ["Guarda mágoa e fecha a cara sem dizer o motivo.", "Pergunte com carinho e em particular. O que parece raiva quase sempre é medo de perder."], ["Leva crítica para o lado pessoal.", "Comece pelo que você admira. Depois disso, essa pessoa ouve qualquer coisa."], ["Critica quando está com preocupação.", "Agradeça o cuidado e diga do que você precisa. A crítica é o jeito torto de dizer que se importa."],
  ["Diz que está tudo bem quando não está.", "Pergunte o que essa pessoa prefere e espere. Não aceite “tanto faz” na primeira vez."], ["Testa a sua confiança em silêncio e pode sentir ciúme.", "Mostre transparência no pouco: diga onde está, cumpra o combinado. Com o tempo, o teste acaba."], ["Some quando se sente sem ar e promete mais do que cabe na agenda.", "Combine liberdade com data: cada um no seu canto, e um dia certo para os dois."],
  ["Coloca o trabalho na frente e demora a falar do que sente.", "Peça tempo, não palavras. Quando a agenda abre, o coração abre junto."], ["Esfria de repente quando sente cobrança.", "Dê um dia de espaço, sem punição. Essa pessoa volta mais perto do que estava."], ["Evita o conflito e se perde nos próprios pensamentos.", "Fale com voz baixa e dê um exemplo concreto. Drama assusta; clareza aproxima."],
];

// Vênus: como essa pessoa ama.
export const COMO_AMA = [
  "Ama com iniciativa. Chama para sair, manda a mensagem primeiro, toma a frente no beijo. O começo é rápido e quente. Para durar, precisa de novidade: um desafio a dois, uma aposta boba, um plano que ainda não tem data.",
  "Ama com o corpo e com o tempo. Prefere uma noite em casa a dez festas. Dá presente útil e bonito, cozinha, faz massagem no fim do dia. Gosta de exclusividade e fica por muitos anos quando se sente em paz.",
  "Ama conversando. Manda áudio longo, figurinha certeira, link no meio da tarde. O flerte nunca acaba, nem depois de anos. O que apaga o interesse é o silêncio; o que acende é uma boa resposta.",
  "Ama cuidando. Quer saber se você comeu, guarda o seu lugar, apresenta à família cedo. Precisa de carinho dito em voz alta e de uma rotina de afeto: o bom dia, a ligação antes de dormir.",
  "Ama com gesto grande. Faz surpresa, tira foto, conta para os amigos. Quer admirar você e quer sentir que é prioridade. Em troca, oferece uma fidelidade orgulhosa: quem está com você, está com você.",
  "Ama no detalhe. Não faz discurso, mas troca a lâmpada, imprime o ingresso, lembra do seu exame. Demora a se soltar e, quando se solta, é de um carinho que surpreende.",
  "Ama com parceria. Gosta de fazer tudo a dois: escolher o filme, o restaurante, a cor da parede. Capricha na conquista e continua caprichando depois. Precisa de gentileza como outros precisam de ar.",
  "Ama por inteiro. Quer saber da sua história, inclusive da parte difícil. O contato é intenso, o olhar demora, a química é imediata. Não sabe amar pela metade e percebe na hora quando você está pela metade.",
  "Ama viajando, mesmo quando não sai do bairro. Quer descobrir coisas com você, rir alto, errar o caminho. Diz o que sente sem cerimônia. O amor cresce quando os dois continuam aprendendo.",
  "Ama construindo. Não apressa, não ilude, não some. Apresenta você quando tem certeza e, a partir daí, inclui você nos planos. Por fora, discrição; por dentro, um compromisso difícil de abalar.",
  "Ama como quem ama uma amizade que ganhou beijo. Respeita o seu tempo, dá ideias, inventa programas estranhos que dão certo. Não gosta de ciúme. Quer escolher você em liberdade, e escolhe.",
  "Ama com imaginação. Escreve, dedica música, lembra do que você sonhou. É romance de filme com intervalo para lavar a louça. Entrega muito e só pede uma coisa: que você cuide do que recebe.",
];

// Lua: o que essa pessoa desperta em você, e como acolhe.
export const COMO_CUIDA = [
  "Quando você estiver mal, essa pessoa não vai deixar você na cama: vai abrir a janela, chamar para andar, dizer que você consegue. É um cuidado que levanta.",
  "Quando você estiver mal, essa pessoa vai ficar por perto, sem pressa, com comida quente e poucas perguntas. É um cuidado que assenta.",
  "Quando você estiver mal, essa pessoa vai conversar até o nó desatar. Troca de assunto na hora certa e faz você rir sem perceber.",
  "Quando você estiver mal, essa pessoa vai notar antes de você contar. Um cobertor, um colo, e a sensação de que ali você pode desabar.",
  "Quando você estiver mal, essa pessoa vai lembrar você de quem você é. Enumera as suas qualidades e inventa um motivo para comemorar.",
  "Quando você estiver mal, essa pessoa vai organizar o que dá: a agenda, a cozinha, a lista. Aos poucos a cabeça organiza também.",
  "Quando você estiver mal, essa pessoa vai ouvir os dois lados e ajudar você a enxergar melhor. A voz baixa já resolve metade.",
  "Quando você estiver mal, essa pessoa não vai fugir da parte feia. Senta ao lado, aguenta o silêncio e guarda tudo o que ouviu.",
  "Quando você estiver mal, essa pessoa vai mostrar que o mundo é maior do que o problema. Um passeio, uma ideia, um “vai passar” em que dá para acreditar.",
  "Quando você estiver mal, essa pessoa vai segurar as pontas sem fazer discurso. No dia seguinte, estará lá de novo. E no outro.",
  "Quando você estiver mal, essa pessoa vai dar espaço e uma perspectiva nova. Não invade, não julga, e está a uma mensagem de distância.",
  "Quando você estiver mal, essa pessoa vai sentir junto. Às vezes sem uma palavra, só com a cabeça no seu ombro e uma música ao fundo.",
];

// Marte: a atração entre os dois.
export const QUIMICA = [
  "A atração é imediata, quase uma provocação. Vocês disputam quem ri primeiro, quem chega antes, quem cede. O jogo mantém o desejo aceso.",
  "A atração cresce devagar e fica. Perfume, pele, voz perto do ouvido. Depois do primeiro abraço longo, fica difícil ir embora.",
  "A atração começa na conversa. Uma frase com duplo sentido, uma resposta rápida, e o clima muda. A cabeça chega antes do corpo.",
  "A atração pede confiança. No início há timidez; depois, uma entrega que surpreende os dois. O carinho e o desejo andam juntos.",
  "A atração tem palco: o olhar do outro lado da sala, o elogio na hora certa. Vocês gostam de se conquistar de novo, muitas vezes.",
  "A atração mora no que é discreto: a mão que ajeita a sua gola, a atenção ao que você gosta. É um desejo que aprende e melhora com o tempo.",
  "A atração é elegante. Há clima, há cuidado, há uma certa demora de propósito. O encanto está tanto no antes quanto no depois.",
  "A atração é magnética e pouco discreta para quem observa. Vocês sentem a presença um do outro antes de se ver. É do tipo que não se explica.",
  "A atração vem com riso e aventura. Um convite fora de hora, um lugar novo. Vocês se desejam mais quando estão em movimento.",
  "A atração é contida em público e intensa a sós. O autocontrole dessa pessoa é parte do encanto, e você é quem descobre o que há por trás.",
  "A atração foge do roteiro. Começa quando ninguém esperava, muda de forma e não segue regra. A surpresa é o tempero de vocês.",
  "A atração parece sonho: música, meia-luz, a sensação de já se conhecer. Vocês perdem a hora com facilidade.",
];

// Casa 10 a partir da casa 7 (a sua casa 4): o que essa pessoa faz da vida.
export const TRABALHO = [
  "Trabalha melhor quando pode decidir. Combina com negócio próprio, esporte, vendas, emergência, qualquer lugar em que esperar não é opção. Tem fama de quem faz acontecer.",
  "Constrói com paciência algo que dá para tocar: comida, dinheiro, casa, terra, beleza. Prefere segurança a aplauso e sabe o valor de cada coisa.",
  "Vive de palavra e de contato: comunicação, ensino, comércio, tecnologia, texto. Talvez tenha dois trabalhos, ou um trabalho e um projeto que cresce de madrugada.",
  "Trabalha com gente ou para gente: saúde, educação, cozinha, moradia, o negócio da família. Leva para o trabalho o mesmo cuidado que tem em casa.",
  "Aparece no que faz: liderança, palco, eventos, criação, crianças. Precisa sentir orgulho do trabalho, e as pessoas costumam lembrar do seu nome.",
  "É a pessoa que faz a engrenagem girar: análise, saúde, organização, qualidade, ofício manual. Pouca gente vê, mas todo mundo sente quando ela falta.",
  "Trabalha com pessoas, imagem ou acordo: direito, design, moda, atendimento, mediação. Tem talento para juntar quem não conversava.",
  "Lida com o que os outros evitam: investigação, finanças, psicologia, cirurgia, crise. Já recomeçou do zero uma vez, e isso virou força.",
  "O trabalho tem estrada, livro ou idioma: turismo, ensino, comércio exterior, publicação, esporte ao ar livre. Não aguenta muito tempo na mesma cadeira.",
  "Tem carreira ou está no caminho de uma. Gestão, engenharia, setor público, negócio com nome próprio. Subiu degrau por degrau e respeita quem faz o mesmo.",
  "Trabalha com o que ainda está surgindo: tecnologia, ciência, projeto social, som, imagem. Horário fixo não é o forte; ideia boa, sim.",
  "O trabalho tem algo de cura ou de arte: música, cuidado, imagem, espiritualidade, bem-estar. Mesmo em um emprego comum, é com essa pessoa que os colegas desabafam.",
];

// Saturno: o que essa pessoa já viveu (por elemento).
export const JA_VIVEU = {
  fogo: "Já teve de provar o próprio valor cedo demais e aprendeu a parecer forte. Viveu uma história em que deu muito e recebeu pouco reconhecimento. Hoje procura alguém que veja o esforço antes de precisar pedir.",
  terra: "Já conheceu a falta, de dinheiro, de estabilidade ou de alguém em quem se apoiar. Aprendeu a contar consigo. Hoje procura alguém para dividir o peso, e ainda estranha quando recebe ajuda.",
  ar: "Já esteve em uma relação em que falava e ninguém ouvia. Aprendeu a guardar opiniões e a pensar duas vezes. Hoje procura uma conversa que não precise de defesa.",
  água: "Já se entregou a quem não soube cuidar, e levou tempo para se refazer. Aprendeu a disfarçar o que sente. Hoje quer confiar de novo, só não quer se apressar.",
};

// Mercúrio: manias e primeira conversa.
export const MANIAS = [
  "Interrompe quando se empolga e pede desculpa rindo.", "Conta a mesma história boa duas vezes, e você deixa.", "Fala com as mãos e muda de assunto no meio da frase.", "Guarda prints de conversas de que gostou.",
  "Imita vozes quando conta um caso.", "Corrige uma palavra errada e depois fica sem jeito.", "Responde “depende” para quase tudo.", "Faz uma pergunta certeira e fica em silêncio à espera.",
  "Exagera nos números quando conta uma história.", "Responde curto por mensagem e fala muito ao vivo.", "Manda um link estranho às duas da manhã.", "Esquece a palavra e inventa outra melhor.",
];
export const PRIMEIRA_CONVERSA = {
  fogo: "A primeira conversa começa com uma brincadeira ou uma discordância divertida. Em cinco minutos parece que vocês já se conhecem.",
  terra: "A primeira conversa começa por um motivo prático: uma ajuda, uma informação, um lugar na mesa. O interesse aparece na segunda pergunta.",
  ar: "A primeira conversa começa por uma opinião, um livro, uma série, um comentário seu. Quando você olha o relógio, passou uma hora.",
  água: "A primeira conversa começa mais no olhar do que na fala. Alguém diz algo simples e, por algum motivo, você responde a verdade.",
};

// Porte, voz e estilo (por elemento).
export const PORTE = {
  fogo: "Postura ereta e passo rápido. Parece mais alta do que é.", terra: "Corpo firme, presença tranquila, mãos bonitas.",
  ar: "Silhueta leve, gestos soltos, sempre em movimento.", água: "Jeito macio de andar e um abraço que encaixa.",
};
export const VOZ = {
  fogo: "Voz clara, riso alto, fala sem baixar o olhar.", terra: "Voz calma, sem pressa, que escolhe cada palavra.",
  ar: "Voz expressiva, ritmo rápido, muitas perguntas.", água: "Voz baixa, com pausas que fazem você chegar mais perto.",
};
export const ESTILO = {
  fogo: "Veste o que dá vontade, com um detalhe que chama atenção.", terra: "Roupa simples de tecido bom, perfume discreto.",
  ar: "Mistura peças que ninguém misturaria, e funciona.", água: "Roupa confortável, cor suave, algum objeto com história.",
};

// Sol: o que essa pessoa vê em você.
export const VE_EM_VOCE = [
  "A sua coragem de começar. Enquanto os outros pensam, você já foi. Essa pessoa vai se inspirar nisso e, ao mesmo tempo, vai ser o lugar onde você não precisa vencer nada.",
  "A sua firmeza. Você é chão, e quem viveu em terreno instável reconhece isso de longe. Ao seu lado, essa pessoa para de correr.",
  "A sua mente. Você faz ligações que ninguém faz e deixa tudo mais interessante. Essa pessoa vai querer saber o que você acha, de tudo, sempre.",
  "O seu jeito de acolher. Você cuida sem fazer conta, e essa pessoa vai ser a primeira a perguntar quem cuida de você.",
  "A sua luz. Não a que você mostra para todo mundo, mas a que aparece quando ninguém está olhando. É por essa que essa pessoa se apaixona.",
  "O seu cuidado com as coisas. Você acha que ninguém nota. Essa pessoa nota, e vai dizer.",
  "A sua delicadeza. Você faz os outros se sentirem vistos. Essa pessoa vai querer que você se escolha com o mesmo carinho.",
  "A sua profundidade. O que assusta outras pessoas é exatamente o que atrai essa. Você não vai precisar diminuir o que sente.",
  "A sua fé na vida. Você acredita mesmo depois de cair. Essa pessoa vai querer estar perto disso, e ir junto.",
  "A sua força quieta. Você segura muita coisa sem reclamar. Essa pessoa vai enxergar o peso, não só o resultado.",
  "A sua liberdade de ser quem é. O que já chamaram de estranho, essa pessoa vai chamar de seu.",
  "A sua sensibilidade. Você percebe o que ninguém diz. Essa pessoa vai tratar isso como dom, e não como exagero.",
];

// Casa 7: o que vocês constroem juntos.
export const FUTURO = [
  "Juntos, vocês começam coisas. Uma mudança, um negócio, um esporte. O desafio é terminar o que começaram, e a graça é que sempre há um próximo começo.", "Juntos, vocês constroem conforto: uma casa boa, uma mesa cheia, um jeito próprio de passar o domingo.", "Juntos, vocês aprendem. Viagens curtas, cursos, amigos novos. A conversa que começou no primeiro dia ainda não terminou.",
  "Juntos, vocês fazem família, do jeito que família fizer sentido para vocês. A casa vira ponto de encontro.", "Juntos, vocês celebram. Aniversários, conquistas, a sexta-feira. E criam algo de que os dois se orgulham.", "Juntos, vocês melhoram a vida um do outro em coisas pequenas, e um dia percebem que tudo mudou.",
  "Juntos, vocês viram referência de casal para os amigos, com direito a combinar sem querer.", "Juntos, vocês atravessam. Uma fase difícil une em vez de separar, e o que nasce depois dela é mais forte.", "Juntos, vocês vão longe. Literalmente, em uma viagem que muda os dois, e por dentro.",
  "Juntos, vocês fazem planos de anos e cumprem. O amor de vocês melhora com o tempo.", "Juntos, vocês inventam um jeito próprio de estar a dois, que os outros podem não entender, e que funciona.", "Juntos, vocês criam um mundo só de vocês, com trilha sonora, apelido e piada interna.",
];

// Lua: um domingo a dois.
export const DOMINGO = [
  "Vocês acordam com um plano que não existia na véspera: trilha, feira, bicicleta. Na volta, fome de verdade e uma discussão divertida sobre quem escolhe o filme. À noite, os dois dormem antes do final.",
  "O café da manhã dura até o meio-dia. Alguém cozinha, alguém escolhe a música, e ninguém olha a hora. A tarde é de sofá, cobertor e cochilo com a mão na mão. É pouco, e é tudo.",
  "Vocês saem para comprar pão e voltam três horas depois. No caminho houve uma livraria, um conhecido, uma teoria sobre os vizinhos. À noite, cada um lê em voz alta a melhor frase do dia.",
  "A casa cheira a comida de infância. Talvez alguém da família apareça, talvez vocês fechem a porta para o mundo. Fotos antigas, histórias repetidas e a sensação de que aquele lugar é de vocês.",
  "O domingo tem plateia: almoço com amigos, música, uma história contada com gestos. Na volta para casa, o barulho acaba e fica só o olhar de quem se divertiu e quer continuar a festa a dois.",
  "Vocês arrumam uma gaveta e, sem perceber, a casa inteira. Entre uma tarefa e outra, café, piada seca, um carinho de passagem. No fim do dia a semana já não assusta.",
  "Vocês caminham sem destino por um bairro bonito, dividem a sobremesa, comentam as fachadas. Em casa, luz baixa e uma conversa sem pressa. Nada de extraordinário, e tudo combina.",
  "O celular fica em outro cômodo. Vocês veem um filme que incomoda e falam dele até tarde. Em algum momento a conversa vira confissão, e o domingo termina mais íntimo do que começou.",
  "Vocês pegam a estrada sem reservar nada. Erram a entrada, acham um restaurante melhor, riem disso por semanas. Na volta, já é noite e já existe um próximo destino.",
  "De manhã, cada um resolve uma coisa importante. Depois do almoço, a recompensa: vinho, uma mesa boa, planos escritos no guardanapo. Vocês falam do futuro como quem já marcou a data.",
  "Nenhum domingo é igual. Pode ser uma exposição estranha, uma oficina de cerâmica, um dia inteiro em silêncio no mesmo cômodo. O combinado é não ter combinado.",
  "Chove, de preferência. Música, desenho, um filme antigo, os pés encostados. Vocês perdem a hora do almoço e inventam um jantar com o que há na geladeira. Parece que o mundo esperou.",
];

// Casa 7: como se aproximar.
export const CONQUISTA = [
  "Vá direto ao ponto. Convide com dia e hora, aceite o desafio, discorde quando discordar. O que afasta essa pessoa é a indecisão: ela lê demora como desinteresse.",
  "Vá devagar e apareça sempre. Um convite para comer bem vale mais do que dez mensagens. O que afasta essa pessoa é a pressa, e também a promessa que não se cumpre.",
  "Puxe assunto e deixe uma pergunta no ar. Mande algo que fez você lembrar dessa pessoa. O que afasta é a resposta seca e a rotina sem conversa.",
  "Mostre que dá para confiar em você. Pergunte da família, conte algo seu. O que afasta essa pessoa é a brincadeira com aquilo que ela confidenciou.",
  "Elogie com sinceridade e de um jeito específico. Chegue com presença, vista algo que faz você brilhar. O que afasta essa pessoa é a indiferença fingida.",
  "Repare no que essa pessoa faz e agradeça. Seja pontual, cumpra o combinado. O que afasta é o descuido, o atraso sem aviso e a bagunça na palavra.",
  "Capriche no lugar e no tom. Gentileza com o garçom conta pontos. O que afasta essa pessoa é a grosseria, mesmo quando não é com ela.",
  "Olhe nos olhos e fale a verdade. Não tente impressionar. O que afasta essa pessoa é a mentira pequena, que ela percebe na hora e não esquece.",
  "Convide para algo que nenhum dos dois fez antes. Ria, conte seus planos. O que afasta essa pessoa é o controle: perguntar demais onde ela está.",
  "Mostre o que você constrói e respeite o tempo dessa pessoa. Constância conquista mais do que intensidade. O que afasta é o jogo de sumir e voltar.",
  "Comece pela amizade. Fale daquela ideia que você acha esquisita demais para contar. O que afasta essa pessoa é a cobrança e o ciúme cedo demais.",
  "Mande a música, conte o sonho, repare no silêncio. O que afasta essa pessoa é a ironia na hora em que ela mostra o que sente.",
];
