import { createFileRoute, Link } from '@tanstack/react-router';
import { useEffect, useState, type FormEvent } from 'react';
import { HeartPulse } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { cabecalhosAcesso } from '../lib/autenticacao';

export const Route = createFileRoute('/login')({
  head: () => ({ meta: [{ title: 'Entrar — Gêmeos Saúde' }] }),
  component: LoginPage,
});

function LoginPage() {
  const [modo, setModo] = useState<'entrar' | 'recuperar' | 'redefinir'>('entrar');
  const [cpf, setCpf] = useState('');
  const [senha, setSenha] = useState('');
  const [confirmacao, setConfirmacao] = useState('');
  const [codigo, setCodigo] = useState('');
  const [municipios, setMunicipios] = useState<{ id: string; nome: string }[]>([]);
  const [municipio, setMunicipio] = useState('');
  const [mensagem, setMensagem] = useState('');
  const [erro, setErro] = useState('');
  const [ocupado, setOcupado] = useState(false);
  useEffect(() => {
    fetch('/api/pacientes/autocadastro/config', { cache: 'no-store' })
      .then(async r => { if (!r.ok) throw new Error(); return r.json(); })
      .then(d => { setMunicipios(d.municipios); setMunicipio(d.municipios[0]?.id ?? ''); })
      .catch(() => setErro('Acesso indisponível. Tente novamente mais tarde.'));
  }, []);

  function trocar(proximo: typeof modo) {
    setModo(proximo); setSenha(''); setConfirmacao(''); setCodigo(''); setMensagem(''); setErro('');
  }
  async function enviar(e: FormEvent) {
    e.preventDefault(); setErro(''); setMensagem('');
    if (modo === 'redefinir' && senha !== confirmacao) { setErro('As senhas precisam ser iguais.'); return; }
    setOcupado(true);
    try {
      const corpo = modo === 'redefinir' ? { codigo: codigo.trim(), senha } : { cpf, senha, municipioId: municipio };
      const r = await fetch(`/api/acesso/${modo}`, { method: 'POST', headers: cabecalhosAcesso, body: JSON.stringify(corpo) });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) { setErro(typeof d.mensagem === 'string' ? d.mensagem : typeof d.message === 'string' ? d.message : 'Não foi possível concluir. Tente novamente.'); return; }
      setSenha(''); setConfirmacao('');
      if (modo === 'entrar') { window.location.replace('/perfil'); return; }
      if (modo === 'redefinir') { setModo('entrar'); setCodigo(''); }
      setMensagem(d.mensagem);
    } catch { setErro('Sem conexão com o servidor. Tente novamente.'); }
    finally { setOcupado(false); }
  }
  return (
    <main className="flex min-h-screen items-center justify-center bg-gradient-to-b from-primary to-accent px-5 py-10">
      <div className="w-full max-w-sm">
        <div className="mb-6 text-center text-primary-foreground"><HeartPulse className="mx-auto mb-3 h-10 w-10" /><h1 className="text-2xl font-bold">Gêmeos Saúde</h1><p>Portal do paciente</p></div>
        <form onSubmit={enviar} className="space-y-4 rounded-3xl bg-card p-6 shadow-xl">
          <h2 className="text-lg font-semibold">{modo === 'entrar' ? 'Entrar na conta' : modo === 'recuperar' ? 'Recuperar senha' : 'Criar nova senha'}</h2>
          {erro && <p role="alert" className="text-sm text-destructive">{erro}</p>}
          {mensagem && <p role="status" className="text-sm">{mensagem}</p>}
          {modo !== 'redefinir' && <>
            <div><Label htmlFor="municipio">Município do cadastro</Label><select id="municipio" required disabled={ocupado || !municipios.length} value={municipio} onChange={e => setMunicipio(e.target.value)} className="mt-1 h-10 w-full rounded-md border border-input bg-background px-3">{municipios.map(m => <option key={m.id} value={m.id}>{m.nome}</option>)}</select></div>
            <div><Label htmlFor="cpf">CPF</Label><Input id="cpf" required maxLength={14} inputMode="numeric" autoComplete="username" value={cpf} onChange={e => setCpf(e.target.value)} /></div>
          </>}
          {modo === 'recuperar' && <p className="text-sm text-muted-foreground">A recuperação usa o e-mail cadastrado. Nesta etapa local, o envio é simulado na caixa de saída de desenvolvimento.</p>}
          {modo === 'redefinir' && <div><Label htmlFor="codigo">Código de recuperação</Label><Input id="codigo" required maxLength={101} autoComplete="one-time-code" value={codigo} onChange={e => setCodigo(e.target.value)} /></div>}
          {modo !== 'recuperar' && <div><Label htmlFor="senha">{modo === 'entrar' ? 'Senha' : 'Nova senha (10 a 128 caracteres)'}</Label><Input id="senha" type="password" required minLength={modo === 'redefinir' ? 10 : 1} maxLength={128} autoComplete={modo === 'entrar' ? 'current-password' : 'new-password'} value={senha} onChange={e => setSenha(e.target.value)} /></div>}
          {modo === 'redefinir' && <div><Label htmlFor="confirmacao">Confirmar nova senha</Label><Input id="confirmacao" type="password" required minLength={10} maxLength={128} autoComplete="new-password" value={confirmacao} onChange={e => setConfirmacao(e.target.value)} /></div>}
          <Button className="w-full" disabled={ocupado || (modo !== 'redefinir' && !municipio)}>{ocupado ? 'Aguarde…' : modo === 'entrar' ? 'Entrar' : modo === 'recuperar' ? 'Solicitar recuperação' : 'Salvar nova senha'}</Button>
          <div className="flex flex-wrap gap-3 text-sm">
            {modo !== 'entrar' && <button type="button" disabled={ocupado} onClick={() => trocar('entrar')} className="underline">Voltar ao login</button>}
            {modo === 'entrar' && <button type="button" disabled={ocupado} onClick={() => trocar('recuperar')} className="underline">Esqueci minha senha</button>}
            {modo !== 'redefinir' && <button type="button" disabled={ocupado} onClick={() => trocar('redefinir')} className="underline">Tenho um código</button>}
          </div>
        </form>
        <Link to="/" className="mt-5 block text-center text-sm text-primary-foreground underline">Voltar para o site</Link>
      </div>
    </main>
  );
}
