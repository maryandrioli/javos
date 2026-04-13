export function PageGregMaker() {
  return (
    <div className="max-w-3xl mx-auto">
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
        <h2 className="text-2xl font-bold mb-6" style={{ color: '#0088bf' }}>
          Greg Maker
        </h2>

        <div className="space-y-4 text-slate-700 leading-relaxed">
          <p>
            O{' '}
            <a
              href="https://www.gregmaker.com.br"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold underline"
              style={{ color: '#f48120' }}
            >
              Greg Maker
            </a>{' '}
            é uma placa que possibilita prototipagem de Tecnologia Assistiva e/ou para
            criação de experiências sensoriais para pessoas de todas as idades e diferentes
            necessidades, incluindo pessoas com deficiência, autistas. Pessoas com diferentes
            interesses e habilidades podem criar e aprimorar instalações multissensoriais.
          </p>

          <p>
            A placa pode ser conectada a diversos materiais do cotidiano — como massa de
            modelar, papel alumínio, grafite de lápis e outros materiais condutivos —
            transformando-os em botões e controles personalizados.
          </p>

          <p>
            Com o{' '}
            <a
              href="https://www.gregmaker.com.br"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold underline"
              style={{ color: '#f48120' }}
            >
              Greg Maker
            </a>
            , é possível criar acionadores para usar na plataforma JavoS, permitindo que
            estudantes com diferentes necessidades participem dos jogos educacionais de forma
            autônoma. A placa emula teclas do teclado e cliques do mouse, o que significa que
            qualquer acionador criado com o{' '}
            <a
              href="https://www.gregmaker.com.br"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold underline"
              style={{ color: '#f48120' }}
            >
              Greg Maker
            </a>{' '}
            funciona diretamente com os jogos do JavoS — basta configurar os acionadores
            para as teclas de navegação (setas para cima e para baixo) e a tecla espaço
            para selecionar as alternativas.
          </p>

          <div
            className="p-5 rounded-xl mt-6"
            style={{ backgroundColor: '#fff7ed', borderLeft: '4px solid #f48120' }}
          >
            <p className="text-sm font-semibold mb-2" style={{ color: '#f48120' }}>
              Como usar o Greg Maker com o JavoS
            </p>
            <ul className="text-sm text-slate-600 space-y-2 list-disc list-inside">
              <li>
                Configure um acionador para a tecla <strong>↑ (seta para cima)</strong> — navegar
                para a alternativa anterior
              </li>
              <li>
                Configure um acionador para a tecla <strong>↓ (seta para baixo)</strong> — navegar
                para a próxima alternativa
              </li>
              <li>
                Configure um acionador para a tecla <strong>Espaço</strong> — selecionar a
                alternativa em foco
              </li>
              <li>
                No modo "Jogar Ouvindo", a tela fica escura e as alternativas são lidas em voz
                alta automaticamente ao navegar
              </li>
            </ul>
          </div>

          <p className="mt-6">
            Presente em mais de 400 escolas em todo o Brasil, o{' '}
            <a
              href="https://www.gregmaker.com.br"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold underline"
              style={{ color: '#f48120' }}
            >
              Greg Maker
            </a>{' '}
            é financiado pela FAPESP (PIPE) e representa uma ferramenta de baixo custo que
            promove a inclusão digital e educacional. Para adquirir a placa, obter suporte ou
            participar de formações, acesse{' '}
            <a
              href="https://www.gregmaker.com.br"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold underline"
              style={{ color: '#f48120' }}
            >
              www.gregmaker.com.br
            </a>
            .
          </p>

          <div
            className="p-5 rounded-xl mt-6"
            style={{ backgroundColor: '#f0f9ff', borderLeft: '4px solid #0088bf' }}
          >
            <p className="text-sm text-slate-600">
              O{' '}
              <a
                href="https://www.gregmaker.com.br"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold underline"
                style={{ color: '#f48120' }}
              >
                Greg Maker
              </a>{' '}
              foi concebido com base em Arduino Leonardo e é mantido e comercializado pela{' '}
              <a
                href="https://www.engrenar.com.br"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold underline"
                style={{ color: '#0088bf' }}
              >
                Engrenar
              </a>{' '}
              (
              <a
                href="https://www.engrenar.com.br"
                target="_blank"
                rel="noopener noreferrer"
                className="underline"
                style={{ color: '#0088bf' }}
              >
                www.engrenar.com.br
              </a>
              ).
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
