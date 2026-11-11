'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import type { Produto, ProdutoFormData } from '@/types';
import { 
  Header, 
  Sidebar, 
  SearchInput, 
  ProductList, 
  Loader, 
  Modal, 
  Button, 
  ProductForm, 
  ConfirmDialog, 
  Toast 
} from '@/components';
import { useSearch, useToast, useAuth } from '@/hooks';
import { fetchAutenticado, getAccessToken, getSessionVersion } from '@/contexts/AuthContext';
import { formatarData, formatarQuantidade, formatarPreco } from '@/utils';
import styles from './page.module.css';

export default function ConsultarProdutos() {
  const { usuario, carregando: restaurandoSessao, autenticado, erro: erroSessao, refreshUser } = useAuth();
  const ativo = useRef(false);
  const ciclo = useRef(0);
  const sequenciaLeitura = useRef(0);
  const [sessaoDados, setSessaoDados] = useState<number | null>(null);
  const [produtos, setProdutos] = useState<Produto[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [incluirInativos, setIncluirInativos] = useState(false);
  
  // UI States
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [produtoSelecionado, setProdutoSelecionado] = useState<Produto | null>(null);
  
  // Modais
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  
  const [acaoCarregando, setAcaoCarregando] = useState(false);
  const { toastState, mostrarToast, ocultarToast } = useToast();
  
  // Hook de busca
  const { termoBusca, setTermoBusca, produtosFiltrados } = useSearch(produtos);

  const eGerenteOuSuperior = usuario && (usuario.role === 'ADMIN' || usuario.role === 'GERENTE');
  const eFuncionarioOuSuperior = usuario && (usuario.role === 'ADMIN' || usuario.role === 'GERENTE' || usuario.role === 'FUNCIONARIO');

  useEffect(() => {
    ativo.current = autenticado && !restaurandoSessao;
    if (!autenticado) {
      // Sincronizar o estado local com o encerramento externo da sessão.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setProdutos([]);
      setProdutoSelecionado(null);
      setIsDetailsOpen(false);
      setIsEditOpen(false);
      setIsDeleteOpen(false);
      setAcaoCarregando(false);
      ocultarToast();
    }
    return () => { ativo.current = false; ciclo.current += 1; };
  }, [autenticado, restaurandoSessao, usuario?.id, ocultarToast]);

  const operacaoAtual = useCallback(() => {
    const versao = getSessionVersion();
    const geracao = ciclo.current;
    return () => ativo.current && !!getAccessToken() && versao === getSessionVersion() && geracao === ciclo.current;
  }, []);

  const carregarProdutos = useCallback(async () => {
    const atual = operacaoAtual();
    if (!atual()) return;
    const sequencia = ++sequenciaLeitura.current;
    const vigente = () => atual() && sequencia === sequenciaLeitura.current;
    try {
      setCarregando(true);
      setErro(null);
      const url = incluirInativos && eGerenteOuSuperior ? '/api/produtos?incluirInativos=true' : '/api/produtos';
      const resposta = await fetchAutenticado(url);
      const json = await resposta.json();
      if (!vigente()) return;
      if (resposta.ok && json.success && Array.isArray(json.data)) {
        setProdutos(json.data);
      } else {
        setErro(resposta.status === 401 ? 'Sessão encerrada. Entre novamente.' : resposta.status === 403 ? 'Você não tem permissão para consultar estes produtos.' : json.message || 'Erro ao carregar os produtos.');
      }
      setSessaoDados(getSessionVersion());
    } catch {
      if (vigente()) {
        setErro('Erro ao se conectar ao servidor ou interpretar a resposta.');
        setSessaoDados(getSessionVersion());
      }
    } finally {
      if (vigente()) setCarregando(false);
    }
  }, [incluirInativos, eGerenteOuSuperior, operacaoAtual]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (!restaurandoSessao && autenticado) void carregarProdutos();
    return () => { sequenciaLeitura.current += 1; };
  }, [carregarProdutos, restaurandoSessao, autenticado, usuario?.id]);

  const handleSelecionarProduto = (produto: Produto) => {
    setProdutoSelecionado(produto);
    setIsDetailsOpen(true);
  };

  const handleEditarClique = () => {
    setIsDetailsOpen(false);
    setIsEditOpen(true);
  };

  const handleExcluirClique = () => {
    setIsDetailsOpen(false);
    setIsDeleteOpen(true);
  };

  const handleSalvarEdicao = async (dadosForm: ProdutoFormData) => {
    const atual = operacaoAtual();
    if (!produtoSelecionado || !atual()) return;
    setAcaoCarregando(true);
    try {
      const resposta = await fetchAutenticado(`/api/produtos/${produtoSelecionado.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(dadosForm),
      });
      const json = await resposta.json();
      if (!atual()) return;
      if (resposta.ok && json.success) {
        mostrarToast(json.message, 'sucesso');
        setIsEditOpen(false);
        setProdutoSelecionado(null);
        await carregarProdutos();
      } else {
        mostrarToast(json.message, 'erro');
      }
    } catch {
      if (atual()) mostrarToast('Falha na conexão com o servidor.', 'erro');
    } finally {
      if (atual()) setAcaoCarregando(false);
    }
  };

  const handleConfirmarExclusao = async () => {
    const atual = operacaoAtual();
    if (!produtoSelecionado || !atual()) return;
    setAcaoCarregando(true);
    try {
      const resposta = await fetchAutenticado(`/api/produtos/${produtoSelecionado.id}`, {
        method: 'DELETE',
      });
      const json = await resposta.json();
      if (!atual()) return;
      if (resposta.ok && json.success) {
        mostrarToast(json.message, 'sucesso');
        setIsDeleteOpen(false);
        setProdutoSelecionado(null);
        await carregarProdutos();
      } else {
        mostrarToast(json.message, 'erro');
      }
    } catch {
      if (atual()) mostrarToast('Falha na conexão com o servidor.', 'erro');
    } finally {
      if (atual()) setAcaoCarregando(false);
    }
  };

  const handleReativarProduto = async () => {
    const atual = operacaoAtual();
    if (!produtoSelecionado || !atual()) return;
    setAcaoCarregando(true);
    try {
      const resposta = await fetchAutenticado(`/api/produtos/${produtoSelecionado.id}/reativar`, {
        method: 'PATCH',
      });
      const json = await resposta.json();
      if (!atual()) return;
      if (resposta.ok && json.success) {
        mostrarToast(json.message, 'sucesso');
        setIsDetailsOpen(false);
        setProdutoSelecionado(null);
        await carregarProdutos();
      } else {
        mostrarToast(json.message, 'erro');
      }
    } catch {
      if (atual()) mostrarToast('Falha na conexão com o servidor.', 'erro');
    } finally {
      if (atual()) setAcaoCarregando(false);
    }
  };

  if (restaurandoSessao) return <Loader />;
  if (!autenticado) return <div role="alert"><p>{erroSessao || 'Sessão encerrada. Entre novamente.'}</p><a href="/login">Ir para o login</a>{erroSessao && <Button onClick={() => { void refreshUser(); }}>Tentar novamente</Button>}</div>;
  const dadosDaSessaoAtual = sessaoDados === getSessionVersion();

  return (
    <div className={styles.layout}>
      <Sidebar itemAtivo="consulta" aberto={isSidebarOpen} onFechar={() => setIsSidebarOpen(false)} />
      <div className={styles.conteudoPrincipal}>
        <Header titulo="Consultar Produtos" onMenuClique={() => setIsSidebarOpen(true)} />
        <main className={styles.main}>
          <div className={styles.painelTop}>
            <div className={styles.painelBusca}>
              <SearchInput valor={termoBusca} onChange={setTermoBusca} />
            </div>

            {eGerenteOuSuperior && (
              <label className={styles.toggleInativos}>
                <input
                  type="checkbox"
                  className={styles.toggleInput}
                  checked={incluirInativos}
                  onChange={(e) => setIncluirInativos(e.target.checked)}
                />
                Exibir produtos inativos
              </label>
            )}
          </div>

          {carregando || !dadosDaSessaoAtual ? (
            <Loader />
          ) : erro ? (
            <div className={styles.erroContainer} role="alert">
              <p className={styles.erroTexto}>{erro}</p>
            </div>
          ) : (
            <ProductList produtos={produtosFiltrados} onSelecionar={handleSelecionarProduto} />
          )}
        </main>
      </div>

      {/* Modal de Detalhes do Produto */}
      <Modal
        aberto={isDetailsOpen && dadosDaSessaoAtual}
        onFechar={() => setIsDetailsOpen(false)}
        titulo="Detalhes do Produto"
      >
        {produtoSelecionado && (
          <div className={styles.modalDetalhes}>
            <div className={styles.detalhesGrid}>
              <div className={styles.detalheItem}>
                <span className={styles.detalheLabel}>Status:</span>
                <div>
                  <span className={produtoSelecionado.status === 'INATIVO' ? styles.badgeInativo : styles.badgeAtivo}>
                    {produtoSelecionado.status || 'ATIVO'}
                  </span>
                </div>
              </div>
              <div className={styles.detalheItem}>
                <span className={styles.detalheLabel}>Nome do Produto:</span>
                <strong className={styles.detalheValor}>{produtoSelecionado.nome}</strong>
              </div>
              {produtoSelecionado.descricao && (
                <div className={styles.detalheItem}>
                  <span className={styles.detalheLabel}>Descrição:</span>
                  <p className={styles.detalheValor}>{produtoSelecionado.descricao}</p>
                </div>
              )}
              {produtoSelecionado.preco !== undefined && (
                <div className={styles.detalheItem}>
                  <span className={styles.detalheLabel}>Preço Unitário:</span>
                  <strong className={styles.detalheValor}>{formatarPreco(produtoSelecionado.preco)}</strong>
                </div>
              )}
              <div className={styles.detalheItem}>
                <span className={styles.detalheLabel}>Quantidade em Estoque:</span>
                <strong className={styles.detalheValorQtd}>{formatarQuantidade(produtoSelecionado.quantidade)} unidades</strong>
              </div>
              <div className={styles.detalhesLocalizacao}>
                <div className={styles.detalheItem}>
                  <span className={styles.detalheLabel}>Local/Setor:</span>
                  <span className={styles.detalheValor}>{produtoSelecionado.local}</span>
                </div>
                <div className={styles.detalheItem}>
                  <span className={styles.detalheLabel}>Corredor:</span>
                  <span className={styles.detalheValor}>{produtoSelecionado.corredor}</span>
                </div>
                <div className={styles.detalheItem}>
                  <span className={styles.detalheLabel}>Gaveta:</span>
                  <span className={styles.detalheValor}>{produtoSelecionado.gaveta}</span>
                </div>
              </div>
              {produtoSelecionado.observacao && (
                <div className={styles.detalheItem}>
                  <span className={styles.detalheLabel}>Observação:</span>
                  <p className={styles.detalheValorObs}>{produtoSelecionado.observacao}</p>
                </div>
              )}
              <div className={styles.detalhesDatas}>
                <div className={styles.detalheItem}>
                  <span className={styles.detalheLabel}>Cadastrado em:</span>
                  <span className={styles.detalheValorData}>{formatarData(produtoSelecionado.criadoEm)}</span>
                </div>
                <div className={styles.detalheItem}>
                  <span className={styles.detalheLabel}>Última atualização:</span>
                  <span className={styles.detalheValorData}>{formatarData(produtoSelecionado.atualizadoEm)}</span>
                </div>
              </div>
            </div>
            
            <div className={styles.modalAcoes}>
              <Button variante="secundario" onClick={() => setIsDetailsOpen(false)}>
                Fechar
              </Button>
              <div className={styles.grupoAcoesApropriadas}>
                {produtoSelecionado.status === 'INATIVO' ? (
                  eGerenteOuSuperior && (
                    <Button variante="primario" onClick={handleReativarProduto} loading={acaoCarregando}>
                      Reativar Produto
                    </Button>
                  )
                ) : (
                  <>
                    {eGerenteOuSuperior && (
                      <Button variante="perigo" onClick={handleExcluirClique} disabled={acaoCarregando}>
                        Desativar
                      </Button>
                    )}
                    {eFuncionarioOuSuperior && (
                      <Button variante="primario" onClick={handleEditarClique} disabled={acaoCarregando}>
                        Editar
                      </Button>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Modal de Edição */}
      <Modal
        aberto={isEditOpen && dadosDaSessaoAtual}
        onFechar={() => !acaoCarregando && setIsEditOpen(false)}
        titulo="Editar Produto"
      >
        {produtoSelecionado && (
          <ProductForm
            dadosIniciais={produtoSelecionado}
            onSubmit={handleSalvarEdicao}
            onCancelar={() => setIsEditOpen(false)}
            carregando={acaoCarregando}
          />
        )}
      </Modal>

      {/* Modal de Desativação */}
      <ConfirmDialog
        aberto={isDeleteOpen && dadosDaSessaoAtual}
        titulo="Confirmar Desativação"
        mensagem={produtoSelecionado ? `Tem certeza de que deseja desativar o produto "${produtoSelecionado.nome}" do estoque?` : ''}
        onConfirmar={handleConfirmarExclusao}
        onCancelar={() => setIsDeleteOpen(false)}
      />

      <Toast
        mensagem={toastState.mensagem}
        tipo={toastState.tipo}
        visivel={toastState.visivel && dadosDaSessaoAtual}
        onFechar={ocultarToast}
      />
    </div>
  );
}

