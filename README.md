# limity

Mod do Claude Code, który pokazuje w pasku pod polem wiadomości, ile procent limitu Ci zostało: w oknie 5-godzinnym i tygodniowym, na przykład `5h 82% · tydz. 80%`. Liczby odświeżają się po każdej odpowiedzi Claude'a. Polecenie `/limity` otwiera panel z paskami zużycia i godzinami resetu. Działa w zakładce Code aplikacji Claude na komputer oraz w terminalu, na koncie z subskrypcją (Pro albo Max).

## Instalacja

W sesji Claude Code w terminalu:

```
/plugin install limity --marketplace bartoszniebielecki-cell/claude-limity
```

Potwierdź dodanie marketplace klawiszem `y`, potem wybierz zakres (scope) klawiszem Enter.

Z powłoki:

```
claude plugin install limity --marketplace bartoszniebielecki-cell/claude-limity
```

W aplikacji Claude na komputer: kliknij + obok pola wiadomości, potem Plugins, Add marketplace z `bartoszniebielecki-cell/claude-limity`, potem Add plugin.
