# Lopes Gerenciador de Usuários SAP

![Electron](https://img.shields.io/badge/Electron-45-47848F?logo=electron&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-JavaScript-339933?logo=nodedotjs&logoColor=white)
![SAP Business One](https://img.shields.io/badge/SAP-Business%20One-0FAAFF?logo=sap&logoColor=white)
![Windows](https://img.shields.io/badge/Windows-Desktop-0078D4?logo=windows&logoColor=white)
![Version](https://img.shields.io/badge/vers%C3%A3o-1.1.0-EB194B)

Aplicativo desktop para **consulta e gerenciamento de usuários do SAP Business One**, integrado ao **Service Layer**. Desenvolvido com Electron para Windows, permite consultar o cadastro de usuários, bloquear e desbloquear acessos, alterar a senha individualmente e gerar relatórios Excel com histórico local.

> **Uso administrativo:** as ações modificam usuários reais no SAP. Utilize somente em ambientes autorizados, com contas de serviço e permissões gerenciadas pela equipe responsável.

## Funcionalidades

- **Autenticação SAP:** valida as credenciais informadas no login do aplicativo antes de disponibilizar o gerenciamento.
- **Consulta completa de usuários:** lê a entidade `Users` pelo Service Layer, incluindo paginação OData.
- **Indicadores de acesso:** mostra o total de usuários, os desbloqueados e os bloqueados.
- **Pesquisa local:** localiza registros por código, nome ou chave interna.
- **Seleção múltipla:** permite selecionar usuários visíveis na pesquisa e conservar seleções feitas em outros filtros.
- **Bloqueio e desbloqueio em lote:** aplica apenas as alterações necessárias, com confirmação prévia e até 10 requisições concorrentes.
- **Detalhes individuais:** abre o perfil ao clicar no código ou nome do usuário.
- **Edição individual:** permite alterar o estado de bloqueio e/ou informar uma nova senha, sem precisar preencher a senha atual.
- **Atualização e verificação de conexão:** consulta novamente o SAP e atualiza os dados exibidos.
- **Exportação Excel:** gera um relatório `.xlsx` sob demanda.
- **Histórico automático:** salva uma planilha local após consultas bem-sucedidas.
- **Retorno por registro:** informa sucesso ou falha individual das ações.

## Como funciona

1. O operador informa seu **usuário e senha SAP**.
2. O aplicativo valida o login no Service Layer e encerra essa sessão de validação.
3. As operações posteriores utilizam uma **sessão separada da conta de serviço** configurada no ambiente.
4. A tela apresenta a lista de usuários, seus estados e os indicadores de acesso.
5. O operador seleciona usuários para bloqueio/desbloqueio ou abre o perfil de um usuário para modificar bloqueio e/ou senha.
6. Antes da gravação, o sistema solicita confirmação e verifica possíveis alterações concorrentes no SAP.
7. Após o processamento, atualiza os dados e registra o histórico Excel.

**Importante:** autenticar-se no aplicativo não significa que uma política adicional de permissões administrativas seja aplicada. O controle de acesso ao utilitário e à conta de serviço deve ser realizado pela organização.

## Integração com o SAP Business One

A comunicação utiliza o **SAP Business One Service Layer** via HTTPS.

| Operação | Método | Recurso |
| --- | --- | --- |
| Validar credenciais | `POST` | `/Login` |
| Encerrar sessão | `POST` | `/Logout` |
| Consultar usuários | `GET` | `/Users` |
| Bloquear/desbloquear | `PATCH` | `/Users(InternalKey)` |
| Alterar bloqueio e/ou senha | `PATCH` | `/Users(InternalKey)` |

Na consulta são utilizados os campos `InternalKey`, `UserCode`, `UserName`, `Superuser`, `eMail` e `Locked`.

As alterações são identificadas pela **chave interna (`InternalKey`)**, não pelo código textual do usuário. Os `PATCH` enviam apenas os campos necessários: `Locked` e/ou `UserPassword`.

Os valores de bloqueio seguem o padrão do Service Layer: `tYES` para bloqueado e `tNO` para desbloqueado. Superusuários também podem ser selecionados, portanto a operação exige atenção redobrada.

## Relatórios e histórico

A exportação e os registros automáticos contêm oito colunas:

| Coluna | Descrição |
| --- | --- |
| Bloqueado | Estado atual do bloqueio, exibido como Sim/Não |
| Super Usuário | Indicação de privilégio de superusuário |
| Usuário | Código do usuário SAP |
| Nome do Usuário | Nome cadastrado |
| Email | E-mail cadastrado |
| Chave Interna | Identificador interno do SAP |
| Resultado | Status da última alteração no aplicativo |
| Data da consulta | Data/hora da consulta |

O histórico é salvo em uma pasta `historico` dentro do diretório de dados do aplicativo (`app.getPath('userData')`). Os arquivos usam o padrão `DD.MM.AA_HH.MM.SS.xlsx`, com sufixos incrementais para evitar sobrescrita. O botão **Histórico** abre essa pasta no Explorador de Arquivos.

> Os arquivos exportados podem conter dados pessoais. Defina procedimentos internos de acesso, retenção e descarte adequados à LGPD. Atualmente não há exclusão automática dos históricos.

## Tecnologias

| Tecnologia | Finalidade |
| --- | --- |
| Electron | Aplicação desktop Windows |
| JavaScript / Node.js | Lógica e integração com o SAP |
| HTML e CSS | Interface gráfica |
| SAP Business One Service Layer | Consulta e atualização de usuários |
| ExcelJS | Geração de planilhas `.xlsx` |
| dotenv | Configuração do ambiente de desenvolvimento |
| electron-builder | Empacotamento e distribuição Windows |
| Node.js Test Runner | Testes automatizados |
| Playwright | Apoio à verificação da interface |

A interface utiliza a identidade visual Lopes, incluindo Lopes Sans e a cor principal `#EB194B`.

## Estrutura do projeto

```text
SAP-Electron-GerenciamentoUsuarios/
├── assets/                   # Ícones, logo e fontes
├── electron/
│   ├── main.cjs              # Janela Electron, estado e operações IPC
│   ├── preload.cjs           # Ponte controlada com a interface
│   ├── config.cjs            # Carregamento de configurações
│   ├── service-layer.cjs     # Cliente HTTP do SAP Service Layer
│   ├── domain.cjs            # Validação, seleção e execução em lote
│   ├── profile.cjs           # Validação da edição individual
│   ├── spreadsheet.cjs       # Relatórios e histórico Excel
│   └── redact.cjs            # Sanitização de informações sensíveis
├── scripts/
│   ├── build-release.cjs     # Processo seguro de distribuição
│   ├── security/             # Criptografia e verificações do build
│   └── verify-ui.cjs         # Verificação da interface
├── src/
│   ├── index.html            # Estrutura visual
│   ├── styles.css            # Estilos
│   ├── app.js                # Interface e interações
│   └── user-dialog.js        # Janela de detalhes do usuário
├── tests/                    # Testes de usuários e perfil
├── .env.example              # Exemplo de configuração
├── CHANGELOG.md              # Histórico de versões
└── package.json
```

### Fluxo de arquitetura

```text
Interface (Renderer)
       │
       ▼
Preload / IPC restrito
       │
       ▼
Electron Main
       ├── Regras de domínio e perfil
       ├── Cliente HTTPS / Service Layer
       │       └── SAP Business One
       └── ExcelJS
               └── Exportação e histórico local
```

## Instalação e desenvolvimento

**Pré-requisitos:** Windows para uso do aplicativo e ambiente Node.js/npm compatível com as dependências do projeto; acesso autorizado ao SAP Business One Service Layer por HTTPS.

Clone o repositório e instale as dependências:

```bash
git clone https://github.com/yolmat/SAP-Electron-GerenciamentoUsuarios.git
cd SAP-Electron-GerenciamentoUsuarios
npm install
```

Crie um arquivo `.env` na raiz com base em `.env.example`:

```dotenv
SAP_BASE_URL=https://servidor:50000/b1s/v1/
SAP_COMPANY_DB=BASE_TESTES
SAP_USERNAME=conta_servico
SAP_PASSWORD=sua_senha_da_conta_de_servico
SAP_TIMEOUT_MS=60000
```

A configuração `SAP_USERNAME` / `SAP_PASSWORD` corresponde à conta de serviço operacional; o operador informa suas próprias credenciais na tela de login.

Execute o programa:

```bash
npm start
```

**Não versione o `.env` real**, senhas, certificados privados, arquivos de histórico ou pacotes com configurações de produção.

## Comandos disponíveis

| Comando | Finalidade |
| --- | --- |
| `npm start` | Inicia o aplicativo |
| `npm test` | Executa os testes automatizados |
| `npm run test:ui` | Executa verificações da interface |
| `npm run test:security` | Executa os testes de segurança/regressão disponíveis |
| `npm run build` | Gera distribuição ZIP |
| `npm run build:portable` | Gera versão portátil |
| `npm run build:installer` | Gera instalador Windows (NSIS) |
| `npm run build:all` | Gera ZIP, portátil e instalador |

Os artefatos de distribuição são organizados pelo fluxo de build seguro em `dist/secure/`.

## Segurança e cuidados operacionais

O projeto inclui medidas para reduzir a exposição de credenciais e operações indevidas:

- **Separação entre Renderer e Main:** as credenciais SAP e as sessões HTTP são tratadas no processo principal do Electron.
- **Isolamento da interface:** `contextIsolation` e `sandbox` habilitados; `nodeIntegration` desabilitado.
- **Comunicação HTTPS:** conexão TLS verificada com o Service Layer.
- **Sessões independentes:** o login pessoal é encerrado antes do uso operacional da conta de serviço.
- **Confirmação e verificação de concorrência:** o sistema verifica alterações antes de executar operações de escrita.
- **Sem reenvio automático de alterações:** após timeout ou falha de rede, é necessário confirmar o resultado no SAP antes de repetir.
- **Senhas fora de relatórios:** novas senhas não devem aparecer no histórico, nas exportações ou nos estados públicos da interface.
- **Empacotamento protegido:** o fluxo de build usa **AES-256-GCM** para proteger o arquivo de configuração distribuído e verifica a ausência de configurações em texto claro nos artefatos.

**Limite importante:** criptografia embarcada em um aplicativo distribuído não impede completamente a recuperação da chave e das credenciais por engenharia reversa. A conta de serviço deve operar com os menores privilégios possíveis, e sua credencial deve ter rotação e monitoramento apropriados.

## Testes e validação

O repositório inclui testes de regras de usuários e de edição de perfis, além de scripts para verificação da interface e dos pacotes gerados. O registro de alterações informa que a homologação com SAP real e a validação em outro computador ainda são etapas necessárias; a existência de testes automatizados não substitui essas verificações.

## Versões

### 1.1.0 — 28/12/2026

- Inclusão do painel de detalhes individuais.
- Edição de bloqueio e nova senha opcional por usuário.
- Verificação de concorrência e atualização de listagem/histórico após alterações.
- Remoção da ação de inversão de seleção.
- Aprimoramentos de testes e tratamento de informações sensíveis.

### 1.0.0 — 28/12/2026

- Autenticação com usuário SAP e operação por conta de serviço.
- Consulta completa, filtros e bloqueio/desbloqueio em lote.
- Exportação Excel e histórico automático.
- Interface Lopes e distribuição protegida para Windows.

Consulte o [CHANGELOG.md](CHANGELOG.md) para o histórico registrado no repositório.

## Repositório

Desenvolvido para apoiar rotinas administrativas no SAP Business One.

**Autor:** [yolmat](https://github.com/yolmat)  
**Código-fonte:** [SAP-Electron-GerenciamentoUsuarios](https://github.com/yolmat/SAP-Electron-GerenciamentoUsuarios)

> Este projeto é um utilitário de integração com o SAP Business One e não representa um produto oficial da SAP.
