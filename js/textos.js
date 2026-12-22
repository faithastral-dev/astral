// Textos de interpretação em português do Brasil.
// "\uFE0E" força os glifos dos signos a aparecerem como símbolo, não como emoji.
const T = "\uFE0E";

export const SIGNOS = [
  {
    nome: "Áries", glifo: "♈" + T, elemento: "fogo", modalidade: "cardinal", regente: "marte", datas: "21/3 a 19/4",
    estilo: "com coragem, impulso e franqueza",
    perfil: "Você nasceu para começar coisas. Tem iniciativa, pressa e uma honestidade que às vezes assusta. Funciona melhor com desafios do que com rotina.",
    amor: "No amor, gosta de conquistar e de sentir que a relação está viva. Tédio é o seu maior inimigo; paixão e sinceridade, o que te prende.",
  },
  {
    nome: "Touro", glifo: "♉" + T, elemento: "terra", modalidade: "fixo", regente: "venus", datas: "20/4 a 20/5",
    estilo: "com calma, constância e sensualidade",
    perfil: "Você constrói devagar e não larga o que é seu. Valoriza conforto, beleza e segurança, e tem uma paciência que vira força quando precisa.",
    amor: "No amor, é leal e físico: demonstra carinho com presença, toque e cuidado. Precisa de estabilidade e não suporta joguinhos.",
  },
  {
    nome: "Gêmeos", glifo: "♊" + T, elemento: "ar", modalidade: "mutável", regente: "mercurio", datas: "21/5 a 20/6",
    estilo: "com curiosidade, leveza e jogo de cintura",
    perfil: "Sua mente não para. Aprende rápido, conversa com qualquer um e se adapta a tudo. Precisa de variedade para não sentir que parou no lugar.",
    amor: "No amor, a conversa é a porta de entrada. Precisa de alguém que te faça rir e pensar; sem troca mental, o interesse some.",
  },
  {
    nome: "Câncer", glifo: "♋" + T, elemento: "água", modalidade: "cardinal", regente: "lua", datas: "21/6 a 22/7",
    estilo: "com sensibilidade, memória e instinto de proteção",
    perfil: "Você sente tudo em dobro e lembra de tudo. Protege quem ama com unhas e dentes e precisa de um lugar no mundo que chame de casa.",
    amor: "No amor, se entrega por inteiro quando sente segurança. Precisa de acolhimento e demonstra afeto cuidando do outro.",
  },
  {
    nome: "Leão", glifo: "♌" + T, elemento: "fogo", modalidade: "fixo", regente: "sol", datas: "23/7 a 22/8",
    estilo: "com brilho, generosidade e orgulho",
    perfil: "Você tem presença. Gosta de criar, liderar e receber reconhecimento pelo que faz. Tem generosidade e lealdade de sobra, mas não aceita indiferença.",
    amor: "No amor, vive tudo com intensidade, romance e proteção. Precisa de admiração e quer sentir orgulho de quem está ao seu lado.",
  },
  {
    nome: "Virgem", glifo: "♍" + T, elemento: "terra", modalidade: "mutável", regente: "mercurio", datas: "23/8 a 22/9",
    estilo: "com cuidado, método e senso crítico",
    perfil: "Você enxerga o detalhe que ninguém vê. Tem senso prático, ajuda sem alarde e gosta de melhorar tudo o que toca. Cuidado com a autocrítica exagerada.",
    amor: "No amor, demonstra afeto em gestos concretos: resolver, ajudar, lembrar. Confia devagar, mas quando confia é muito fiel.",
  },
  {
    nome: "Libra", glifo: "♎" + T, elemento: "ar", modalidade: "cardinal", regente: "venus", datas: "23/9 a 22/10",
    estilo: "com charme, diplomacia e senso de justiça",
    perfil: "Você busca equilíbrio e beleza em tudo. É sociável, elegante e sabe ver os dois lados. Decidir sem consultar ninguém é o seu desafio.",
    amor: "No amor, é o signo da parceria. Gosta de romance, gentileza e de dividir a vida; brigas e grosseria te desgastam muito.",
  },
  {
    nome: "Escorpião", glifo: "♏" + T, elemento: "água", modalidade: "fixo", regente: "plutao", datas: "23/10 a 21/11",
    estilo: "com intensidade, profundidade e magnetismo",
    perfil: "Você não faz nada pela metade. Tem intuição afiada, enxerga o que está escondido e se transforma depois de cada crise.",
    amor: "No amor, quer entrega total, confiança absoluta e conexão profunda. Ama com paixão e lealdade, mas não perdoa traição com facilidade.",
  },
  {
    nome: "Sagitário", glifo: "♐" + T, elemento: "fogo", modalidade: "mutável", regente: "jupiter", datas: "22/11 a 21/12",
    estilo: "com otimismo, liberdade e vontade de expandir",
    perfil: "Você precisa de horizonte: viajar, aprender, acreditar em algo maior. Fala com franqueza, tem bom humor e não suporta amarras.",
    amor: "No amor, quer companhia para a aventura. Precisa de espaço e de alguém que cresça junto, sem cobranças sufocantes.",
  },
  {
    nome: "Capricórnio", glifo: "♑" + T, elemento: "terra", modalidade: "cardinal", regente: "saturno", datas: "22/12 a 19/1",
    estilo: "com ambição, disciplina e responsabilidade",
    perfil: "Você joga o jogo longo. Tem determinação, realismo e assume responsabilidades cedo. O sucesso vem da persistência, e você sabe disso.",
    amor: "No amor, guarda distância no começo, mas leva o compromisso a sério. Demonstra afeto com constância e planos concretos para o futuro.",
  },
  {
    nome: "Aquário", glifo: "♒" + T, elemento: "ar", modalidade: "fixo", regente: "urano", datas: "20/1 a 18/2",
    estilo: "com originalidade, independência e visão de futuro",
    perfil: "Você pensa diferente e não tem medo disso. Valoriza liberdade, amizade e ideias que mudam as coisas. Às vezes parece distante, mas se importa muito.",
    amor: "No amor, precisa de amizade antes de tudo e de espaço para ser quem é. Relação boa, para você, é entre duas pessoas livres.",
  },
  {
    nome: "Peixes", glifo: "♓" + T, elemento: "água", modalidade: "mutável", regente: "netuno", datas: "19/2 a 20/3",
    estilo: "com empatia, imaginação e sensibilidade",
    perfil: "Você sente o mundo por dentro. Tem intuição, criatividade e compaixão, e absorve o clima de onde está. Precisa de momentos de recolhimento.",
    amor: "No amor, vive o romance e se doa sem medir. Sonha com uma conexão de alma; cuidado para não idealizar demais.",
  },
];

export const PLANETAS = {
  sol: { nome: "Sol", glifo: "☉", dominio: "sua identidade e vitalidade", curto: "essência" },
  lua: { nome: "Lua", glifo: "☽", dominio: "suas emoções e necessidades íntimas", curto: "emoções" },
  mercurio: { nome: "Mercúrio", glifo: "☿", dominio: "sua mente e comunicação", curto: "mente" },
  venus: { nome: "Vênus", glifo: "♀", dominio: "seu jeito de amar e o que te atrai", curto: "amor" },
  marte: { nome: "Marte", glifo: "♂", dominio: "seu desejo, energia e iniciativa", curto: "desejo" },
  jupiter: { nome: "Júpiter", glifo: "♃", dominio: "sua sorte, fé e expansão", curto: "expansão" },
  saturno: { nome: "Saturno", glifo: "♄", dominio: "seus limites, deveres e maturidade", curto: "estrutura" },
  urano: { nome: "Urano", glifo: "♅", dominio: "sua liberdade e originalidade", curto: "mudança" },
  netuno: { nome: "Netuno", glifo: "♆", dominio: "seus sonhos, intuição e ideais", curto: "sonho" },
  plutao: { nome: "Plutão", glifo: "♇", dominio: "seu poder pessoal e transformação", curto: "transformação" },
  nodo: { nome: "Nodo Norte", glifo: "☊", dominio: "a direção de crescimento da sua vida", curto: "propósito" },
  asc: { nome: "Ascendente", glifo: "AC", dominio: "o jeito como você se apresenta ao mundo", curto: "ascendente" },
  mc: { nome: "Meio do Céu", glifo: "MC", dominio: "sua vocação e imagem pública", curto: "vocação" },
};

export const CASAS = [
  // tema: para "o foco vai para ..."; em: para "você brilha ..." (com a preposição certa).
  { tema: "você, sua imagem e seus começos", em: "na sua imagem, no seu jeito de agir e nos seus começos", curto: "você" },
  { tema: "dinheiro, posses e autoestima", em: "no dinheiro, nas posses e na autoestima", curto: "dinheiro" },
  { tema: "comunicação, estudos e convivência com irmãos e vizinhos", em: "na comunicação, nos estudos e na convivência com irmãos e vizinhos", curto: "comunicação" },
  { tema: "casa, família e raízes", em: "em casa, na família e nas raízes", curto: "lar" },
  { tema: "romance, prazer, criatividade e filhos", em: "no romance, no prazer, na criatividade e com os filhos", curto: "romance" },
  { tema: "rotina, trabalho do dia a dia e saúde", em: "na rotina, no trabalho do dia a dia e na saúde", curto: "rotina" },
  { tema: "relacionamentos, casamento e parcerias", em: "nos relacionamentos, no casamento e nas parcerias", curto: "parcerias" },
  { tema: "intimidade, sexualidade e recursos compartilhados", em: "na intimidade, na sexualidade e nos recursos compartilhados", curto: "intimidade" },
  { tema: "viagens, estudos superiores e visão de mundo", em: "nas viagens, nos estudos superiores e na visão de mundo", curto: "horizontes" },
  { tema: "carreira, reputação e objetivos", em: "na carreira, na reputação e nos objetivos", curto: "carreira" },
  { tema: "amizades, grupos e projetos para o futuro", em: "nas amizades, nos grupos e nos projetos para o futuro", curto: "amigos" },
  { tema: "o inconsciente, o descanso e o que fica nos bastidores", em: "no inconsciente, no descanso e no que fica nos bastidores", curto: "bastidores" },
];

export const LUA_SIGNOS = [
  "Suas emoções são rápidas e diretas: explode e esquece. Precisa de autonomia e de agir quando algo te incomoda.",
  "Você se acalma com estabilidade, conforto e boa comida. Mudanças bruscas te desestabilizam; rotina afetiva te nutre.",
  "Você processa o que sente falando. Precisa de conversa, novidade e alguém que entenda seu humor variável.",
  "Lua no próprio signo: emoções profundas, memória afetiva forte e grande necessidade de lar e acolhimento.",
  "Você precisa sentir que é especial e que te apreciam. Quando recebe carinho e reconhecimento, devolve em dobro.",
  "Você sente segurança quando as coisas estão em ordem. Cuida dos outros de forma prática, mas pode se cobrar demais.",
  "Você precisa de harmonia e companhia. Conflitos te tiram do eixo; uma relação equilibrada é o seu porto seguro.",
  "Emoções intensas e reservadas. Confia em poucos, sente tudo fundo e precisa de lealdade total.",
  "Você precisa de liberdade e de algo para acreditar. O bom humor é sua defesa, e a rotina te sufoca.",
  "Você guarda o que sente e prefere resolver por conta própria. Segurança emocional, para você, vem de ter controle e estrutura.",
  "Você lida com as emoções pela razão e precisa de espaço. Amizade e respeito à individualidade te deixam à vontade.",
  "Sensibilidade enorme: absorve o clima de todo mundo. Precisa de silêncio, arte e momentos só seus para se recompor.",
];

export const VENUS_SIGNOS = [
  "Você ama com pressa e paixão. Gosta de conquistar, de surpresas e de quem tem atitude. A chama precisa estar acesa.",
  "Vênus em casa: você ama com os cinco sentidos. Fidelidade, carinho físico e momentos de prazer simples são essenciais.",
  "Você se apaixona pela mente. Flerte, conversa inteligente e bom humor te conquistam; monotonia te afasta.",
  "Você ama cuidando. Busca um relacionamento que seja lar, com intimidade, proteção e laços de família.",
  "Você ama de forma grandiosa e romântica. Gosta de gestos marcantes, de admirar e de receber admiração.",
  "Você demonstra amor em atos: ajudar, lembrar, resolver. Valoriza quem é confiável e presente no dia a dia.",
  "Vênus em casa: você tem charme, romantismo e nasceu para a parceria. Elegância, gentileza e equilíbrio te encantam.",
  "Você ama com intensidade total. Quer fusão, verdade e química profunda; meio-termo não te serve.",
  "Você ama com liberdade. Precisa de alguém para as aventuras, que traga leveza, viagens e crescimento.",
  "Você ama com seriedade. Demora a se abrir, mas constrói relações sólidas, duradouras e com planos reais.",
  "Você ama a partir da amizade. Precisa de alguém original, que respeite seu espaço e compartilhe ideias e ideais.",
  "Vênus exaltada: amor devoto, romântico e compassivo. Você se entrega de alma, mas precisa cuidar para não se anular.",
];

export const MARTE_SIGNOS = [
  "Marte em casa: desejo direto, energia alta e coragem para ir atrás do que quer, sem rodeios.",
  "Seu desejo é constante e sensual. Você vai devagar, mas quando quer algo, não desiste.",
  "Você seduz pela palavra. Desejo ligado à curiosidade, ao jogo e à troca de ideias.",
  "Seu desejo passa pela emoção. Você precisa de segurança para se soltar e defende quem ama com força.",
  "Desejo teatral e generoso. Você gosta de impressionar, de despertar desejo e de viver a paixão em grande estilo.",
  "Você canaliza a energia no detalhe. Desejo cuidadoso, que cresce com confiança e intimidade.",
  "Você busca o desejo na parceria e na harmonia. Seduz com charme; evita confronto, mas sabe negociar.",
  "Marte forte: desejo intenso, magnético e profundo. Você quer entrega total e tem uma força de vontade enorme.",
  "Desejo aventureiro e espontâneo. Você se anima com o novo, com liberdade e com quem te desafia.",
  "Marte exaltado: energia estratégica e resistente. Desejo maduro, que sabe esperar o momento certo.",
  "Desejo pouco convencional. Você se excita com o diferente, com ideias e com quem respeita sua liberdade.",
  "Desejo romântico e intuitivo. Você se conecta pela fantasia e pela emoção; o clima importa mais que a pressa.",
];

export const ASC_SIGNOS = [
  "Você chega chegando: franqueza, energia e cara de quem resolve. Primeira impressão de coragem.",
  "Você transmite calma e confiança. As pessoas te veem como alguém estável, elegante e de bom gosto.",
  "Você tem um ar jovem e curioso. Puxa conversa fácil e passa uma energia leve.",
  "Você transmite acolhimento. Parece guardar distância no início, mas logo as pessoas se sentem em casa com você.",
  "Você tem presença e brilho. As pessoas notam quando você entra num lugar, e você passa uma imagem calorosa e confiante.",
  "Você transmite discrição, organização e atenção. Passa a impressão de alguém competente e confiável.",
  "Você tem charme e é agradável. Passa uma imagem simpática, diplomática e cuidadosa com a aparência.",
  "Você tem um olhar intenso e um ar de mistério. As pessoas sentem sua força antes de te conhecer.",
  "Você transmite abertura, otimismo e gosto por aventura. Passa uma energia expansiva e bem-humorada.",
  "Você transmite seriedade e maturidade. Parece ter mais idade no começo da vida e fica mais leve com o tempo.",
  "Você parece original e um pouco fora da curva. Passa uma imagem amigável, mas independente.",
  "Você parece sensível, gentil e com a cabeça nos sonhos. Tem um jeito suave que acolhe e às vezes se mistura ao ambiente.",
];

// Lua em trânsito pela casa N (natal, se houver hora; senão, contada a partir do signo).
export const AMOR_LUA_CASA = [
  "Seu magnetismo está em alta hoje. Tome a iniciativa: o que você demonstra chega forte no outro.",
  "O amor pede gestos concretos. Um presente simples, um jantar ou um carinho físico falam mais que palavras.",
  "Uma conversa leve pode virar flerte. Mande aquela mensagem; o diálogo está a seu favor.",
  "Clima de aconchego. Um programa a dois em casa fortalece o vínculo mais do que qualquer saída.",
  "Um dos dias mais românticos do mês. Clima de paquera, diversão e paixão; aproveite.",
  "O amor está nos detalhes do dia a dia. Ajude, cuide e repare no que o outro precisa.",
  "A relação fica no centro de tudo. Ótimo para conversas sérias a dois, acordos e reconciliações.",
  "Intimidade em alta. A química se intensifica, mas ciúme e controle também; prefira a entrega à desconfiança.",
  "Vontade de viver algo novo com quem você ama. Planeje uma aventura ou uma viagem juntos.",
  "Compromissos podem competir com o romance. Mostre que a relação também é prioridade.",
  "Uma amizade pode ganhar outro tom, ou o casal se fortalece fazendo coisas com amigos.",
  "Sentimentos guardados vêm à tona. Bom dia para ouvir o coração, mas evite decisões impulsivas.",
];

// Vênus em trânsito pela casa N a partir do seu signo: clima amoroso das próximas semanas.
export const VENUS_CASA = [
  "Vênus ilumina a sua imagem e aumenta seu poder de atração. Fase ótima para se cuidar e conquistar.",
  "Vênus favorece o dinheiro e os prazeres. Você valoriza mais quem te dá segurança.",
  "Vênus facilita conversas doces e encontros casuais. O flerte está no ar.",
  "Vênus traz harmonia para o lar. Fase boa para receber, decorar e curtir a família.",
  "Vênus no setor do romance: uma das melhores fases do ano para o amor e a paquera.",
  "Vênus melhora o clima no trabalho e na rotina. Um romance pode nascer no dia a dia.",
  "Vênus no setor das parcerias: fase excelente para namoro, casamento e acordos.",
  "Vênus intensifica a intimidade e a sensualidade. Relações ganham profundidade.",
  "Vênus atrai amores de longe ou de outras culturas. Viajar a dois é uma ótima ideia.",
  "Vênus favorece a imagem e a carreira. Seu charme abre portas profissionais.",
  "Vênus aproxima amigos e grupos. O amor pode surgir num círculo social.",
  "Vênus nos bastidores: fase de amores discretos, saudade e reflexão sobre o que você quer.",
];

export const MARTE_CASA = [
  "Marte te deixa com energia de sobra e pressa. Use a força, mas cuide da impaciência.",
  "Energia voltada para ganhar dinheiro. Cuidado com gastos impulsivos.",
  "Mente acelerada e palavras afiadas. Ótimo para argumentar; ruim para discutir no trânsito.",
  "Energia dentro de casa: reformas, mudanças ou tensões familiares. Canalize bem.",
  "Desejo e criatividade em alta. Paixão intensa e vontade de competir e se divertir.",
  "Energia para o trabalho e para o corpo. Ótimo para começar exercícios.",
  "As relações esquentam, para o bem e para o mal. Paixão e discussões andam juntas.",
  "Desejo profundo e intenso. Bom para transformar o que não funciona mais.",
  "Vontade de aventura, de estudar e de defender suas ideias.",
  "Ambição em alta. Você corre atrás das metas com garra.",
  "Energia para projetos em grupo. Cuidado com atritos entre amigos.",
  "Energia mais baixa ou escondida. Descanse e evite brigas silenciosas.",
];

export const FASES = [
  { nome: "Lua Nova", texto: "Momento de plantar intenções. Comece algo, mesmo que pequeno." },
  { nome: "Lua Crescente", texto: "A energia cresce. Hora de agir e insistir no que você começou." },
  { nome: "Quarto Crescente", texto: "Fase de ajustes e decisões. Supere os obstáculos com firmeza." },
  { nome: "Crescente Gibosa", texto: "Refine os detalhes. Falta pouco para ver o resultado." },
  { nome: "Lua Cheia", texto: "Tudo fica mais visível e intenso, inclusive as emoções. Colha e celebre." },
  { nome: "Minguante Gibosa", texto: "Compartilhe o que aprendeu e agradeça o que deu certo." },
  { nome: "Quarto Minguante", texto: "Hora de soltar o que não serve mais e fazer uma faxina." },
  { nome: "Lua Balsâmica", texto: "Descanse e recarregue. Um ciclo está terminando." },
];

export const CORES = ["vermelho", "verde", "amarelo", "prata", "dourado", "azul-marinho", "rosa", "vinho", "roxo", "cinza", "azul-turquesa", "lilás"];

export const ELEMENTOS = {
  fogo: { nome: "Fogo", texto: "entusiasmo, ação e paixão" },
  terra: { nome: "Terra", texto: "praticidade, estabilidade e sensualidade" },
  ar: { nome: "Ar", texto: "ideias, comunicação e liberdade" },
  água: { nome: "Água", texto: "emoção, intuição e profundidade" },
};

// Compatibilidade entre elementos (signos solares).
export const ELEMENTOS_PAR = {
  "fogo-fogo": [82, "Dois fogos: muita paixão, energia e aventura. O desafio é não competir nem brigar por orgulho."],
  "terra-terra": [80, "Dois terras: estabilidade, lealdade e planos concretos. Cuidado para a relação não cair na rotina."],
  "ar-ar": [78, "Dois ares: conversa sem fim, liberdade e amizade. Falta às vezes aprofundar os sentimentos."],
  "água-água": [84, "Duas águas: conexão emocional profunda e intuitiva. Cuidado com o drama e o ciúme."],
  "ar-fogo": [88, "Ar alimenta fogo: combinação animada, criativa e cheia de química. Um inspira o outro."],
  "terra-água": [87, "Água nutre terra: combinação protetora e fértil. Um dá segurança, o outro dá profundidade."],
  "fogo-terra": [58, "Fogo e terra: um quer pressa, o outro quer garantia. Funciona com paciência e respeito ao ritmo."],
  "fogo-água": [55, "Fogo e água: atração intensa e muito vapor. Exige cuidado com as palavras e os sentimentos."],
  "ar-terra": [57, "Ar e terra: ideias encontram realidade. Pode ser complementar se ninguém tentar mudar o outro."],
  "ar-água": [60, "Ar e água: razão e emoção. Um ensina o outro a pensar e a sentir; precisa de muita escuta."],
};

// Sinastria: temas de cada par de planetas (pessoa A, pessoa B), sem ordem.
export const PARES = {
  "sol-lua": {
    cat: "emocao", peso: 3,
    harmonia: "Um dos melhores sinais de compatibilidade: o que um é, o outro sente como lar. Há entendimento natural e vontade de cuidar.",
    tensao: "As necessidades de um nem sempre combinam com o jeito do outro. Há atração, mas é preciso conversar para não haver mágoas silenciosas.",
    fusao: "Conexão marcante: um ilumina o mundo emocional do outro. Sensação de familiaridade desde o começo.",
  },
  "venus-marte": {
    cat: "atracao", peso: 3,
    harmonia: "Química clássica: desejo e afeto se encaixam. A atração flui de forma natural e prazerosa.",
    tensao: "Atração forte e provocante, com faíscas. O desejo é intenso, mas pode virar disputa se ninguém ceder.",
    fusao: "Química intensa e imediata. Um desperta o desejo do outro; é difícil ficar indiferente.",
  },
  "lua-lua": {
    cat: "emocao", peso: 2,
    harmonia: "Vocês sentem de um jeito parecido. A convivência é fácil e um entende o humor do outro sem precisar explicar.",
    tensao: "Necessidades emocionais diferentes. O que acalma um pode irritar o outro; paciência é fundamental.",
    fusao: "Sintonia emocional profunda. Vocês reagem parecido e se sentem em casa juntos.",
  },
  "sol-sol": {
    cat: "compromisso", peso: 2,
    harmonia: "Vocês se respeitam e se fortalecem. Os objetivos de vida tendem a caminhar na mesma direção.",
    tensao: "Duas vontades fortes que nem sempre apontam para o mesmo lado. Há crescimento, mas com disputas de ego.",
    fusao: "Identidades parecidas: vocês se reconhecem um no outro, para o bem e para o mal.",
  },
  "venus-venus": {
    cat: "atracao", peso: 2,
    harmonia: "Gostos e jeitos de amar parecidos. Vocês curtem as mesmas coisas e se entendem no carinho.",
    tensao: "Jeitos diferentes de demonstrar amor. Vale aprender a linguagem de afeto do outro.",
    fusao: "Mesma forma de amar e de buscar prazer. Muita afinidade de valores e de estilo.",
  },
  "mercurio-mercurio": {
    cat: "comunicacao", peso: 2,
    harmonia: "A conversa flui. Vocês pensam parecido e se entendem com poucas palavras.",
    tensao: "Formas diferentes de pensar e de falar. Mal-entendidos acontecem; vale confirmar o que o outro quis dizer.",
    fusao: "Mentes sintonizadas: terminam as frases um do outro.",
  },
  "sol-venus": {
    cat: "atracao", peso: 2,
    harmonia: "Admiração e carinho mútuos. Um acha o outro encantador; ótimo sinal de afeto duradouro.",
    tensao: "Há atração, mas também expectativas diferentes sobre como o amor deve ser. Ajustes trazem harmonia.",
    fusao: "Encanto imediato: um se sente admirado e o outro adora admirar. Afeto genuíno.",
  },
  "lua-venus": {
    cat: "emocao", peso: 2,
    harmonia: "Ternura e cuidado mútuo. O carinho é natural e a convivência é doce.",
    tensao: "Carinho existe, mas a forma de demonstrar pode não ser a que o outro precisa. Conversem sobre isso.",
    fusao: "Afeto profundo e acolhedor. Vocês se sentem amados e protegidos.",
  },
  "marte-marte": {
    cat: "atracao", peso: 1,
    harmonia: "Energias que se somam: ótimos parceiros para agir juntos, no esporte, nos projetos e na cama.",
    tensao: "Duas formas de agir que se chocam. Brigas podem ser intensas; canalizem a energia juntos.",
    fusao: "Muita energia junta: paixão e competição andam lado a lado.",
  },
  "sol-marte": {
    cat: "atracao", peso: 2,
    harmonia: "Um energiza o outro. Há atração, coragem e vontade de fazer coisas juntos.",
    tensao: "Atração forte, mas com disputas de poder e irritação. Respeito ao espaço do outro é essencial.",
    fusao: "Química física intensa e muita iniciativa. Cuidado para não virar competição.",
  },
  "lua-marte": {
    cat: "atracao", peso: 2,
    harmonia: "Desejo e emoção se encontram. Há paixão com proteção.",
    tensao: "Um pode ferir a sensibilidade do outro sem perceber. A paixão é real, mas exige delicadeza.",
    fusao: "Atração visceral e instintiva, com emoções intensas.",
  },
  "mercurio-sol": {
    cat: "comunicacao", peso: 1,
    harmonia: "Um entende e valoriza as ideias do outro. Boas conversas e apoio mútuo.",
    tensao: "Opiniões que se chocam com facilidade. Discussões estimulantes, se houver respeito.",
    fusao: "Um compreende profundamente o jeito de ser do outro.",
  },
  "lua-mercurio": {
    cat: "comunicacao", peso: 1,
    harmonia: "Vocês conseguem falar sobre sentimentos com facilidade.",
    tensao: "Razão e emoção desencontradas: um racionaliza o que o outro só quer que seja acolhido.",
    fusao: "Conversas íntimas e sensíveis; um entende o que o outro sente.",
  },
  "mercurio-venus": {
    cat: "comunicacao", peso: 1,
    harmonia: "Palavras doces e conversas agradáveis. O flerte verbal funciona muito bem.",
    tensao: "Às vezes um fala de um jeito que o outro não acha gentil. Cuidem do tom.",
    fusao: "Comunicação carinhosa e elegante.",
  },
  "saturno-sol": {
    cat: "compromisso", peso: 2,
    harmonia: "Relação com potencial de longo prazo. Um dá estrutura e o outro dá luz; há responsabilidade e lealdade.",
    tensao: "Um pode se sentir cobrado ou limitado pelo outro. Compromisso existe, mas pede leveza.",
    fusao: "Laço sério e duradouro, com sensação de dever e de destino.",
  },
  "lua-saturno": {
    cat: "compromisso", peso: 2,
    harmonia: "Segurança emocional e estabilidade. Relações assim costumam durar.",
    tensao: "Um pode parecer frio para o outro. Há lealdade, mas é preciso expressar mais o afeto.",
    fusao: "Vínculo sério e protetor, às vezes pesado. Muita lealdade.",
  },
  "saturno-venus": {
    cat: "compromisso", peso: 2,
    harmonia: "Amor maduro e fiel. Um dos sinais clássicos de relacionamento duradouro.",
    tensao: "O afeto pode ser contido por medo ou cobrança. Com paciência, vira solidez.",
    fusao: "Compromisso forte: o amor se torna responsabilidade e construção.",
  },
  "jupiter-sol": {
    cat: "compromisso", peso: 1,
    harmonia: "Um faz o outro crescer. Otimismo, generosidade e sorte juntos.",
    tensao: "Exageros e promessas demais. Mesmo assim, há boa vontade mútua.",
    fusao: "Um expande a vida do outro; relação generosa e animada.",
  },
  "jupiter-lua": {
    cat: "emocao", peso: 1,
    harmonia: "Acolhimento generoso. Vocês se sentem bem e otimistas juntos.",
    tensao: "Expectativas emocionais altas demais. Equilibre o entusiasmo com realidade.",
    fusao: "Muito carinho e proteção; o clima juntos é leve e farto.",
  },
  "jupiter-venus": {
    cat: "atracao", peso: 1,
    harmonia: "Romance alegre, generoso e divertido. Muito prazer em estar junto.",
    tensao: "Excessos no prazer e nos gastos. Mas o carinho é sincero.",
    fusao: "Amor farto e alegre, com sensação de sorte por ter se encontrado.",
  },
  "plutao-venus": {
    cat: "atracao", peso: 2,
    harmonia: "Paixão profunda e transformadora. O amor muda os dois para melhor.",
    tensao: "Atração obsessiva, com risco de ciúme e controle. Intenso demais se não houver confiança.",
    fusao: "Magnetismo poderoso. Uma paixão difícil de esquecer.",
  },
  "marte-plutao": {
    cat: "atracao", peso: 1,
    harmonia: "Força de vontade somada: juntos vocês conseguem transformar muita coisa.",
    tensao: "Disputas de poder intensas. A química é forte, mas o conflito também.",
    fusao: "Desejo intenso, quase incontrolável.",
  },
  "plutao-sol": {
    cat: "compromisso", peso: 1,
    harmonia: "Relação que fortalece e transforma. Um ajuda o outro a se tornar mais poderoso.",
    tensao: "Um pode tentar controlar o outro. Crescimento possível, mas com crises.",
    fusao: "Encontro marcante e transformador; difícil sair igual.",
  },
  "lua-plutao": {
    cat: "emocao", peso: 1,
    harmonia: "Emoções profundas que curam. Vocês acessam camadas íntimas um do outro.",
    tensao: "Intensidade emocional, ciúme e possessividade. Exige muita confiança.",
    fusao: "Vínculo emocional profundo, quase hipnótico.",
  },
  "netuno-venus": {
    cat: "atracao", peso: 1,
    harmonia: "Romance de cinema: idealização, ternura e conexão espiritual.",
    tensao: "Risco de idealizar o outro e se decepcionar. Mantenha os pés no chão.",
    fusao: "Amor sonhador e encantado, com sensação de alma gêmea.",
  },
  "lua-netuno": {
    cat: "emocao", peso: 1,
    harmonia: "Empatia e intuição: um sente o que o outro precisa.",
    tensao: "Confusão emocional e mal-entendidos. Clareza é essencial.",
    fusao: "Conexão sensível e mágica, quase telepática.",
  },
  "urano-venus": {
    cat: "atracao", peso: 1,
    harmonia: "Romance animado e diferente, cheio de surpresas e liberdade.",
    tensao: "Atração repentina, mas instável. Um quer liberdade, o outro quer garantia.",
    fusao: "Paixão elétrica e inesperada.",
  },
  "lua-urano": {
    cat: "emocao", peso: 1,
    harmonia: "Vocês renovam as emoções um do outro; a relação nunca fica igual.",
    tensao: "Imprevisibilidade emocional. Um pode se sentir inseguro com o jeito livre do outro.",
    fusao: "Emoções agitadas e excitantes; atração por ser diferente.",
  },
  "asc-sol": {
    cat: "atracao", peso: 1,
    harmonia: "Um se sente à vontade com o jeito do outro desde o primeiro encontro.",
    tensao: "As primeiras impressões podem ser enganosas, mas há interesse.",
    fusao: "Identificação imediata: um se vê no outro.",
  },
  "asc-lua": {
    cat: "emocao", peso: 1,
    harmonia: "Conforto imediato: um se sente acolhido pela presença do outro.",
    tensao: "Sensibilidades que se cruzam; cuidado com melindres.",
    fusao: "Afinidade instintiva e emocional à primeira vista.",
  },
  "asc-venus": {
    cat: "atracao", peso: 1,
    harmonia: "Um acha o outro bonito e encantador. Atração física e estética.",
    tensao: "Atração existe, mas gostos podem divergir.",
    fusao: "Encanto à primeira vista.",
  },
  "asc-marte": {
    cat: "atracao", peso: 1,
    harmonia: "Um desperta energia e coragem no outro.",
    tensao: "Atração com provocação; cuidado com a impaciência.",
    fusao: "Desejo físico imediato e direto.",
  },
};

export const CATEGORIAS = {
  atracao: { nome: "Atração e paixão", icone: "🔥" },
  emocao: { nome: "Conexão emocional", icone: "💞" },
  comunicacao: { nome: "Comunicação", icone: "💬" },
  compromisso: { nome: "Futuro juntos", icone: "💍" },
};

// Trânsitos pessoais: o que o planeta em trânsito faz e que área do seu mapa ele toca.
export const TRANSITO_ACAO = {
  sol: "o Sol ilumina",
  lua: "a Lua mexe com",
  mercurio: "Mercúrio põe em pauta",
  venus: "Vênus envolve",
  marte: "Marte agita",
  jupiter: "Júpiter amplia",
  saturno: "Saturno põe à prova",
  urano: "Urano sacode",
  netuno: "Netuno sensibiliza",
  plutao: "Plutão transforma",
};

export const NATAL_AREA = {
  sol: "sua identidade e seus objetivos",
  lua: "suas emoções e sua vida íntima",
  mercurio: "suas ideias e conversas",
  venus: "sua vida amorosa e seu prazer",
  marte: "seu desejo e sua disposição",
  jupiter: "sua confiança e suas oportunidades",
  saturno: "seus compromissos e responsabilidades",
  asc: "sua imagem e seu jeito de agir",
  mc: "sua carreira e reputação",
};

// ---------- v2: casal, modos de compatibilidade, mapa composto ----------

// Tema neutro de cada par (usado nos modos amizade, família e trabalho).
export const PAR_TEMAS = {
  "sol-lua": "a personalidade de um e as necessidades emocionais do outro",
  "venus-marte": "o afeto de um e a iniciativa do outro",
  "lua-lua": "as emoções de vocês",
  "sol-sol": "as vontades e os objetivos de vocês",
  "venus-venus": "os gostos e os valores de vocês",
  "mercurio-mercurio": "o jeito de pensar de vocês",
  "sol-venus": "a personalidade de um e o carinho do outro",
  "lua-venus": "a sensibilidade de um e o afeto do outro",
  "marte-marte": "a energia e o ritmo de vocês",
  "sol-marte": "a vontade de um e a iniciativa do outro",
  "lua-marte": "a sensibilidade de um e a impulsividade do outro",
  "mercurio-sol": "as ideias de um e a personalidade do outro",
  "lua-mercurio": "as emoções de um e o raciocínio do outro",
  "mercurio-venus": "as palavras de um e a delicadeza do outro",
  "saturno-sol": "a responsabilidade de um e a vontade do outro",
  "lua-saturno": "a sensibilidade de um e a exigência do outro",
  "saturno-venus": "o afeto de um e a seriedade do outro",
  "jupiter-sol": "o otimismo de um e a personalidade do outro",
  "jupiter-lua": "a generosidade de um e as emoções do outro",
  "jupiter-venus": "a generosidade de um e o afeto do outro",
  "plutao-venus": "a intensidade de um e o afeto do outro",
  "marte-plutao": "a força de vontade de vocês",
  "plutao-sol": "a intensidade de um e a identidade do outro",
  "lua-plutao": "as emoções profundas de vocês",
  "netuno-venus": "a imaginação de um e o afeto do outro",
  "lua-netuno": "a intuição de vocês",
  "urano-venus": "a independência de um e o afeto do outro",
  "lua-urano": "a imprevisibilidade de um e as emoções do outro",
  "asc-sol": "a presença de um e a personalidade do outro",
  "asc-lua": "a presença de um e a sensibilidade do outro",
  "asc-venus": "a presença de um e o charme do outro",
  "asc-marte": "a presença de um e a energia do outro",
};

export const MODOS = {
  amor: {
    nome: "Amor", icone: "♡",
    cats: CATEGORIAS,
    resumos: [
      "Combinação rara: química, afeto e entendimento se reforçam.",
      "Combinação muito boa: os pontos de encontro superam os de atrito.",
      "Boa combinação, com áreas fortes e outras que pedem cuidado.",
      "Relação de aprendizado: funciona com diálogo e paciência.",
      "Combinação desafiadora: muita diferença, que pode ensinar muito ou cansar.",
    ],
  },
  amizade: {
    nome: "Amizade", icone: "☺",
    cats: {
      atracao: { nome: "Diversão e afinidade", icone: "🎉" },
      emocao: { nome: "Confiança", icone: "🤝" },
      comunicacao: { nome: "Conversa", icone: "💬" },
      compromisso: { nome: "Amizade duradoura", icone: "⭐" },
    },
    nat: {
      harmonia: "combinam com naturalidade: a amizade flui sem esforço.",
      tensao: "se esbarram às vezes; com respeito, as diferenças viram aprendizado.",
      fusao: "se misturam com força: vocês se reconhecem um no outro.",
    },
    resumos: [
      "Amizade de alma: vocês se entendem, se divertem e se apoiam.",
      "Amizade muito boa: afinidade de sobra e poucos atritos.",
      "Boa amizade, com muita coisa em comum e algumas diferenças.",
      "Amizade que pede paciência: vocês são bem diferentes.",
      "Amizade desafiadora: dá certo com respeito e espaço.",
    ],
  },
  familia: {
    nome: "Família", icone: "⌂",
    cats: {
      atracao: { nome: "Convivência", icone: "🏠" },
      emocao: { nome: "Afeto", icone: "💗" },
      comunicacao: { nome: "Diálogo", icone: "💬" },
      compromisso: { nome: "Apoio", icone: "🛟" },
    },
    nat: {
      harmonia: "se completam: a convivência tende a ser leve e acolhedora.",
      tensao: "geram atrito em casa; paciência e limites claros ajudam muito.",
      fusao: "se misturam intensamente: um laço forte, para o bem e para o mal.",
    },
    resumos: [
      "Laço familiar muito harmonioso: afeto e apoio fluem com facilidade.",
      "Boa sintonia familiar: vocês se entendem na maior parte do tempo.",
      "Relação familiar equilibrada, com momentos de atrito naturais.",
      "Convivência que pede diálogo: jeitos diferentes de ver a vida.",
      "Relação familiar desafiadora: limites e respeito são a chave.",
    ],
  },
  trabalho: {
    nome: "Trabalho", icone: "◆",
    cats: {
      atracao: { nome: "Energia e ritmo", icone: "⚡" },
      emocao: { nome: "Confiança", icone: "🤝" },
      comunicacao: { nome: "Comunicação", icone: "💬" },
      compromisso: { nome: "Metas em comum", icone: "🎯" },
    },
    nat: {
      harmonia: "se ajudam: vocês rendem bem juntos.",
      tensao: "podem gerar disputas; definam papéis e combinados claros.",
      fusao: "se somam com força: parceria intensa, que precisa de foco.",
    },
    resumos: [
      "Parceria profissional excelente: vocês se completam e rendem muito juntos.",
      "Boa dupla de trabalho: comunicação e metas bem alinhadas.",
      "Parceria funcional, com pontos a ajustar no dia a dia.",
      "Dupla que precisa de combinados claros para render.",
      "Parceria desafiadora: estilos muito diferentes de trabalhar.",
    ],
  },
};

// Sol do mapa composto: a identidade do casal.
export const COMPOSTO_SOL = [
  "Juntos, vocês são movimento: um casal de iniciativa, que gosta de desafios e começa coisas novas o tempo todo.",
  "Juntos, vocês buscam estabilidade: um casal que constrói devagar, valoriza o conforto e a lealdade.",
  "Juntos, vocês são conversa: um casal curioso, leve, cheio de ideias e de programas diferentes.",
  "Juntos, vocês são lar: um casal protetor, familiar, que cria um ninho emocional.",
  "Juntos, vocês brilham: um casal caloroso, romântico, que gosta de ser visto e de celebrar.",
  "Juntos, vocês cuidam: um casal prático, que se ajuda no dia a dia e melhora a vida um do outro.",
  "Juntos, vocês são parceria: um casal harmonioso, sociável, que valoriza o equilíbrio e a gentileza.",
  "Juntos, vocês são intensidade: um casal profundo, leal, que se transforma a cada fase.",
  "Juntos, vocês são aventura: um casal livre, otimista, que cresce viajando e aprendendo.",
  "Juntos, vocês são construção: um casal sério, com planos de longo prazo e muita responsabilidade.",
  "Juntos, vocês são amizade: um casal original, que respeita a liberdade e pensa no futuro.",
  "Juntos, vocês são sonho: um casal sensível, romântico e com uma conexão quase espiritual.",
];

// Lua do dia contada a partir do signo do Sol composto.
export const CASAL_LUA_CASA = [
  "Dia de renovar a relação: tomem uma iniciativa juntos, mesmo que pequena.",
  "Bom dia para conversar sobre dinheiro e planos concretos, ou para um prazer simples a dois.",
  "A conversa flui. Ótimo para resolver pendências, combinar programas e trocar ideias.",
  "Clima de casa. Um momento tranquilo a dois vale mais que qualquer saída hoje.",
  "Clima de namoro! Ótimo dia para sair, se divertir e reacender o romance.",
  "Dia de cuidar da rotina juntos: dividir tarefas e se ajudar fortalece vocês.",
  "A relação fica em primeiro plano. Bom para alinhar expectativas e ouvir o outro.",
  "Intimidade em alta. Ótimo para conversas profundas e para se reconectar.",
  "Vontade de sair da rotina: planejem uma viagem ou algo novo para fazer juntos.",
  "Compromissos externos pesam. Mostrem apoio um ao outro nos objetivos de cada um.",
  "Dia bom para estar com amigos juntos ou sonhar com planos para o futuro.",
  "Dia mais introspectivo. Respeitem o silêncio um do outro e descansem.",
];

export const CASAL_AREA = {
  sol: "a identidade e os planos do casal",
  lua: "a intimidade emocional de vocês",
  venus: "o carinho e o romance entre vocês",
  marte: "o desejo e as discussões do casal",
  asc: "a imagem que vocês passam juntos",
};

// Áreas extras do horóscopo diário (premium). casa: setor principal (a partir do signo);
// regente: planeta que dá o tom da área. tom: bom / neutro / dificil.
export const AREAS = {
  profissional: {
    nome: "Profissional", icone: "maleta", casas: [10, 6], regente: "saturno", premium: true,
    bom: [
      "Dia produtivo: suas ideias são ouvidas e o esforço aparece. Bom momento para apresentar um projeto ou pedir algo.",
      "Você está com foco e autoridade. Assuma a liderança de uma tarefa que está parada.",
      "Boas conexões no trabalho. Uma conversa com alguém influente pode abrir uma porta.",
      "Ritmo e clareza em alta. Resolva o que é mais difícil logo cedo.",
    ],
    neutro: [
      "Dia de manter o ritmo, sem grandes viradas. Organize a agenda e avance passo a passo.",
      "Bom para tarefas de rotina e para revisar detalhes antes de entregar.",
      "Nada de pressa: planejar hoje evita retrabalho amanhã.",
      "Clima estável no trabalho. Use o dia para atualizar pendências.",
    ],
    dificil: [
      "Pressão e cobranças podem aparecer. Respire antes de responder e priorize o essencial.",
      "Possíveis atritos com colegas ou chefia. Seja claro e evite discutir por mensagem.",
      "Energia dispersa: divida o trabalho em partes pequenas e não aceite prazos irreais.",
      "Atrasos e imprevistos. Tenha um plano B e não leve para o lado pessoal.",
    ],
  },
  familia: {
    nome: "Família", icone: "casa", casas: [4], regente: "lua", premium: false,
    bom: [
      "Clima acolhedor em casa. Ótimo dia para reunir a família ou ligar para quem está longe.",
      "Conversas familiares fluem. Bom momento para resolver um assunto antigo com carinho.",
      "Você se sente em paz no seu canto. Cuidar da casa hoje traz uma sensação boa.",
      "Gestos simples fortalecem os laços. Um almoço ou um café em família faz diferença.",
    ],
    neutro: [
      "Dia tranquilo em família, sem grandes novidades. Pequenos cuidados mantêm a harmonia.",
      "Bom para organizar assuntos práticos da casa.",
      "Cada um no seu ritmo hoje. Respeitar o espaço de todos evita estresse.",
      "Família presente, mas sem pedir muito de você. Aproveite para descansar.",
    ],
    dificil: [
      "Sensibilidade em alta em casa. Evite assuntos delicados e escolha bem as palavras.",
      "Alguém da família pode cobrar atenção. Ouça antes de se defender.",
      "Tensão no ambiente doméstico. Saia para respirar se precisar e volte com calma.",
      "Velhas mágoas podem vir à tona. Não é dia de ajustar contas.",
    ],
  },
  dinheiro: {
    nome: "Dinheiro", icone: "sorte", casas: [2, 8], regente: "venus", premium: true,
    bom: [
      "Boa energia para as finanças. Uma oportunidade de ganho ou economia pode surgir.",
      "Dia favorável para negociar, vender ou pedir um reajuste.",
      "Você enxerga bem onde está gastando demais. Ótimo para planejar o mês.",
      "Sorte com dinheiro em coisas simples: um desconto, um pagamento que chega.",
    ],
    neutro: [
      "Finanças estáveis. Mantenha o controle e evite novas dívidas.",
      "Dia neutro para o bolso: bom para revisar contas e assinaturas.",
      "Nem ganho nem perda à vista. Guarde um pouco, mesmo que seja pouco.",
      "Compare preços antes de qualquer compra maior.",
    ],
    dificil: [
      "Cuidado com gastos por impulso e com promessas de dinheiro fácil.",
      "Despesas inesperadas podem aparecer. Tenha uma reserva em mente.",
      "Evite emprestar dinheiro ou assinar contratos hoje.",
      "A emoção pode pesar nas compras. Espere um dia antes de decidir.",
    ],
  },
  saude: {
    nome: "Saúde", icone: "raio", casas: [6, 1], regente: "marte", premium: true,
    bom: [
      "Disposição em alta. Ótimo dia para treinar ou começar um hábito saudável.",
      "Corpo e mente em sintonia. Aproveite para caminhar ao ar livre.",
      "Boa energia física: use-a, mas respeite seus limites.",
      "Dia ótimo para cuidar da alimentação e do sono.",
    ],
    neutro: [
      "Energia equilibrada. Mantenha a rotina e beba bastante água.",
      "Um exercício leve e uma boa noite de sono fazem o dia render.",
      "Nada de excessos: o corpo pede constância, não intensidade.",
      "Dia comum para a saúde. Pequenas pausas ajudam a manter o foco.",
    ],
    dificil: [
      "Energia mais baixa ou ansiedade. Desacelere e evite exageros.",
      "Atenção a tensão no corpo e dores de cabeça. Faça pausas.",
      "Cansaço acumulado pode cobrar a conta. Priorize o descanso.",
      "Cuidado com pressa e pequenos acidentes. Vá com calma.",
    ],
  },
  amizades: {
    nome: "Amizades", icone: "amigos", casas: [11, 3], regente: "mercurio", premium: false,
    bom: [
      "Amigos trazem alegria e boas notícias. Ótimo dia para marcar um encontro.",
      "Sua energia está sociável e atrai gente boa. Novas amizades podem surgir.",
      "Um amigo pode te ajudar com algo importante. Aceite o apoio.",
      "Conversas animadas e boas ideias em grupo.",
    ],
    neutro: [
      "Vida social tranquila. Uma mensagem para um amigo mantém o laço vivo.",
      "Bom para conversas leves, sem grandes programas.",
      "Dia de qualidade, não de quantidade: poucos e bons por perto.",
      "Amizades estáveis. Aproveite para retribuir um favor.",
    ],
    dificil: [
      "Possíveis mal-entendidos com amigos. Evite indiretas e fale com clareza.",
      "Cuidado com fofoca e com expectativas altas em grupo.",
      "Você pode se sentir fora do lugar. Tudo bem ficar mais na sua hoje.",
      "Um amigo pode pedir mais do que você pode dar. Saiba dizer não.",
    ],
  },
};

// Faça / Evite do dia, pela casa da Lua a partir do seu signo.
export const FACA_EVITE = [
  { faca: ["Tomar a iniciativa", "Cuidar da aparência", "Começar algo novo"], evite: ["Agir por impulso", "Brigar por orgulho", "Ignorar o cansaço"] },
  { faca: ["Organizar as finanças", "Um prazer simples", "Valorizar o que é seu"], evite: ["Compras por impulso", "Emprestar dinheiro", "Se comparar"] },
  { faca: ["Mandar aquela mensagem", "Ler ou estudar", "Resolver pendências"], evite: ["Fofoca", "Responder no calor", "Prometer demais"] },
  { faca: ["Ficar em casa", "Ligar para a família", "Arrumar seu canto"], evite: ["Remoer o passado", "Discussões em casa", "Excesso de compromissos"] },
  { faca: ["Flertar", "Um encontro especial", "Criar algo"], evite: ["Ciúme bobo", "Levar tudo a sério", "Esconder o que sente"] },
  { faca: ["Cuidar do corpo", "Organizar a rotina", "Ajudar alguém"], evite: ["Perfeccionismo", "Pular refeições", "Se sobrecarregar"] },
  { faca: ["Conversar a dois", "Fazer acordos", "Ouvir com atenção"], evite: ["Querer ter razão", "Decidir sem o outro", "Comparar a relação"] },
  { faca: ["Conversas profundas", "Confiar na intuição", "Encerrar ciclos"], evite: ["Controlar o outro", "Desconfiança", "Guardar mágoa"] },
  { faca: ["Planejar uma viagem", "Aprender algo novo", "Pensar grande"], evite: ["Rotina engessada", "Julgar os outros", "Exagerar"] },
  { faca: ["Focar nas metas", "Mostrar seu trabalho", "Agir com responsabilidade"], evite: ["Procrastinar", "Misturar trabalho e afeto", "Rigidez"] },
  { faca: ["Ver os amigos", "Trocar ideias", "Sonhar com o futuro"], evite: ["Isolamento", "Dizer sim para tudo", "Dispersão"] },
  { faca: ["Descansar", "Meditar ou escrever", "Dormir cedo"], evite: ["Decisões importantes", "Exposição demais", "Se cobrar"] },
];

// Fecho de cada trânsito, pelo planeta que passa e pela natureza do aspecto.
export const TRANSITO_FIM = {
  sol: {
    harmonia: "O caminho fica claro e você se expressa com naturalidade.",
    tensao: "Você sente que precisa escolher entre agradar e ser quem é.",
    fusao: "Esse tema vem para o centro da cena e pede uma decisão sua.",
  },
  lua: {
    harmonia: "Por algumas horas, sentir e agir andam juntos.",
    tensao: "O humor oscila rápido; espere passar antes de concluir qualquer coisa.",
    fusao: "A emoção fala primeiro. Escute, mas não assine nada por impulso.",
  },
  mercurio: {
    harmonia: "Uma conversa ou uma mensagem ajuda a destravar.",
    tensao: "Cuidado com a pressa ao falar: metade do atrito é mal-entendido.",
    fusao: "O assunto não sai da cabeça, e uma notícia pode chegar.",
  },
  venus: {
    harmonia: "A gentileza abre portas, e algo bonito pode vir daí.",
    tensao: "Você quer prazer e quer paz, e hoje os dois não vêm juntos. Escolha com carinho.",
    fusao: "O clima fica doce e atraente. Deixe que cuidem de você também.",
  },
  marte: {
    harmonia: "Sobra coragem: é hora de dar o passo que você ensaiava.",
    tensao: "A irritação mostra onde falta limite. Use a força para resolver, não para ferir.",
    fusao: "A vontade fica urgente. Gaste essa energia em algo que valha a pena.",
  },
  jupiter: {
    harmonia: "Uma porta se abre com menos esforço do que você imaginava.",
    tensao: "O convite é tentador e pode ser grande demais. Aceite a parte que cabe na sua vida.",
    fusao: "Tudo cresce aqui, inclusive as expectativas. Aproveite e cuide da medida.",
  },
  saturno: {
    harmonia: "O que você construir agora fica de pé por muito tempo.",
    tensao: "A cobrança cansa, mas mostra o que precisa de base antes de seguir.",
    fusao: "É um teste de maturidade: menos promessa, mais compromisso.",
  },
  urano: {
    harmonia: "Uma mudança chega como alívio e traz ar novo.",
    tensao: "O chão se mexe. O que cair provavelmente já estava solto.",
    fusao: "Nada fica como antes. Deixe espaço para a surpresa.",
  },
  netuno: {
    harmonia: "A inspiração chega, e sua intuição acerta o alvo.",
    tensao: "Há neblina no caminho. Confirme os fatos antes de se entregar.",
    fusao: "Sonho e realidade se misturam. Bonito de viver, melhor com os pés no chão.",
  },
  plutao: {
    harmonia: "Uma força que você nem lembrava volta para as suas mãos.",
    tensao: "Algo antigo pede para acabar. Resistir cansa mais do que soltar.",
    fusao: "Uma fase termina de verdade, e outra versão sua começa.",
  },
};
