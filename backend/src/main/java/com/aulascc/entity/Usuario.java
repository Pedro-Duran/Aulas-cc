package com.aulascc.entity;

import jakarta.persistence.*;

import java.time.LocalDateTime;

/**
 * Quem usa a plataforma. Entra pelo Google ou pelo GitHub (OAuth2): não guardamos senha nenhuma.
 *
 * provedor + idNoProvedor identificam a conta ("google" + "1098...", "github" + "5839...").
 * Um usuário pode ser criado ANTES do primeiro login só com o e-mail (o tutor cadastra o aluno);
 * no primeiro login com esse e-mail verificado, a conta do Google/GitHub é ligada a ele.
 */
@Entity
@Table(name = "usuario", uniqueConstraints = @UniqueConstraint(columnNames = {"provedor", "id_no_provedor"}))
public class Usuario {

    public enum Papel { TUTOR, ALUNO }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(length = 20)
    private String provedor;

    @Column(name = "id_no_provedor", length = 100)
    private String idNoProvedor;

    @Column(unique = true, length = 254)
    private String email;

    @Column(length = 150)
    private String nome;

    @Column(length = 500)
    private String fotoUrl;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 10)
    private Papel papel;

    @Column(nullable = false)
    private LocalDateTime criadoEm;

    private LocalDateTime ultimoLogin;

    protected Usuario() {
    }

    /** Usuário cadastrado só pelo e-mail, esperando o primeiro login. */
    public static Usuario preCadastrado(String email, String nome) {
        Usuario u = new Usuario();
        u.email = email;
        u.nome = nome;
        u.papel = Papel.ALUNO;
        u.criadoEm = LocalDateTime.now();
        return u;
    }

    /** Usuário criado no próprio login. */
    public static Usuario doLogin(String provedor, String idNoProvedor, String email) {
        Usuario u = new Usuario();
        u.provedor = provedor;
        u.idNoProvedor = idNoProvedor;
        u.email = email;
        u.papel = Papel.ALUNO;
        u.criadoEm = LocalDateTime.now();
        return u;
    }

    /** Liga a conta do Google/GitHub a um usuário pré-cadastrado. */
    public void vincularConta(String provedor, String idNoProvedor) {
        this.provedor = provedor;
        this.idNoProvedor = idNoProvedor;
    }

    /** A cada login, atualiza o que o provedor informou. */
    public void registrarLogin(String nome, String fotoUrl, String email, Papel papel) {
        if (nome != null && !nome.isBlank()) this.nome = nome;
        this.fotoUrl = fotoUrl;
        if (email != null) this.email = email;
        this.papel = papel;
        this.ultimoLogin = LocalDateTime.now();
    }

    public boolean isTutor() { return papel == Papel.TUTOR; }

    public Long getId() { return id; }
    public String getProvedor() { return provedor; }
    public String getIdNoProvedor() { return idNoProvedor; }
    public String getEmail() { return email; }
    public String getNome() { return nome; }
    public String getFotoUrl() { return fotoUrl; }
    public Papel getPapel() { return papel; }
    public LocalDateTime getCriadoEm() { return criadoEm; }
    public LocalDateTime getUltimoLogin() { return ultimoLogin; }
}
