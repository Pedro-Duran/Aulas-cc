package com.aulascc.entity;

import jakarta.persistence.*;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

/** Um item que o aluno avalia com estrelas (ex.: "Camada Controller"). */
@Entity
@Table(name = "topico")
public class Topico {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Integer ordem;

    @Column(nullable = false, length = 150)
    private String titulo;

    /** Para o tutor: se a nota aqui for baixa, qual lacuna investigar. */
    @Column(length = 1000)
    private String dicaDiagnostico;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "secao_id")
    private Secao secao;

    // Guardamos TODAS as avaliações, não só a última: assim dá para ver a evolução
    @OneToMany(mappedBy = "topico", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("criadoEm ASC")
    private List<Avaliacao> avaliacoes = new ArrayList<>();

    protected Topico() {
    }

    public Topico(Integer ordem, String titulo, String dicaDiagnostico) {
        this.ordem = ordem;
        this.titulo = titulo;
        this.dicaDiagnostico = dicaDiagnostico;
    }

    public void atualizar(Integer ordem, String titulo, String dicaDiagnostico) {
        this.ordem = ordem;
        this.titulo = titulo;
        this.dicaDiagnostico = dicaDiagnostico;
    }

    /** A avaliação mais recente, se houver. */
    public Optional<Avaliacao> ultimaAvaliacao() {
        return avaliacoes.isEmpty() ? Optional.empty() : Optional.of(avaliacoes.get(avaliacoes.size() - 1));
    }

    void setSecao(Secao secao) { this.secao = secao; }

    public Long getId() { return id; }
    public Integer getOrdem() { return ordem; }
    public String getTitulo() { return titulo; }
    public String getDicaDiagnostico() { return dicaDiagnostico; }
    public Secao getSecao() { return secao; }
    public List<Avaliacao> getAvaliacoes() { return avaliacoes; }
}
