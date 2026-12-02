package br.com.encomendas.pedidos.dto;

import br.com.encomendas.pedidos.model.Endereco;
import jakarta.validation.constraints.Size;

public record EnderecoDto(
        @Size(max = 9, message = "O CEP pode ter no máximo 9 caracteres.") String cep,
        @Size(max = 150, message = "A rua pode ter no máximo 150 caracteres.") String rua,
        @Size(max = 10, message = "O número pode ter no máximo 10 caracteres.") String numero,
        @Size(max = 80, message = "O complemento pode ter no máximo 80 caracteres.") String complemento,
        @Size(max = 80, message = "O bairro pode ter no máximo 80 caracteres.") String bairro,
        @Size(max = 80, message = "A cidade pode ter no máximo 80 caracteres.") String cidade,
        @Size(max = 2, message = "A UF deve ter 2 letras.") String uf) {

    public static EnderecoDto de(Endereco endereco) {
        if (endereco == null) {
            return null;
        }
        return new EnderecoDto(
                endereco.getCep(), endereco.getRua(), endereco.getNumero(), endereco.getComplemento(),
                endereco.getBairro(), endereco.getCidade(), endereco.getUf());
    }

    public Endereco paraEntidade() {
        Endereco endereco = new Endereco();
        endereco.setCep(cep);
        endereco.setRua(rua);
        endereco.setNumero(numero);
        endereco.setComplemento(complemento);
        endereco.setBairro(bairro);
        endereco.setCidade(cidade);
        endereco.setUf(uf == null ? null : uf.toUpperCase());
        return endereco;
    }
}