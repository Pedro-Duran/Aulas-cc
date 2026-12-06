# Aulas CC

Plataforma das aulas de Ciência da Computação do Daniel.
Cada aula tem seções com texto e animações; em cada seção, o aluno marca de 0 a 5 estrelas o quanto entendeu cada tópico.
O **Painel do tutor** mostra os tópicos da nota mais baixa para a mais alta, com uma dica de que lacuna investigar.

O backend também é o projeto estudado na Aula 1 (Controller → Service → Repository, DTO e Entity).

## Como as peças se encaixam

```
 Navegador (Daniel)                         PC do Pedro
 ──────────────────                         ─────────────────────────────────────────────────────────────
 https://xxxx.ngrok-free.dev ──► ngrok ──► frontend/servir.mjs :5500 ──► backend (Spring Boot) :8080 ──► Oracle (Docker) :1521
                                           │ entrega HTML/CSS/JS       │ API REST /api/...              │ guarda as avaliações
                                           └ repassa /api para :8080
```

- **frontend/** — HTML, CSS e JavaScript puro, sem build. O `servir.mjs` entrega os arquivos **e** repassa as chamadas `/api` para o backend. Por isso o navegador só fala com um endereço, e um único túnel do ngrok basta.
- **backend/** — API em Java 17 + Spring Boot 3.3.
- **docker-compose.yml** — o banco Oracle Database Free.

```
aulas-cc/
├── docker-compose.yml   banco Oracle (porta 1521)
├── iniciar-aula.bat     atalho: sobe tudo com dois cliques (Windows)
├── backend/             API Java (porta 8080)
└── frontend/            site (porta 5500)
    └── animacoes/       animações da aula, rodam no navegador
```

---

## Do zero até no ar

### 0. Instale os pré-requisitos (uma vez só)

| Programa | Para quê | Onde baixar | Conferir no terminal |
|---|---|---|---|
| Git | clonar o repositório | https://git-scm.com/downloads | `git --version` |
| Java JDK 17 ou mais novo | rodar o backend | https://adoptium.net (Temurin) | `java -version` |
| Node.js 18 ou mais novo | rodar o frontend | https://nodejs.org | `node -v` |
| Docker Desktop | rodar o banco Oracle | https://www.docker.com/products/docker-desktop | `docker version` |
| ngrok | colocar no ar | https://ngrok.com/download | `ngrok version` |

Não precisa instalar o Maven: o projeto traz o `mvnw`, que baixa o Maven sozinho.

**ngrok, uma vez só:** crie uma conta grátis em https://dashboard.ngrok.com/signup, copie seu authtoken em
https://dashboard.ngrok.com/get-started/your-authtoken e rode:

```powershell
ngrok config add-authtoken SEU_TOKEN
```

(Sem isso, o ngrok dá o erro `ERR_NGROK_4018`. O token é como uma senha: não coloque em arquivos do projeto.)

### 1. Clone o repositório

O frontend e o backend estão no mesmo repositório.

```powershell
git clone https://github.com/Pedro-Duran/aulas-cc.git
cd aulas-cc
```

### 2. Suba o banco (Oracle no Docker)

Abra o **Docker Desktop** e espere ele ficar pronto. Depois, na pasta `aulas-cc`:

```powershell
docker compose up -d
docker compose ps
```

Rode o `docker compose ps` de novo até a coluna STATUS mostrar **(healthy)**. A primeira vez baixa a imagem (~1 GB) e pode levar alguns minutos; nas próximas, cerca de 1 minuto.

Os dados ficam no volume `aulascc-oracle`: desligar o container ou o PC não apaga as avaliações.

### 3. Rode o backend

Num terminal **novo**, na pasta `aulas-cc`:

```powershell
cd backend
.\mvnw.cmd spring-boot:run
```

(No Linux/Mac: `./mvnw spring-boot:run`.)

Espere aparecer `Started AulasCcApplication`. Na primeira vez ele baixa as dependências e cadastra a Aula 1 no banco (`Aula 1 carregada de aula-01.json`).
**Deixe esse terminal aberto.**

Teste: http://localhost:8080/api/aulas deve mostrar um JSON com a Aula 1.

### 4. Rode o frontend

Num **terceiro** terminal, na pasta `aulas-cc`:

```powershell
cd frontend
node servir.mjs
```

Abra http://localhost:5500. Você deve ver a lista de aulas; abra a Aula 1 e dê estrelas num tópico.
**Deixe esse terminal aberto também.**

### 5. Coloque no ar (ngrok)

Num **quarto** terminal:

```powershell
ngrok http 5500
```

O ngrok mostra uma linha **Forwarding** com um endereço como `https://xxxx.ngrok-free.dev` (ou `.ngrok-free.app`).
Esse é o link para mandar ao Daniel. Ele é fixo para a sua conta, então você pode reaproveitar nas próximas aulas.

- Na primeira visita, o plano gratuito do ngrok mostra uma página de aviso: é só clicar em **Visit Site**.
- Para testar como o Daniel vai ver, abra o link no celular com o Wi-Fi desligado.
- O site só fica no ar enquanto o PC estiver ligado e os terminais dos passos 3, 4 e 5 estiverem abertos.

### Atalho para o dia da aula (Windows)

Depois de fazer os passos 0 e 1 uma vez, dê dois cliques em **`iniciar-aula.bat`**. Ele:
abre o Docker se precisar → sobe o Oracle e espera ficar pronto → abre a API e o site em janelas próprias → abre o ngrok, se estiver instalado.
Os logs ficam na pasta `logs/`.

### Desligar

Feche as janelas do backend, do frontend e do ngrok (ou `Ctrl+C` em cada uma). O banco pode continuar ligado; para parar: `docker compose stop`.

### Problemas comuns

| Sintoma | Causa provável | O que fazer |
|---|---|---|
| `mvnw.cmd` não é reconhecido | PowerShell não roda arquivos da pasta atual sem `.\` | use `.\mvnw.cmd spring-boot:run` |
| `JAVA_HOME is not set` | o Java não está configurado | instale o JDK 17+ e reabra o terminal, ou `$env:JAVA_HOME = "C:\Program Files\Eclipse Adoptium\jdk-17..."` |
| backend não conecta no banco (`Connection refused`, `ORA-12541`) | Oracle parado ou ainda iniciando | `docker compose ps` até ficar `healthy` |
| `EADDRINUSE ... 5500` | já existe um `servir.mjs` aberto | feche a outra janela do frontend |
| página abre, mas dá erro ao carregar as aulas | backend não está rodando | volte ao passo 3 |
| `ERR_NGROK_4018` | ngrok sem authtoken | passo 0, parte do ngrok |
| quer rodar sem Docker | — | `.\mvnw.cmd spring-boot:run "-Dspring-boot.run.profiles=h2"` usa um banco em arquivo (pasta `backend/dados`) |

---

## Para a aula: onde olhar

| O quê | Onde |
|---|---|
| Logs de cada camada (`[CONTROLLER]`, `[SERVICE]`, SQL do Hibernate) | console onde o backend está rodando |
| As tabelas do banco | Oracle: qualquer cliente SQL (DBeaver, extensão Oracle do VS Code) em `localhost:1521/FREEPDB1`, usuário `aulascc`. No perfil h2: http://localhost:8080/h2-console |
| As requisições que o navegador faz | F12 → aba Network (Rede) |

Caminho sugerido para a demonstração: clicar numa estrela → ver o `POST` na aba Network → ver os logs no console → ver a linha nova na tabela `AVALIACAO` no H2 Console.

## API

| Método | Caminho | O que faz |
|---|---|---|
| GET | `/api/aulas` | lista as aulas com progresso |
| GET | `/api/aulas/{id}` | aula com seções, tópicos e última nota |
| POST | `/api/aulas` | cria aula vazia `{numero, titulo, data, resumo}` |
| POST | `/api/aulas/importar` | cria aula inteira (seções e tópicos) a partir de JSON |
| PUT | `/api/aulas/{id}` | edita aula |
| DELETE | `/api/aulas/{id}` | apaga aula (e tudo dentro dela) |
| POST | `/api/aulas/{id}/secoes` | cria seção `{titulo, conteudo, ordem?}` |
| PUT / DELETE | `/api/secoes/{id}` | edita / apaga seção |
| POST | `/api/secoes/{id}/topicos` | cria tópico `{titulo, dicaDiagnostico, ordem?}` |
| PUT / DELETE | `/api/topicos/{id}` | edita / apaga tópico |
| POST | `/api/topicos/{id}/avaliacoes` | registra estrelas `{estrelas: 0..5, comentario?}` |
| PATCH | `/api/topicos/{id}/avaliacoes/ultima` | muda o comentário da última avaliação |
| GET | `/api/topicos/{id}/avaliacoes` | histórico de avaliações do tópico |
| GET | `/api/painel` | todos os tópicos, nota mais baixa primeiro |

Erros voltam sempre no mesmo formato: `{status, erro, mensagem, momento}` (400 dados inválidos, 404 não encontrado, 409 conflito).

## Cadastrar a próxima aula

Cada seção pode ter um campo `referencias` (Markdown) que aparece na página como "Onde está no livro". Na Aula 1 ele aponta capítulo, seção, figura e exercício do Cormen, 3ª edição.

Escreva um JSON no formato de `backend/src/main/resources/seed/aula-01.json` e cole em **Gerenciar → Nova aula a partir de JSON**.
Se quiser que ela venha junto num banco novo, salve também como `seed/aula-02.json`.

Para zerar tudo, pare o backend e apague a pasta `backend/dados`.

## Ideias de exercícios para o Daniel neste código

1. Trocar as validações manuais do `AvaliacaoService` por Bean Validation (`spring-boot-starter-validation`, `@Min(0) @Max(5)` no DTO) e comparar.
2. Escrever testes: um teste unitário do `AvaliacaoService` (com Mockito) e um de integração do `AvaliacaoController` (com MockMvc).
3. Nova regra de negócio: no máximo 3 avaliações por tópico por dia. Em que camada ela entra?
4. Endpoint `GET /api/aulas/{id}/evolucao`: média por seção na primeira e na última avaliação.
5. Login simples para separar o aluno do tutor (Spring Security).
