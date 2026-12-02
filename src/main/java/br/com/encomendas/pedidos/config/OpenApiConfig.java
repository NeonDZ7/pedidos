package br.com.encomendas.pedidos.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;

@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI apiPedidos() {
        return new OpenAPI().info(new Info()
                .title("Gestão de pedidos sob encomenda")
                .version("1.0")
                .description("API do sistema de gestão de pedidos. As ações de escrita usam o cabeçalho "
                        + "X-Funcionario-Id (quem está usando) e, nas ações do proprietário, "
                        + "o cabeçalho X-Senha-Proprietario."));
    }
}