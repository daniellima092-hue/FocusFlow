# FocusFlow

## Descrição

O FocusFlow é uma aplicação web desenvolvida como atividade da disciplina de Programação Orientada a Objetos (POO).

O sistema utiliza a Técnica Pomodoro para auxiliar na organização dos estudos, permitindo controlar sessões de foco, gerenciar tarefas e acompanhar estatísticas de produtividade.

O projeto foi desenvolvido utilizando Programação Orientada a Objetos com apoio de Inteligência Artificial durante o planejamento, implementação e documentação.

---

## Funcionalidades

- Cronômetro Pomodoro
- Alternância entre foco e descanso
- Cadastro de tarefas
- Concluir tarefas
- Excluir tarefas
- Estatísticas de produtividade
- Configuração do tempo das sessões
- Persistência de dados utilizando LocalStorage

---

## Tecnologias

- HTML5
- CSS3
- JavaScript (ES6)
- LocalStorage

---

## Estrutura do Projeto

```
FocusFlow

│── index.html
│── style.css
│── script.js
│── README.md
│── Documentacao.pdf
```

---

## Arquitetura

O sistema foi desenvolvido utilizando Programação Orientada a Objetos.

Principais classes:

- Task
- TaskRepository
- SettingsRepository
- CountdownTimer
- AlarmPlayer
- PomodoroView
- PomodoroController

---

## Conceitos Utilizados

### Programação Orientada a Objetos

- Classes
- Objetos
- Encapsulamento
- Abstração

### SOLID

- Single Responsibility Principle
- Open/Closed Principle
- Liskov Substitution Principle
- Interface Segregation Principle
- Dependency Inversion Principle

---

## Persistência

As informações são armazenadas utilizando o LocalStorage do navegador.

São armazenados:

- tarefas;
- configurações;
- sessões concluídas.

---

## Como executar

1. Faça o download do projeto.

2. Abra a pasta.

3. Execute o arquivo:

```
index.html
```

Não é necessário instalar bibliotecas ou dependências.

---

## Autor

Projeto desenvolvido para a disciplina de Programação Orientada a Objetos.
