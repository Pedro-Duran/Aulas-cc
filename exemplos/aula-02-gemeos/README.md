# Aula 2: os pilares da OOP com o estudo dos gêmeos

Exemplo da Aula 2, inspirado no estudo de Stanford com gêmeos idênticos (um vegano e um onívoro por par). Os dados são fictícios.

## Rodar

Precisa só do JDK 17 ou mais novo, sem Maven:

```
executar.bat        (Windows)
./executar.sh       (Linux/macOS)
```

## Onde está cada pilar

| Pilar | Onde olhar |
| --- | --- |
| Encapsulamento | `Estudo`: a lista `pares` é privada, `inscreverPar` é a única porta e `pares()` devolve uma cópia só para leitura. Os construtores de `Gemeo` não são públicos. |
| Interface | `Participante`: o que o painel pode perguntar a qualquer participante. |
| Herança | `GemeoVegano` e `GemeoOnivoro` estendem `Gemeo` e herdam nome, medidas e `aderencia()`. |
| Abstração | `Gemeo` é abstrata (não existe gêmeo sem dieta); `Painel` só conhece `Participante`. |
| Polimorfismo | `podeComer(Alimento)` responde diferente por dieta; `aderencia()` é escrita uma vez em `Gemeo` e funciona para as duas. |

Pacotes: `estudo` guarda as regras, `app` usa o estudo (como a produção e os analistas usariam).

## Exercícios

1. Crie `GemeoPescetariano` (come peixe, mas não outras carnes). O `Painel` precisa mudar? Por quê?
2. Faça `inscreverPar` recusar fichas com nomes iguais.
3. Tente, em `Aplicacao`, criar um `new GemeoOnivoro(...)`. Leia o erro do compilador e explique por que ele é bom.
