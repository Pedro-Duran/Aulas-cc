package com.aulascc.entity;

import jakarta.persistence.*;

import java.util.ArrayList;
import java.util.List;

/** Uma divisão da página da aula (ex.: "Notação Big O"). */
@Entity
@Table(name = "secao")
public class Secao {

    private static final int TEXTO_LONGO = 1_000_000;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Integer ordem;

    @Column(nullable = false, length = 150)
    private String titulo;

    /** Texto da seção em Markdown. Texto longo: o Hibernate escolhe o tipo de cada banco (CLOB no Oracle, varchar no PostgreSQL e no H2). */
    @Column(length = TEXTO_LONGO)
    private String conteudo;

    /** Onde estudar o assunto (livro, capítulo, seção), em Markdown. */
    @Column(length = TEXTO_LONGO)
    private String referencias;

    // Muitas seções pertencem a uma aula: aqui fica a chave estrangeira aula_id
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "aula_id")
    private Aula aula;

    @OneToMany(mappedBy = "secao", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("ordem ASC")
    private List<Topico> topicos = new ArrayList<>();

    protected Secao() {
    }

    public Secao(Integer ordem, String titulo, String conteudo, String referencias) {
        this.ordem = ordem;
        this.titulo = titulo;
        this.conteudo = conteudo;
        this.referencias = referencias;
    }

    public void adicionarTopico(Topico topico) {
        topico.setSecao(this);
        topicos.add(topico);
    }

    public void atualizar(Integer ordem, String titulo, String conteudo, String referencias) {
        this.ordem = ordem;
        this.titulo = titulo;
        this.conteudo = conteudo;
        this.referencias = referencias;
    }

    void setAula(Aula aula) { this.aula = aula; }

    public Long getId() { return id; }
    public Integer getOrdem() { return ordem; }
    public String getTitulo() { return titulo; }
    public String getConteudo() { return conteudo; }
    public String getReferencias() { return referencias; }
    public Aula getAula() { return aula; }
    public List<Topico> getTopicos() { return topicos; }
}
