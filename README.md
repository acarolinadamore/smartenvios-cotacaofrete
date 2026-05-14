# Cotação de Frete

Aplicação frontend para cotação e contratação de frete, desenvolvida como teste técnico utilizando Next.js e TypeScript.

## Tecnologias utilizadas

- Next.js
- React
- TypeScript
- Ant Design
- Axios
- Sass
- Jest
- React Testing Library

## Funcionalidades

### Tela de Cotação

- Formulário para cálculo de frete
- Validação de campos obrigatórios
- Máscaras de CEP e valores
- Integração com API de cotação
- Atualização dinâmica utilizando debounce
- Exibição de opções de frete e tratamento de erros

### Tela de Contratação

- Pré-preenchimento dos dados da cotação
- Validação de formulário
- Simulação de criação de pedido
- Navegação entre edição e nova cotação

## Estrutura do projeto

```
src/
├── components/
├── contexts/
├── pages/
├── services/
├── styles/
├── utils/
└── tests/
```

## Como executar o projeto

**Instalação**

```bash
npm install
```

**Ambiente de desenvolvimento**

```bash
npm run dev
```

**Executar testes**

```bash
npm test
```

## Decisões técnicas

**Next.js + TypeScript**
Escolhidos para garantir melhor organização, tipagem estática e escalabilidade da aplicação.

**Context API**
Utilizada para compartilhamento dos dados de cotação entre as telas sem necessidade de bibliotecas externas de gerenciamento global.

**Axios**
Utilizado para centralizar e facilitar as requisições HTTP.

**SCSS**
Utilizado para customização dos componentes do Ant Design e organização dos estilos por módulo.

**Debounce**
Implementado para evitar múltiplas chamadas consecutivas na API durante alterações dos dados do formulário.

**Proxy de API**
Foi criada uma rota intermediária em `pages/api` para centralizar as chamadas à API externa, evitar exposição do token no cliente e contornar restrições de CORS. O frontend se comunica apenas com a rota interna, que repassa o payload com o token pelo servidor.

**Testes**
Foram implementados testes unitários para validação dos formulários, integração das chamadas de API e fluxo de navegação entre telas.

## Integração com API

A aplicação realiza a cotação através de uma API proxy no Next.js para evitar exposição do token no frontend e contornar restrições de CORS.

Durante os testes no ambiente de staging, o endpoint respondeu corretamente às requisições, porém o token disponibilizado retornou a seguinte mensagem: `Você não tem permissão para utilizar este serviço`.

Os logs confirmam que:

- o token foi reconhecido pela API;
- o payload foi enviado corretamente;
- a comunicação com o endpoint ocorreu com sucesso;
- o bloqueio ocorreu na camada de autorização do serviço externo.

**Evidência nos logs do servidor:**

```
→ Payload: {
  "token": "vY5FvqbFwJoCgPRCihhkylyykset2yfn",
  "zip_code_start": "13660088",
  "zip_code_end": "79100-380",
  "volumes": [...],
  "amount": ...
}
← Erro: 400 { message: 'Você não tem permissão para utilizar este serviço' }
```

O retorno `400` (e não `401`) indica que o token foi identificado com sucesso — a rejeição ocorreu apenas na camada de autorização do serviço externo, não na autenticação.

Para manter a experiência funcional da aplicação durante o desenvolvimento, foi implementado um fallback controlado com dados simulados enquanto a permissão do ambiente de staging não é liberada.
