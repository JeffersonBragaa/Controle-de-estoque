import React, { useState, useEffect, useCallback, useRef } from 'react';
import type { ProdutoFormData } from '@/types';
import type { Local, Corredor, Gaveta } from '@/types';
import { useAuth } from '@/hooks/useAuth';
import { fetchAutenticado, getAccessToken, getSessionVersion } from '@/contexts/AuthContext';
import Input from '../Input';
import Select from '../Select';
import type { SelectOption } from '../Select';
import Button from '../Button';
import ConfirmDialog from '../ConfirmDialog';
import styles from './ProductForm.module.css';

export interface ProductFormProps {
  dadosIniciais?: ProdutoFormData;
  onSubmit: (dados: ProdutoFormData) => void;
  onCancelar: () => void;
  carregando: boolean;
}

function dadosDoFormulario(dados?: ProdutoFormData): ProdutoFormData {
  return {
    nome: dados?.nome || '',
    descricao: dados?.descricao || '',
    preco: dados?.preco ?? undefined,
    quantidade: dados?.quantidade ?? 0,
    local: dados?.local || '',
    corredor: dados?.corredor || '',
    gaveta: dados?.gaveta || '',
    observacao: dados?.observacao || '',
  };
}

const ProductForm: React.FC<ProductFormProps> = ({
  dadosIniciais,
  onSubmit,
  onCancelar,
  carregando,
}) => {
  const { carregando: restaurandoSessao, autenticado, erro: erroSessao, refreshUser } = useAuth();
  const ativo = useRef(false);
  const ciclo = useRef(0);
  const intencao = useRef(0);
  const sequencias = useRef<Record<string, number>>({});
  const [errosOpcoes, setErrosOpcoes] = useState<Record<string, string>>({});
  const [pendentes, setPendentes] = useState<Record<string, boolean>>({});
  const [carregadas, setCarregadas] = useState<Record<string, boolean>>({});
  const [form, setForm] = useState<ProdutoFormData>(() => dadosDoFormulario());

  const [erros, setErros] = useState<Partial<Record<keyof ProdutoFormData, string>>>({});
  const [modalConfirmacaoAberto, setModalConfirmacaoAberto] = useState(false);

  // Listas de opções para os selects
  const [locais, setLocais] = useState<Local[]>([]);
  const [corredores, setCorredores] = useState<Corredor[]>([]);
  const [gavetas, setGavetas] = useState<Gaveta[]>([]);

  const [inicializado, setInicializado] = useState(false);
  const [sessaoFormulario, setSessaoFormulario] = useState<number | null>(null);

  useEffect(() => {
    ativo.current = autenticado && !restaurandoSessao;
    return () => { ativo.current = false; ciclo.current += 1; intencao.current += 1; };
  }, [autenticado, restaurandoSessao]);

  const operacaoAtual = useCallback(() => {
    const versao = getSessionVersion();
    const geracao = ciclo.current;
    const selecao = intencao.current;
    return () => ativo.current && !!getAccessToken() && versao === getSessionVersion() && geracao === ciclo.current && selecao === intencao.current;
  }, []);

  // Falhas retornam null; somente uma resposta válida pode representar uma lista vazia.
  const carregarOpcoes = useCallback(async <T,>(chave: string, url: string, atualizar: (dados: T[]) => void): Promise<T[] | null> => {
    const atual = operacaoAtual();
    if (!atual()) return null;
    const sequencia = (sequencias.current[chave] || 0) + 1;
    sequencias.current[chave] = sequencia;
    const vigente = () => atual() && sequencias.current[chave] === sequencia;
    setPendentes((estado) => ({ ...estado, [chave]: true }));
    setErrosOpcoes((estado) => ({ ...estado, [chave]: '' }));
    try {
      const resposta = await fetchAutenticado(url);
      if (!resposta.ok) {
        throw new Error(resposta.status === 401 ? 'Sessão encerrada. Entre novamente.' : resposta.status === 403 ? 'Você não tem permissão para consultar as localizações.' : 'O servidor não conseguiu carregar as localizações. Tente novamente.');
      }
      const json = await resposta.json();
      if (!vigente()) return null;
      if (!json.success || !Array.isArray(json.data)) throw new Error('Resposta inválida ao carregar as localizações. Tente novamente.');
      atualizar(json.data);
      setCarregadas((estado) => ({ ...estado, [chave]: true }));
      return json.data;
    } catch (erro) {
      if (vigente()) setErrosOpcoes((estado) => ({ ...estado, [chave]: erro instanceof TypeError ? 'Falha de conexão ao carregar as localizações.' : erro instanceof SyntaxError ? 'Resposta inválida ao carregar as localizações.' : erro instanceof Error ? erro.message : 'Erro ao carregar as localizações.' }));
      return null;
    } finally {
      if (vigente()) setPendentes((estado) => ({ ...estado, [chave]: false }));
    }
  }, [operacaoAtual]);

  const carregarLocais = useCallback(() => carregarOpcoes<Local>('locais', '/api/locais', setLocais), [carregarOpcoes]);
  const carregarCorredores = useCallback((localId: string) => carregarOpcoes<Corredor>('corredores', `/api/corredores?localId=${localId}`, setCorredores), [carregarOpcoes]);
  const carregarGavetas = useCallback((corredorId: string) => carregarOpcoes<Gaveta>('gavetas', `/api/gavetas?corredorId=${corredorId}`, setGavetas), [carregarOpcoes]);

  const carregarLocalizacao = useCallback(async (dados?: ProdutoFormData) => {
    const atual = operacaoAtual();
    const listaLocais = await carregarLocais();
    if (!atual() || !listaLocais || !dados) return;
    const local = listaLocais.find((item) => item.nome.toLowerCase() === (dados.local || '').toLowerCase());
    if (!local) return;
    const listaCorredores = await carregarCorredores(local.id);
    if (!atual() || !listaCorredores) return;
    const corredor = listaCorredores.find((item) => item.nome.toLowerCase() === (dados.corredor || '').toLowerCase());
    if (corredor) await carregarGavetas(corredor.id);
  }, [operacaoAtual, carregarLocais, carregarCorredores, carregarGavetas]);

  useEffect(() => {
    if (restaurandoSessao || !autenticado) return;
    intencao.current += 1;
    const atual = operacaoAtual();
    async function inicializar() {
      setInicializado(false);
      setLocais([]);
      setCorredores([]);
      setGavetas([]);
      setPendentes({});
      setErrosOpcoes({});
      setCarregadas({});
      setSessaoFormulario(getSessionVersion());
      setForm(dadosDoFormulario(dadosIniciais));
      await carregarLocalizacao(dadosIniciais);
      if (atual()) setInicializado(true);
    }
    void inicializar();
    return () => { intencao.current += 1; };
  }, [restaurandoSessao, autenticado, dadosIniciais, operacaoAtual, carregarLocalizacao]);

  const limparCascata = (chaves: string[]) => {
    intencao.current += 1;
    setPendentes({});
    setErrosOpcoes((estado) => Object.fromEntries(Object.entries(estado).filter(([chave]) => !chaves.includes(chave))));
    setCarregadas((estado) => ({ ...estado, ...Object.fromEntries(chaves.map((chave) => [chave, false])) }));
    if (chaves.includes('corredores')) setCorredores([]);
    if (chaves.includes('gavetas')) setGavetas([]);
  };

  const tentarNovamente = async () => {
    limparCascata(['locais', 'corredores', 'gavetas']);
    const atual = operacaoAtual();
    setInicializado(false);
    await carregarLocalizacao(form);
    if (atual()) setInicializado(true);
  };

  // Opções dos selects
  const locaisOptions: SelectOption[] = locais.map((l) => ({ value: l.nome, label: l.nome }));
  const corredoresOptions: SelectOption[] = corredores.map((c) => ({ value: c.nome, label: c.nome }));
  const gavetasOptions: SelectOption[] = gavetas.map((g) => ({ value: g.nome, label: g.nome }));

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    
    let valorConvertido: string | number | undefined = value;
    if (name === 'quantidade') {
      const num = parseInt(value, 10);
      valorConvertido = isNaN(num) ? 0 : num;
    } else if (name === 'preco') {
      if (value === '' || value === undefined || value === null) {
        valorConvertido = undefined;
      } else {
        const floatVal = parseFloat(value);
        valorConvertido = isNaN(floatVal) ? undefined : floatVal;
      }
    }

    setForm((prev) => ({
      ...prev,
      [name]: valorConvertido,
    }));

    if (erros[name as keyof ProdutoFormData]) {
      setErros((prev) => ({
        ...prev,
        [name]: undefined,
      }));
    }
  };

  const handleSelectChange = async (e: React.ChangeEvent<HTMLSelectElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value, ...(name === 'local' ? { corredor: '', gaveta: '' } : name === 'corredor' ? { gaveta: '' } : {}) }));
    setErros((prev) => ({ ...prev, [name]: undefined }));
    if (name === 'local' && inicializado) {
      limparCascata(['corredores', 'gavetas']);
      const local = locais.find((item) => item.nome === value);
      if (local) await carregarCorredores(local.id);
    }
    if (name === 'corredor' && inicializado) {
      limparCascata(['gavetas']);
      const corredor = corredores.find((item) => item.nome === value);
      if (corredor) await carregarGavetas(corredor.id);
    }
  };

  const validarFormulario = (): boolean => {
    const novosErros: Partial<Record<keyof ProdutoFormData, string>> = {};

    if (!form.nome.trim()) novosErros.nome = 'O nome do produto é obrigatório.';
    if (form.nome.trim().length > 255) novosErros.nome = 'O nome não pode exceder 255 caracteres.';

    if (form.quantidade === undefined || form.quantidade === null) {
      novosErros.quantidade = 'A quantidade é obrigatória.';
    } else if (form.quantidade < 0) {
      novosErros.quantidade = 'A quantidade deve ser maior ou igual a zero.';
    }

    if (form.preco !== undefined && form.preco !== null) {
      if (typeof form.preco !== 'number' || isNaN(form.preco)) {
        novosErros.preco = 'O preço deve ser um valor numérico válido.';
      } else if (form.preco < 0) {
        novosErros.preco = 'O preço não pode ser negativo.';
      }
    }

    if (!form.local.trim()) novosErros.local = 'O local de armazenamento é obrigatório.';
    if (!form.corredor.trim()) novosErros.corredor = 'O corredor é obrigatório.';
    if (!form.gaveta.trim()) novosErros.gaveta = 'A gaveta é obrigatória.';

    setErros(novosErros);
    return Object.keys(novosErros).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (operacaoAtual()() && validarFormulario()) {
      onSubmit(form);
    }
  };

  const temAlteracoes = (): boolean => {
    const base = dadosIniciais || {
      nome: '',
      descricao: '',
      preco: undefined,
      quantidade: 0,
      local: '',
      corredor: '',
      gaveta: '',
      observacao: '',
    };
    return (
      form.nome.trim() !== (base.nome || '').trim() ||
      (form.descricao || '').trim() !== (base.descricao || '').trim() ||
      form.preco !== base.preco ||
      form.quantidade !== (base.quantidade || 0) ||
      form.local.trim() !== (base.local || '').trim() ||
      form.corredor.trim() !== (base.corredor || '').trim() ||
      form.gaveta.trim() !== (base.gaveta || '').trim() ||
      (form.observacao || '').trim() !== (base.observacao || '').trim()
    );
  };

  const handleCancelar = () => {
    if (temAlteracoes()) {
      setModalConfirmacaoAberto(true);
    } else {
      onCancelar();
    }
  };

  const handleDesfazer = async () => {
    limparCascata(['locais', 'corredores', 'gavetas']);
    const atual = operacaoAtual();
    setInicializado(false);
    setForm(dadosDoFormulario(dadosIniciais));
    setErros({});
    await carregarLocalizacao(dadosIniciais);
    if (atual()) setInicializado(true);
  };

  if (restaurandoSessao) return <p role="status">Restaurando sessão...</p>;
  if (!autenticado) return <div role="alert"><p>{erroSessao || 'Sessão encerrada. Entre novamente.'}</p><a href="/login">Ir para o login</a>{erroSessao && <Button type="button" onClick={() => { void refreshUser(); }}>Tentar novamente</Button>}</div>;
  if (sessaoFormulario !== getSessionVersion()) return <p role="status">Carregando formulário...</p>;
  const carregandoOpcoes = !inicializado || Object.values(pendentes).some(Boolean);
  const erroOpcoes = Object.values(errosOpcoes).find(Boolean);

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <Input
        label="Nome do Produto"
        name="nome"
        value={form.nome}
        onChange={handleChange}
        placeholder="Ex: Tênis Esportivo / Celular X / Camiseta M"
        erro={erros.nome}
        required
        disabled={carregando}
      />

      <Input
        label="Descrição do Produto (Opcional)"
        name="descricao"
        value={form.descricao || ''}
        onChange={handleChange}
        placeholder="Ex: Marca, modelo, cor, especificações técnicas..."
        textarea
        disabled={carregando}
      />

      <div className={styles.grupoLinhaDupla}>
        <Input
          label="Preço R$ (Opcional)"
          name="preco"
          type="number"
          step="0.01"
          min="0"
          value={form.preco !== undefined && form.preco !== null ? form.preco : ''}
          onChange={handleChange}
          placeholder="Ex: 99.90"
          erro={erros.preco}
          disabled={carregando}
        />
        <Input
          label="Quantidade em Estoque"
          name="quantidade"
          type="number"
          min="0"
          value={form.quantidade}
          onChange={handleChange}
          placeholder="Ex: 50"
          erro={erros.quantidade}
          required
          disabled={carregando}
        />
      </div>

      {carregandoOpcoes && <p role="status">Carregando localizações...</p>}
      {erroOpcoes && <div role="alert"><p>{erroOpcoes}</p><Button type="button" variante="secundario" onClick={() => { void tentarNovamente(); }} disabled={carregandoOpcoes}>Tentar novamente</Button></div>}
      <div className={styles.grupoLocalizacao}>
        <Select
          label="Local/Setor"
          name="local"
          value={form.local}
          onChange={handleSelectChange}
          options={locaisOptions}
          placeholder={errosOpcoes.locais ? 'Não foi possível carregar locais' : pendentes.locais || !inicializado ? 'Carregando locais...' : carregadas.locais && locais.length === 0 ? 'Nenhum local cadastrado' : 'Selecione o local'}
          erro={errosOpcoes.locais || erros.local}
          required
          disabled={carregando || carregandoOpcoes || !!errosOpcoes.locais}
        />
        <Select
          label="Corredor"
          name="corredor"
          value={form.corredor}
          onChange={handleSelectChange}
          options={corredoresOptions}
          placeholder={errosOpcoes.corredores ? 'Não foi possível carregar corredores' : pendentes.corredores ? 'Carregando corredores...' : carregadas.corredores && corredores.length === 0 ? 'Nenhum corredor cadastrado' : 'Selecione o corredor'}
          erro={errosOpcoes.corredores || erros.corredor}
          required
          disabled={carregando || carregandoOpcoes || !form.local || !!errosOpcoes.corredores}
        />
        <Select
          label="Gaveta/Prateleira"
          name="gaveta"
          value={form.gaveta}
          onChange={handleSelectChange}
          options={gavetasOptions}
          placeholder={errosOpcoes.gavetas ? 'Não foi possível carregar gavetas' : pendentes.gavetas ? 'Carregando gavetas...' : carregadas.gavetas && gavetas.length === 0 ? 'Nenhuma gaveta cadastrada' : 'Selecione a gaveta'}
          erro={errosOpcoes.gavetas || erros.gaveta}
          required
          disabled={carregando || carregandoOpcoes || !form.corredor || !!errosOpcoes.gavetas}
        />
      </div>

      <Input
        label="Observações Adicionais (Opcional)"
        name="observacao"
        value={form.observacao || ''}
        onChange={handleChange}
        placeholder="Especificações internas, lote, fornecedor..."
        textarea
        disabled={carregando}
      />
      
      <div className={styles.botoes}>
        {temAlteracoes() && (
          <Button 
            type="button" 
            variante="secundario" 
            onClick={handleDesfazer} 
            disabled={carregando}
            className={styles.botaoDesfazer}
          >
            Desfazer alterações
          </Button>
        )}
        <div className={styles.grupoAcoesDireita}>
          <Button type="button" variante="secundario" onClick={handleCancelar} disabled={carregando}>
            Cancelar
          </Button>
          <Button type="submit" variante="primario" loading={carregando}>
            Salvar
          </Button>
        </div>
      </div>

      <ConfirmDialog
        aberto={modalConfirmacaoAberto}
        titulo="Alterações pendentes"
        mensagem="Você realizou modificações neste formulário. Tem certeza de que deseja cancelar? Suas alterações serão perdidas."
        onConfirmar={onCancelar}
        onCancelar={() => setModalConfirmacaoAberto(false)}
      />
    </form>
  );
};

export default ProductForm;


