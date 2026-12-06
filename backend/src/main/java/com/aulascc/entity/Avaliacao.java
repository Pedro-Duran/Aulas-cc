package com.aulascc.entity;

import jakarta.persistence.*;

import java.time.LocalDateTime;

/** Uma marcação do termômetro: de 0 a 5 estrelas para um tópico, num momento. */
@Entity
@Table(name = "avaliacao")
public class Avaliacao {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Integer estrelas;

    @Column(length = 500)
    private String comentario;

    @Column(nullable = false)
    private LocalDateTime criadoEm;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "topico_id")
    private Topico topico;

    protected Avaliacao() {
    }

    public Avaliacao(Topico topico, Integer estrelas, String comentario) {
        this.topico = topico;
        this.estrelas = estrelas;
        this.comentario = comentario;
        this.criadoEm = LocalDateTime.now();
    }

    public void alterarComentario(String comentario) {
        this.comentario = comentario;
    }

    public Long getId() { return id; }
    public Integer getEstrelas() { return estrelas; }
    public String getComentario() { return comentario; }
    public LocalDateTime getCriadoEm() { return criadoEm; }
    public Topico getTopico() { return topico; }
}
