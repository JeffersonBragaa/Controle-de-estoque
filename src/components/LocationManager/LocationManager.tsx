import React, { useState, useEffect, useCallback, useRef } from 'react';
import type { Local, Corredor, Gaveta } from '@/types';
import Input from '../Input';
import Select from '../Select';
import type { SelectOption } from '../Select';
import Button from '../Button';
import Modal from '../Modal';
import ConfirmDialog from '../ConfirmDialog';
import styles from './LocationManager.module.css';
import { useAuth } from '@/hooks/useAuth';
import { fetchAutenticado, getAccessToken, getSessionVersion } from '@/contexts/AuthContext';

export interface LocationManagerProps {
  onToast: (mensagem: string, tipo: 'sucesso' | 'erro') => void;
}

type AbaAtiva = 'locais' | 'corredores' | 'gavetas';

const LocationManager: React.FC<LocationManagerProps> = ({ onToast }) => {
  const { carregando: restaurandoSessao, autenticado, erro: erroSessao, refreshUser } = useAuth();
  const [errosLeitura, setErrosLeitura] = useState<Record<string, string>>({});
  const [leiturasPendentes, setLeiturasPendentes] = useState<Record<string, boolean>>({});
  const sequencias = useRef<Record<string, number>>({});
  const ativo = useRef(false);
  const ciclo = useRef(0);
  const [corredoresFormulario, setCorredoresFormulario] = useState<Corredor[]>([]);
  const [abaAtiva, setAbaAtiva] = useState<AbaAtiva>('locais');

  // Dados
  const [locais, setLocais] = useState<Local[]>([]);
  const [corredores, setCorredores] = useState<Corredor[]>([]);
  const [gavetas, setGavetas] = useState<Gaveta[]>([]);

  // Filtros para corredores e gavetas
  const [filtroLocalCorredores, setFiltroLocalCorredores] = useState('');
  const [filtroLocalGavetas, setFiltroLocalGavetas] = useState('');
  const [filtroCorredorGavetas, setFiltroCorredorGavetas] = useState('');
  const [corredoresDoLocalGavetas, setCorredoresDoLocalGavetas] = useState<Corredor[]>([]);

  // Modais
  const [modalCadastroAberto, setModalCadastroAberto] = useState(false);
  const [modalEdicaoAberto, setModalEdicaoAberto] = useState(false);
  const [modalExclusaoAberto, setModalExclusaoAberto] = useState(false);

  // Formulário
  const [formNome, setFormNome] = useState('');
  const [formLocalId, setFormLocalId] = useState('');
  const [formCorredorId, setFormCorredorId] = useState('');
  const [formErro, setFormErro] = useState('');

  // Item selecionado para edição/exclusão
  const [itemSelecionado, setItemSelecionado] = useState<Local | Corredor | Gaveta | null>(null);

  const [carregando, setCarregando] = useState(false);

  // ============================================================
  // Carregamento de dados
  // ============================================================

  useEffect(() => {
    ativo.current = autenticado && !restaurandoSessao;
    return () => { ativo.current = false; ciclo.current += 1; };
  }, [autenticado, restaurandoSessao]);

  const consultar = useCallback(async <T,>(chave: string, url: string, atualizar: (dados: T[]) => void) => {
    if (!ativo.current || !getAccessToken()) return;
    const versao = getSessionVersion();
    const cicloAtual = ciclo.current;
    const sequencia = (sequencias.current[chave] || 0) + 1;
    sequencias.current[chave] = sequencia;
    const atual = () => ativo.current && !!getAccessToken() && versao === getSessionVersion() && cicloAtual === ciclo.current && sequencias.current[chave] === sequencia;
    setLeiturasPendentes((estado) => ({ ...estado, [chave]: true }));
    setErrosLeitura((estado) => ({ ...estado, [chave]: '' }));
    try {
      const resposta = await fetchAutenticado(url);
      const json = await resposta.json();
      if (!atual()) return;
      if (!resposta.ok || !json.success) {
        throw new Error(resposta.status === 401 ? 'Sessão encerrada. Entre novamente.' : resposta.status === 403 ? 'Você não tem permissão para consultar estes dados.' : json.message || 'Erro ao carregar dados.');
      }
      atualizar(json.data || []);
    } catch (erro) {
      if (atual()) setErrosLeitura((estado) => ({ ...estado, [chave]: erro instanceof TypeError ? 'Falha na conexão com o servidor.' : erro instanceof Error ? erro.message : 'Erro ao carregar dados.' }));
    } finally {
      if (atual()) setLeiturasPendentes((estado) => ({ ...estado, [chave]: false }));
    }
  }, []);

  const carregarLocais = useCallback(() => consultar<Local>('locais', '/api/locais', setLocais), [consultar]);
  const carregarCorredores = useCallback((localId?: string) => consultar<Corredor>('corredores', localId ? `/api/corredores?localId=${localId}` : '/api/corredores', setCorredores), [consultar]);
  const carregarGavetas = useCallback((corredorId?: string) => consultar<Gaveta>('gavetas', corredorId ? `/api/gavetas?corredorId=${corredorId}` : '/api/gavetas', setGavetas), [consultar]);
  const carregarCorredoresDoLocalGavetas = useCallback((localId: string) => consultar<Corredor>('filtroCorredores', `/api/corredores?localId=${localId}`, setCorredoresDoLocalGavetas), [consultar]);
  const carregarCorredoresFormulario = (localId: string) => {
    setCorredoresFormulario([]);
    sequencias.current.formulario = (sequencias.current.formulario || 0) + 1;
    if (localId) void consultar<Corredor>('formulario', `/api/corredores?localId=${localId}`, setCorredoresFormulario);
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (!restaurandoSessao && autenticado) void carregarLocais();
  }, [restaurandoSessao, autenticado, carregarLocais]);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (!restaurandoSessao && autenticado && abaAtiva === 'corredores') void carregarCorredores(filtroLocalCorredores || undefined);
  }, [restaurandoSessao, autenticado, abaAtiva, filtroLocalCorredores, carregarCorredores]);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (!restaurandoSessao && autenticado && abaAtiva === 'gavetas') void carregarGavetas(filtroCorredorGavetas || undefined);
  }, [restaurandoSessao, autenticado, abaAtiva, filtroCorredorGavetas, carregarGavetas]);
  useEffect(() => {
    if (!restaurandoSessao && autenticado && abaAtiva === 'gavetas' && filtroLocalGavetas) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      void carregarCorredoresDoLocalGavetas(filtroLocalGavetas);
    } else {
      sequencias.current.filtroCorredores = (sequencias.current.filtroCorredores || 0) + 1;
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setCorredoresDoLocalGavetas([]);
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setFiltroCorredorGavetas('');
    }
  }, [restaurandoSessao, autenticado, abaAtiva, filtroLocalGavetas, carregarCorredoresDoLocalGavetas]);

  const operacaoAtual = () => {
    const versao = getSessionVersion();
    const cicloAtual = ciclo.current;
    return () => ativo.current && !!getAccessToken() && versao === getSessionVersion() && cicloAtual === ciclo.current;
  };

  const requisitar = async (url: string, options: RequestInit) => {
    const atual = operacaoAtual();
    if (!atual()) throw new Error('Operação de sessão cancelada.');
    const resposta = await fetchAutenticado(url, options);
    const json = await resposta.json();
    if (!atual()) throw new Error('Operação de sessão cancelada.');
    if (!resposta.ok || !json.success) throw new Error(resposta.status === 401 ? 'Sessão encerrada. Entre novamente.' : resposta.status === 403 ? 'Você não tem permissão para esta operação.' : json.message || 'Não foi possível concluir a operação.');
    return json;
  };

  // ============================================================
  // Helpers
  // ============================================================

  const getNomeLocal = (localId: string): string => {
    const local = locais.find((l) => l.id === localId);
    return local ? local.nome : '—';
  };

  const getNomeCorredor = (corredorId: string): string => {
    const corredor = corredores.find((c) => c.id === corredorId);
    return corredor ? corredor.nome : '—';
  };

  const locaisOptions: SelectOption[] = locais.map((l) => ({ value: l.id, label: l.nome }));

  const corredoresOptions: SelectOption[] = corredoresFormulario.map((c) => ({ value: c.id, label: c.nome }));

  const corredoresDoLocalGavetasOptions: SelectOption[] = corredoresDoLocalGavetas.map((c) => ({
    value: c.id,
    label: c.nome,
  }));

  // ============================================================
  // Abrir modais
  // ============================================================

  const abrirCadastro = () => {
    setFormNome('');
    setFormLocalId('');
    setFormCorredorId('');
    setFormErro('');
    carregarCorredoresFormulario('');
    setModalCadastroAberto(true);
  };

  const abrirEdicao = (item: Local | Corredor | Gaveta) => {
    setItemSelecionado(item);
    setFormNome(item.nome);
    setFormLocalId('localId' in item ? item.localId : '');
    setFormCorredorId('corredorId' in item ? item.corredorId : '');
    setFormErro('');
    if ('localId' in item) carregarCorredoresFormulario(item.localId);
    setModalEdicaoAberto(true);
  };

  const abrirExclusao = (item: Local | Corredor | Gaveta) => {
    setItemSelecionado(item);
    setModalExclusaoAberto(true);
  };

  // ============================================================
  // Ações CRUD
  // ============================================================

  const handleCadastrar = async () => {
    const atual = operacaoAtual();
    if (!atual()) return;
    if (!formNome.trim()) {
      setFormErro('O nome é obrigatório.');
      return;
    }

    setCarregando(true);
    try {
      let url = '';
      let body: Record<string, string> = { nome: formNome.trim() };

      if (abaAtiva === 'locais') {
        url = '/api/locais';
      } else if (abaAtiva === 'corredores') {
        if (!formLocalId) {
          setFormErro('Selecione o local.');
          setCarregando(false);
          return;
        }
        url = '/api/corredores';
        body = { ...body, localId: formLocalId };
      } else {
        if (!formCorredorId) {
          setFormErro('Selecione o corredor.');
          setCarregando(false);
          return;
        }
        url = '/api/gavetas';
        body = { ...body, corredorId: formCorredorId };
      }

      const json = await requisitar(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      if (!atual()) return;
      if (json.success) {
        onToast(json.message, 'sucesso');
        setModalCadastroAberto(false);
        await recarregarAba();
      } else {
        setFormErro(json.message);
      }
    } catch (erro) {
      if (atual()) onToast(erro instanceof TypeError ? 'Falha na conexão com o servidor.' : erro instanceof Error ? erro.message : 'Não foi possível concluir a operação.', 'erro');
    } finally {
      if (atual()) setCarregando(false);
    }
  };

  const handleEditar = async () => {
    const atual = operacaoAtual();
    if (!atual()) return;
    if (!itemSelecionado) return;
    if (!formNome.trim()) {
      setFormErro('O nome é obrigatório.');
      return;
    }

    setCarregando(true);
    try {
      let url = '';
      let body: Record<string, string> = { nome: formNome.trim() };

      if (abaAtiva === 'locais') {
        url = `/api/locais/${itemSelecionado.id}`;
      } else if (abaAtiva === 'corredores') {
        if (!formLocalId) {
          setFormErro('Selecione o local.');
          setCarregando(false);
          return;
        }
        url = `/api/corredores/${itemSelecionado.id}`;
        body = { ...body, localId: formLocalId };
      } else {
        if (!formCorredorId) {
          setFormErro('Selecione o corredor.');
          setCarregando(false);
          return;
        }
        url = `/api/gavetas/${itemSelecionado.id}`;
        body = { ...body, corredorId: formCorredorId };
      }

      const json = await requisitar(url, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      if (!atual()) return;
      if (json.success) {
        onToast(json.message, 'sucesso');
        setModalEdicaoAberto(false);
        setItemSelecionado(null);
        await recarregarAba();
      } else {
        setFormErro(json.message);
      }
    } catch (erro) {
      if (atual()) onToast(erro instanceof TypeError ? 'Falha na conexão com o servidor.' : erro instanceof Error ? erro.message : 'Não foi possível concluir a operação.', 'erro');
    } finally {
      if (atual()) setCarregando(false);
    }
  };

  const handleExcluir = async () => {
    const atual = operacaoAtual();
    if (!atual()) return;
    if (!itemSelecionado) return;

    setCarregando(true);
    try {
      let url = '';

      if (abaAtiva === 'locais') {
        url = `/api/locais/${itemSelecionado.id}`;
      } else if (abaAtiva === 'corredores') {
        url = `/api/corredores/${itemSelecionado.id}`;
      } else {
        url = `/api/gavetas/${itemSelecionado.id}`;
      }

      const json = await requisitar(url, { method: 'DELETE' });

      if (!atual()) return;
      if (json.success) {
        onToast(json.message, 'sucesso');
        setModalExclusaoAberto(false);
        setItemSelecionado(null);
        await recarregarAba();
      } else {
        setModalExclusaoAberto(false);
        onToast(json.message, 'erro');
      }
    } catch (erro) {
      if (atual()) onToast(erro instanceof TypeError ? 'Falha na conexão com o servidor.' : erro instanceof Error ? erro.message : 'Não foi possível concluir a operação.', 'erro');
    } finally {
      if (atual()) setCarregando(false);
    }
  };

  const recarregarAba = async () => {
    if (abaAtiva === 'locais') {
      await carregarLocais();
    } else if (abaAtiva === 'corredores') {
      await carregarCorredores(filtroLocalCorredores || undefined);
    } else {
      await carregarGavetas(filtroCorredorGavetas || undefined);
    }
  };

  // ============================================================
  // Labels das abas
  // ============================================================

  const tituloAba = {
    locais: 'Locais/Setores',
    corredores: 'Corredores',
    gavetas: 'Gavetas/Prateleiras',
  };

  // ============================================================
  // Render
  // ============================================================

  if (restaurandoSessao) return <p role="status">Restaurando sessão...</p>;
  if (!autenticado) return <div role="alert"><p>{erroSessao || 'Sessão encerrada. Entre novamente.'}</p><a href="/login">Ir para o login</a>{erroSessao && <Button onClick={() => { void refreshUser(); }}>Tentar novamente</Button>}</div>;
  const erroLeitura = errosLeitura[abaAtiva] || errosLeitura.locais || (abaAtiva === 'gavetas' ? errosLeitura.filtroCorredores : '') || ((modalCadastroAberto || modalEdicaoAberto) ? errosLeitura.formulario : '');
  const lendo = leiturasPendentes[abaAtiva] !== false || (abaAtiva !== 'locais' && leiturasPendentes.locais !== false);

  return (
    <div className={styles.container}>
      {/* Abas */}
      <div className={styles.abas}>
        {(['locais', 'corredores', 'gavetas'] as AbaAtiva[]).map((aba) => (
          <button
            key={aba}
            type="button"
            className={`${styles.aba} ${abaAtiva === aba ? styles.abaAtiva : ''}`}
            onClick={() => setAbaAtiva(aba)}
          >
            {tituloAba[aba]}
          </button>
        ))}
      </div>

      {/* Cabeçalho com ação */}
      <div className={styles.cabecalhoLista}>
        <h2 className={styles.tituloSecao}>{tituloAba[abaAtiva]}</h2>
        <Button variante="primario" onClick={abrirCadastro}>
          + Novo
        </Button>
      </div>

      {/* Filtros para corredores */}
      {abaAtiva === 'corredores' && (
        <div className={styles.filtros}>
          <Select
            label="Filtrar por Local"
            name="filtroLocalCorredores"
            value={filtroLocalCorredores}
            onChange={(e) => setFiltroLocalCorredores(e.target.value)}
            options={locaisOptions}
            placeholder="Todos os locais"
          />
        </div>
      )}

      {/* Filtros para gavetas */}
      {abaAtiva === 'gavetas' && (
        <div className={styles.filtros}>
          <Select
            label="Filtrar por Local"
            name="filtroLocalGavetas"
            value={filtroLocalGavetas}
            onChange={(e) => {
              setFiltroLocalGavetas(e.target.value);
              setFiltroCorredorGavetas('');
            }}
            options={locaisOptions}
            placeholder="Todos os locais"
          />
          <Select
            label="Filtrar por Corredor"
            name="filtroCorredorGavetas"
            value={filtroCorredorGavetas}
            onChange={(e) => setFiltroCorredorGavetas(e.target.value)}
            options={corredoresDoLocalGavetasOptions}
            placeholder="Todos os corredores"
            disabled={!filtroLocalGavetas}
          />
        </div>
      )}

      {erroLeitura && <div role="alert"><p className={styles.erroForm}>{erroLeitura}</p><Button variante="secundario" onClick={() => { void carregarLocais(); void recarregarAba(); if (filtroLocalGavetas) void carregarCorredoresDoLocalGavetas(filtroLocalGavetas); if (formLocalId && (modalCadastroAberto || modalEdicaoAberto)) carregarCorredoresFormulario(formLocalId); }}>Tentar novamente</Button></div>}
      {lendo && <p role="status">Carregando dados...</p>}
      {/* Lista de itens */}
      <div className={styles.lista} hidden={lendo || !!erroLeitura}>
        {abaAtiva === 'locais' && (
          locais.length === 0 ? (
            <p className={styles.vazio}>Nenhum local cadastrado.</p>
          ) : (
            locais.map((local) => (
              <div key={local.id} className={styles.item}>
                <span className={styles.itemNome}>{local.nome}</span>
                <div className={styles.itemAcoes}>
                  <Button variante="secundario" onClick={() => abrirEdicao(local)}>
                    Editar
                  </Button>
                  <Button variante="perigo" onClick={() => abrirExclusao(local)}>
                    Excluir
                  </Button>
                </div>
              </div>
            ))
          )
        )}

        {abaAtiva === 'corredores' && (
          corredores.length === 0 ? (
            <p className={styles.vazio}>Nenhum corredor cadastrado.</p>
          ) : (
            corredores.map((corredor) => (
              <div key={corredor.id} className={styles.item}>
                <div className={styles.itemInfo}>
                  <span className={styles.itemNome}>{corredor.nome}</span>
                  <span className={styles.itemDetalhe}>Local: {getNomeLocal(corredor.localId)}</span>
                </div>
                <div className={styles.itemAcoes}>
                  <Button variante="secundario" onClick={() => abrirEdicao(corredor)}>
                    Editar
                  </Button>
                  <Button variante="perigo" onClick={() => abrirExclusao(corredor)}>
                    Excluir
                  </Button>
                </div>
              </div>
            ))
          )
        )}

        {abaAtiva === 'gavetas' && (
          gavetas.length === 0 ? (
            <p className={styles.vazio}>Nenhuma gaveta cadastrada.</p>
          ) : (
            gavetas.map((gaveta) => (
              <div key={gaveta.id} className={styles.item}>
                <div className={styles.itemInfo}>
                  <span className={styles.itemNome}>{gaveta.nome}</span>
                  <span className={styles.itemDetalhe}>Corredor: {getNomeCorredor(gaveta.corredorId)}</span>
                </div>
                <div className={styles.itemAcoes}>
                  <Button variante="secundario" onClick={() => abrirEdicao(gaveta)}>
                    Editar
                  </Button>
                  <Button variante="perigo" onClick={() => abrirExclusao(gaveta)}>
                    Excluir
                  </Button>
                </div>
              </div>
            ))
          )
        )}
      </div>

      {/* Modal de Cadastro */}
      <Modal
        aberto={modalCadastroAberto}
        onFechar={() => !carregando && setModalCadastroAberto(false)}
        titulo={`Cadastrar ${tituloAba[abaAtiva]}`}
      >
        <div className={styles.formModal}>
          <Input
            label="Nome"
            name="nome"
            value={formNome}
            onChange={(e) => { setFormNome(e.target.value); setFormErro(''); }}
            placeholder={`Nome do ${abaAtiva === 'locais' ? 'local' : abaAtiva === 'corredores' ? 'corredor' : 'gaveta'}`}
            required
            disabled={carregando}
          />

          {abaAtiva === 'corredores' && (
            <Select
              label="Local/Setor"
              name="localId"
              value={formLocalId}
              onChange={(e) => { setFormLocalId(e.target.value); setFormErro(''); }}
              options={locaisOptions}
              placeholder="Selecione o local"
              required
              disabled={carregando}
            />
          )}

          {abaAtiva === 'gavetas' && (
            <>
              <Select
                label="Local/Setor"
                name="localIdGaveta"
                value={formLocalId}
                onChange={(e) => {
                  setFormLocalId(e.target.value);
                  setFormCorredorId('');
                  setFormErro('');
                  carregarCorredoresFormulario(e.target.value);
                }}
                options={locaisOptions}
                placeholder="Selecione o local"
                required
                disabled={carregando}
              />
              <Select
                label="Corredor"
                name="corredorId"
                value={formCorredorId}
                onChange={(e) => { setFormCorredorId(e.target.value); setFormErro(''); }}
                options={corredoresOptions}
                placeholder="Selecione o corredor"
                required
                disabled={carregando || !formLocalId}
              />
            </>
          )}

          {formErro && <p className={styles.erroForm}>{formErro}</p>}

          <div className={styles.formAcoes}>
            <Button variante="secundario" onClick={() => setModalCadastroAberto(false)} disabled={carregando}>
              Cancelar
            </Button>
            <Button variante="primario" onClick={handleCadastrar} loading={carregando}>
              Salvar
            </Button>
          </div>
        </div>
      </Modal>

      {/* Modal de Edição */}
      <Modal
        aberto={modalEdicaoAberto}
        onFechar={() => !carregando && setModalEdicaoAberto(false)}
        titulo={`Editar ${tituloAba[abaAtiva]}`}
      >
        <div className={styles.formModal}>
          <Input
            label="Nome"
            name="nome"
            value={formNome}
            onChange={(e) => { setFormNome(e.target.value); setFormErro(''); }}
            placeholder="Nome"
            required
            disabled={carregando}
          />

          {abaAtiva === 'corredores' && (
            <Select
              label="Local/Setor"
              name="localId"
              value={formLocalId}
              onChange={(e) => { setFormLocalId(e.target.value); setFormErro(''); }}
              options={locaisOptions}
              placeholder="Selecione o local"
              required
              disabled={carregando}
            />
          )}

          {abaAtiva === 'gavetas' && (
            <>
              <Select
                label="Local/Setor"
                name="localIdGaveta"
                value={formLocalId}
                onChange={(e) => {
                  setFormLocalId(e.target.value);
                  setFormCorredorId('');
                  setFormErro('');
                  carregarCorredoresFormulario(e.target.value);
                }}
                options={locaisOptions}
                placeholder="Selecione o local"
                required
                disabled={carregando}
              />
              <Select
                label="Corredor"
                name="corredorId"
                value={formCorredorId}
                onChange={(e) => { setFormCorredorId(e.target.value); setFormErro(''); }}
                options={corredoresOptions}
                placeholder="Selecione o corredor"
                required
                disabled={carregando || !formLocalId}
              />
            </>
          )}

          {formErro && <p className={styles.erroForm}>{formErro}</p>}

          <div className={styles.formAcoes}>
            <Button variante="secundario" onClick={() => setModalEdicaoAberto(false)} disabled={carregando}>
              Cancelar
            </Button>
            <Button variante="primario" onClick={handleEditar} loading={carregando}>
              Salvar
            </Button>
          </div>
        </div>
      </Modal>

      {/* Modal de Exclusão */}
      <ConfirmDialog
        aberto={modalExclusaoAberto}
        titulo="Confirmar Exclusão"
        mensagem={
          itemSelecionado
            ? `Tem certeza de que deseja excluir "${itemSelecionado.nome}"? Esta ação não pode ser desfeita.`
            : ''
        }
        onConfirmar={handleExcluir}
        onCancelar={() => setModalExclusaoAberto(false)}
      />
    </div>
  );
};

export default LocationManager;
