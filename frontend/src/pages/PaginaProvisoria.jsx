function PaginaProvisoria({ titulo, descricao }) {
  return (
    <div className="page-heading">
      <div>
        <span className="eyebrow">GESTÃO DE ENCOMENDAS</span>
        <h1>{titulo}</h1>
        <p>{descricao}</p>
      </div>
    </div>
  );
}

export default PaginaProvisoria;
