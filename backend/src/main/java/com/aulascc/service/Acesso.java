package com.aulascc.service;

import com.aulascc.entity.Aula;
import com.aulascc.entity.Usuario;
import com.aulascc.exception.AcessoNegadoException;
import com.aulascc.exception.DadosInvalidosException;
import com.aulascc.exception.RecursoNaoEncontradoException;
import com.aulascc.repository.UsuarioRepository;
import com.aulascc.seguranca.UsuarioLogado;
import org.springframework.stereotype.Service;

/**
 * Regras de QUEM pode fazer O QUÊ:
 *  - ALUNO: vê e avalia só as próprias aulas;
 *  - TUTOR: vê as aulas e o painel de qualquer aluno, cria/edita/apaga aulas. Não avalia no lugar do aluno.
 */
@Service
public class Acesso {

    private final UsuarioLogado usuarioLogado;
    private final UsuarioRepository usuarioRepository;

    public Acesso(UsuarioLogado usuarioLogado, UsuarioRepository usuarioRepository) {
        this.usuarioLogado = usuarioLogado;
        this.usuarioRepository = usuarioRepository;
    }

    public Usuario eu() {
        return usuarioLogado.atual();
    }

    public Usuario exigirTutor() {
        Usuario eu = eu();
        if (!eu.isTutor()) {
            throw new AcessoNegadoException("Só o tutor pode fazer isso.");
        }
        return eu;
    }

    /** De qual aluno são as aulas desta requisição. Aluno: sempre ele mesmo. Tutor: o aluno escolhido (alunoId). */
    public Usuario alunoAlvo(Long alunoId) {
        Usuario eu = eu();
        if (!eu.isTutor()) {
            if (alunoId != null && !alunoId.equals(eu.getId())) {
                throw new AcessoNegadoException("Você só pode ver as suas aulas.");
            }
            return eu;
        }
        if (alunoId == null) {
            throw new DadosInvalidosException("Escolha o aluno.");
        }
        return usuarioRepository.findById(alunoId)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Aluno " + alunoId + " não encontrado."));
    }

    /** A aula de outro aluno responde "não encontrada" (não revelamos que ela existe). */
    public void exigirVer(Aula aula) {
        Usuario eu = eu();
        if (!eu.isTutor() && !ehDono(eu, aula)) {
            throw new RecursoNaoEncontradoException("Aula " + aula.getId() + " não encontrada.");
        }
    }

    /** Só o próprio aluno marca as estrelas da aula dele. */
    public void exigirSerOAluno(Aula aula) {
        Usuario eu = eu();
        if (!ehDono(eu, aula)) {
            if (eu.isTutor()) {
                throw new AcessoNegadoException("Só o aluno avalia o próprio entendimento.");
            }
            throw new RecursoNaoEncontradoException("Aula " + aula.getId() + " não encontrada.");
        }
    }

    private static boolean ehDono(Usuario eu, Aula aula) {
        return aula.getAluno() != null && aula.getAluno().getId().equals(eu.getId());
    }
}
