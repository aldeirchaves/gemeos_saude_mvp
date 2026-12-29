export const cabecalhosAcesso = { 'Content-Type': 'application/json', 'X-Gemeos-Client': 'web' };

export async function sairDaConta() {
  try {
    const resposta = await fetch('/api/acesso/sair', { method: 'POST', headers: cabecalhosAcesso });
    if (!resposta.ok) throw new Error();
    window.location.replace('/login');
  } catch {
    window.alert('Não foi possível encerrar a sessão. Tente novamente.');
  }
}
