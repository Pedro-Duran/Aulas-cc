package com.aulascc.entity;

import jakarta.persistence.*;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

/**
 * ENTITY: uma classe Java que espelha uma tabela do banco.
 * Cada objeto Aula = uma linha da tabela "aula".
 */
@Entity
@Table(name = "aula")
public class Aula {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private Integer numero;

    @Column(nullable = false, length = 150)
    private String titulo;

    private LocalDate data;

    @Column(length = 1000)
    private String resumo;

    // Uma aula tem várias seções. Apagar a aula apaga as seções (cascade).
    @OneToMany(mappedBy = "aula", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("ordem ASC")
    private List<Secao> secoes = new ArrayList<>();

    /** Construtor vazio exigido pelo JPA. Protegido: o resto do código usa o outro. */
    protected Aula() {
    }

    public Aula(Integer numero, String titulo, LocalDate data, String resumo) {
        this.numero = numero;
        this.titulo = titulo;
        this.data = data;
        this.resumo = resumo;
    }

    /** Mantém os dois lados da relação coerentes (aula conhece a seção e a seção conhece a aula). */
    public void adicionarSecao(Secao secao) {
        secao.setAula(this);
        secoes.add(secao);
    }

    public void atualizar(Integer numero, String titulo, LocalDate data, String resumo) {
        this.numero = numero;
        this.titulo = titulo;
        this.data = data;
        this.resumo = resumo;
    }

    public Long getId() { return id; }
    public Integer getNumero() { return numero; }
    public String getTitulo() { return titulo; }
    public LocalDate getData() { return data; }
    public String getResumo() { return resumo; }
    public List<Secao> getSecoes() { return secoes; }
}
