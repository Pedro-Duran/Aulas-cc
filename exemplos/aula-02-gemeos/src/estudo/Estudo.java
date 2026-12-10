package estudo;

import java.time.LocalDate;
import java.time.Period;
import java.util.ArrayList;
import java.util.List;
import java.util.Objects;
import java.util.Optional;
import java.util.Random;

/**
 * A porta única do estudo. Toda regra do protocolo de cadastro mora aqui,
 * e a lista de pares é privada: de fora, só se lê.
 */
public class Estudo {

    private final String nome;
    private final LocalDate inicio;
    private final List<ParDeGemeos> pares = new ArrayList<>();
    private final Random sorteio;

    public Estudo(String nome, LocalDate inicio, long sementeDoSorteio) {
        this.nome = nome;
        this.inicio = inicio;
        this.sorteio = new Random(sementeDoSorteio);
    }

    /**
     * Inscreve os dois gêmeos JUNTOS. Confere todos os requisitos antes de gravar qualquer coisa;
     * se algum falhar, não grava nada e diz tudo o que faltou.
     */
    public ParDeGemeos inscreverPar(Ficha a, Ficha b) {
        List<String> problemas = new ArrayList<>();
        if (a == null || b == null) {
            throw new CadastroInvalidoException(List.of("um par precisa das fichas dos dois gêmeos"));
        }
        for (Ficha f : List.of(a, b)) {
            String quem = f.nome() == null ? "(sem nome)" : f.nome();
            if (f.nome() == null || f.nome().isBlank()) problemas.add("ficha sem nome");
            if (f.nascimento() == null) problemas.add(quem + ": falta a data de nascimento");
            else if (Period.between(f.nascimento(), inicio).getYears() < 18) problemas.add(quem + ": menor de 18 anos");
            if (!f.identicoConfirmado()) problemas.add(quem + ": gemelaridade idêntica não confirmada");
            if (!f.termoAssinado()) problemas.add(quem + ": termo de consentimento não assinado");
            if (f.semana0() == null) problemas.add(quem + ": faltam as medidas da semana 0");
        }
        if (!Objects.equals(a.codigoNoRegistroDeGemeos(), b.codigoNoRegistroDeGemeos())) {
            problemas.add("as duas fichas não são do mesmo par no registro de gêmeos");
        }
        if (buscar(a.codigoNoRegistroDeGemeos()).isPresent()) {
            problemas.add("este par já está inscrito");
        }
        if (!problemas.isEmpty()) throw new CadastroInvalidoException(problemas);

        // Sorteio: um vai para a dieta vegana, o outro para a onívora.
        boolean aEhVegano = sorteio.nextBoolean();
        GemeoVegano vegano = new GemeoVegano(aEhVegano ? a : b);
        GemeoOnivoro onivoro = new GemeoOnivoro(aEhVegano ? b : a);
        ParDeGemeos par = new ParDeGemeos(String.format("PAR-%02d", pares.size() + 1), a.codigoNoRegistroDeGemeos(), vegano, onivoro);
        pares.add(par);
        return par;
    }

    /** As medidas de uma semana entram para o par inteiro, nunca para um gêmeo só. */
    public void registrarSemana(String codigoDoPar, int semana, Medidas doVegano, Medidas doOnivoro) {
        if (semana != 4 && semana != 8) throw new IllegalArgumentException("o protocolo mede nas semanas 4 e 8");
        ParDeGemeos par = pares.stream().filter(p -> p.codigo().equals(codigoDoPar)).findFirst()
                .orElseThrow(() -> new IllegalArgumentException("par " + codigoDoPar + " não existe"));
        par.vegano().registrar(semana, Objects.requireNonNull(doVegano));
        par.onivoro().registrar(semana, Objects.requireNonNull(doOnivoro));
    }

    /** Leitura liberada; escrita, não. List.copyOf devolve uma lista que não aceita add nem remove. */
    public List<ParDeGemeos> pares() {
        return List.copyOf(pares);
    }

    /** Todos os participantes, vistos pela interface. */
    public List<Participante> participantes() {
        List<Participante> todos = new ArrayList<>();
        for (ParDeGemeos p : pares) {
            todos.add(p.vegano());
            todos.add(p.onivoro());
        }
        return List.copyOf(todos);
    }

    public String nome() { return nome; }

    private Optional<ParDeGemeos> buscar(String codigoNoRegistro) {
        return pares.stream().filter(p -> p.codigoNoRegistro().equals(codigoNoRegistro)).findFirst();
    }
}
