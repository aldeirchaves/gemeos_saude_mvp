# Skills do projeto

Skills locais para orientar tarefas concretas do projeto:

- [saude-modelar-dados](saude-modelar-dados/SKILL.md): banco, DTOs, autoria e terminologias.
- [saude-interface-clinica](saude-interface-clinica/SKILL.md): telas, coleta e apresentação clínica.
- [saude-integrar-servicos](saude-integrar-servicos/SKILL.md): fontes públicas/privadas e conectores.

Consulte [o roteamento de uso](../agents/padronizacao-saude.md) e
[o mapa único de padrões](../../docs/padroes-saude-e-integracoes.md).
As skills contêm instruções, não integrações executáveis ou scripts de instalação.

Para uma futura skill, criar uma pasta com nome descritivo e um `SKILL.md` com:

- Finalidade e situações em que se aplica.
- Entradas necessárias e fontes do projeto.
- Passos, limites de escopo e dependências justificadas.
- Resultado esperado e verificação proporcional.

Adicionar scripts ou referências somente quando necessários. Não copiar regras
globais: referenciar `ia/agents/regras-do-projeto.md` e os documentos de `docs/`.
Evitar dependência obrigatória de serviços pagos. A instalação ou descoberta
automática depende da ferramenta usada; esta pasta não realiza instalação.
