package estudo;

import java.util.List;

public class CadastroInvalidoException extends RuntimeException {

    private final List<String> problemas;

    public CadastroInvalidoException(List<String> problemas) {
        super("Cadastro recusado:\n  - " + String.join("\n  - ", problemas));
        this.problemas = List.copyOf(problemas);
    }

    public List<String> problemas() { return problemas; }
}
