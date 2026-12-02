package br.com.encomendas.pedidos.exception;

import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.Map;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.MissingRequestHeaderException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;

@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(RecursoNaoEncontradoException.class)
    public ProblemDetail tratarNaoEncontrado(RecursoNaoEncontradoException ex) {
        return criar(HttpStatus.NOT_FOUND, "Não encontrado", ex.getMessage());
    }

    @ExceptionHandler(CapacidadeExcedidaException.class)
    public ProblemDetail tratarCapacidade(CapacidadeExcedidaException ex) {
        ProblemDetail problema = criar(HttpStatus.CONFLICT, "Limite de entregas do dia", ex.getMessage());
        LocalDate proximo = ex.getProximoDiaLivre();
        problema.setProperty("proximoDiaLivre", proximo == null ? null : proximo.toString());
        return problema;
    }

    @ExceptionHandler(RegraNegocioException.class)
    public ProblemDetail tratarRegraNegocio(RegraNegocioException ex) {
        return criar(HttpStatus.UNPROCESSABLE_ENTITY, "Regra de negócio", ex.getMessage());
    }

    @ExceptionHandler(AcessoNegadoException.class)
    public ProblemDetail tratarAcessoNegado(AcessoNegadoException ex) {
        return criar(HttpStatus.FORBIDDEN, "Acesso negado", ex.getMessage());
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ProblemDetail tratarValidacao(MethodArgumentNotValidException ex) {
        Map<String, String> erros = new LinkedHashMap<>();
        for (FieldError erro : ex.getBindingResult().getFieldErrors()) {
            erros.putIfAbsent(erro.getField(), erro.getDefaultMessage());
        }
        ProblemDetail problema = criar(HttpStatus.BAD_REQUEST, "Dados inválidos",
                "Há campos inválidos na requisição.");
        problema.setProperty("erros", erros);
        return problema;
    }

    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ProblemDetail tratarCorpoInvalido(HttpMessageNotReadableException ex) {
        return criar(HttpStatus.BAD_REQUEST, "Requisição inválida",
                "O corpo da requisição está inválido. Confira os campos e os valores das opções.");
    }

    @ExceptionHandler(MissingRequestHeaderException.class)
    public ProblemDetail tratarCabecalhoAusente(MissingRequestHeaderException ex) {
        return criar(HttpStatus.BAD_REQUEST, "Cabeçalho ausente",
                "O cabeçalho " + ex.getHeaderName() + " é obrigatório.");
    }

    @ExceptionHandler(MethodArgumentTypeMismatchException.class)
    public ProblemDetail tratarTipoInvalido(MethodArgumentTypeMismatchException ex) {
        return criar(HttpStatus.BAD_REQUEST, "Parâmetro inválido",
                "O valor informado para '" + ex.getName() + "' é inválido.");
    }

    @ExceptionHandler(DataIntegrityViolationException.class)
    public ProblemDetail tratarIntegridade(DataIntegrityViolationException ex) {
        return criar(HttpStatus.CONFLICT, "Conflito de dados",
                "Já existe um registro com esses dados ou a operação viola uma regra de integridade.");
    }

    private ProblemDetail criar(HttpStatus status, String titulo, String detalhe) {
        ProblemDetail problema = ProblemDetail.forStatusAndDetail(status, detalhe);
        problema.setTitle(titulo);
        return problema;
    }
}