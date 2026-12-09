
package br.com.encomendas.pedidos.service;

import java.math.BigDecimal;
import java.text.NumberFormat;
import java.util.Locale;

public final class Formatacao {

    private Formatacao() {
    }

    // Formata valores monetários no padrão brasileiro (R$).
    public static String dinheiro(BigDecimal valor) {
        return NumberFormat.getCurrencyInstance(Locale.of("pt", "BR")).format(valor);
    }

    // Retorna null quando o texto está vazio; caso contrário, remove espaços extras.
    public static String textoOuNulo(String texto) {
        if (texto == null || texto.isBlank()) {
            return null;
        }
        return texto.trim();
    }

    // Limita o tamanho do texto sem alterar valores que já estão dentro do limite.
    public static String cortar(String texto, int limite) {
        if (texto == null || texto.length() <= limite) {
            return texto;
        }
        return texto.substring(0, limite);
    }
}
