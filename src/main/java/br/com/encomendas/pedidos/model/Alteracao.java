package br.com.encomendas.pedidos.model;

import java.time.LocalDateTime;

import br.com.encomendas.pedidos.model.enums.RespostaProducao;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Getter
@Setter
@NoArgsConstructor
public class Alteracao {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "pedido_id")
    private Pedido pedido;

    @Column(nullable = false, length = 200)
    private String descricao;

    @Column(length = 500)
    private String valorAntes;

    @Column(length = 500)
    private String valorDepois;

    @Column(nullable = false)
    private boolean afetaProducao;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "feita_por_id")
    private Funcionario feitaPor;

    @Column(nullable = false)
    private LocalDateTime feitaEm = LocalDateTime.now();

    @Enumerated(EnumType.STRING)
    @Column(length = 20)
    private RespostaProducao respostaProducao;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "respondida_por_id")
    private Funcionario respondidaPor;

    private LocalDateTime respondidaEm;

    public boolean estaPendente() {
        return respostaProducao == RespostaProducao.PENDENTE;
    }
}