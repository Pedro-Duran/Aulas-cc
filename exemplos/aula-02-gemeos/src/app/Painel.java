package app;

import estudo.Indicador;
import estudo.ParDeGemeos;
import estudo.Participante;

import java.util.List;

/**
 * O painel dos analistas. Responde a um ator só (os analistas de dados) e
 * só conhece a interface Participante: nenhuma linha aqui fala em "vegano" ou "onívoro".
 */
public class Painel {

    public void compararPares(List<ParDeGemeos> pares, Indicador i) {
        System.out.printf("%n%s (%s): variação da semana 0 à última medida%n", i.nome(), i.unidade());
        System.out.printf("%-7s %-22s %8s   %-22s %8s   %s%n", "Par", "Vegano", "Δ", "Onívoro", "Δ", "Melhorou mais");
        for (ParDeGemeos p : pares) {
            System.out.printf("%-7s %-22s %+8.1f   %-22s %+8.1f   %s%n", p.codigo(),
                    p.vegano().nome(), p.vegano().variacao(i), p.onivoro().nome(), p.onivoro().variacao(i),
                    p.melhorouMais(i).nome());
        }
    }

    public void mediaPorDieta(List<Participante> participantes, Indicador i) {
        participantes.stream().map(Participante::dieta).distinct().forEach(dieta -> {
            double media = participantes.stream().filter(p -> p.dieta().equals(dieta))
                    .mapToDouble(p -> p.variacao(i)).average().orElse(Double.NaN);
            System.out.printf("  média de Δ%s, %s: %+.1f %s%n", i.nome(), dieta, media, i.unidade());
        });
    }
}
