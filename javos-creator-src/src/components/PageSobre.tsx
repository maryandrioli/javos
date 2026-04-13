export function PageSobre() {
  return (
    <div className="max-w-3xl mx-auto">
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
        <h2 className="text-2xl font-bold mb-6" style={{ color: '#0088bf' }}>
          Sobre
        </h2>

        <div className="space-y-4 text-slate-700 leading-relaxed">
          <p>
            A plataforma JavoS tem como objetivo contribuir com a criação de atividades
            acessíveis para estudantes em geral, tanto por meio de jogos para ver, como para
            ouvir. Estudantes com deficiência física, visual ou mesmo intelectual podem jogar
            junto com quem tem ou não deficiência, em uma proposta que contempla o Desenho
            Universal para a Aprendizagem na escola regular.
          </p>

          <p>
            Foi criada a partir dos estudos do grupo de pesquisa AcessibilidadeTIC,
            financiado pelo CNPq em que participam estudantes do Instituto Federal de São
            Paulo - campus Guarulhos, educadores e alunos de escolas públicas de Boituva,
            Guarulhos e São Paulo.
          </p>

          <p>
            A iniciativa contou também com o apoio no desenvolvimento de uma placa (
            <a
              href="https://www.gregmaker.com.br"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold underline"
              style={{ color: '#f48120' }}
            >
              Greg Maker
            </a>
            ), financiada pela Fapesp (PIPE) e testes na plataforma com o intuito de
            favorecer o acesso dos alunos à atividades lúdicas especialmente considerando
            alunos com deficiência.
          </p>

          <div
            className="p-5 rounded-xl mt-6 mb-6"
            style={{ backgroundColor: '#f0f9ff', borderLeft: '4px solid #0088bf' }}
          >
            <p className="font-bold mb-1" style={{ color: '#0088bf' }}>
              Coordenação do projeto
            </p>
            <p className="text-slate-600">
              Profa. Mary Grace Pereira Andrioli
            </p>
            <div className="flex gap-4 mt-2">
              <a
                href="https://www.linkedin.com/in/marygrace/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm font-semibold underline"
                style={{ color: '#0088bf' }}
              >
                LinkedIn
              </a>
              <a
                href="http://lattes.cnpq.br/1249727682212289"
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm font-semibold underline"
                style={{ color: '#0088bf' }}
              >
                Currículo Lattes
              </a>
            </div>
          </div>

          <h3 className="text-lg font-bold mt-8 mb-3" style={{ color: '#0088bf' }}>
            Equipe
          </h3>

          <p>
            Em 2014, no projeto do CNPq o nome do projeto era GeraJA (Gerador de Jogos
            Acessíveis) a equipe contou com o desenvolvimento da plataforma e banco de dados
            feitos pelo programador Isanio Morais e os seguintes participantes do IFSP campus
            Guarulhos: Professoras Ana Paula Ximenes Flores e Gema Galgani Rodrigues Bezerra,
            Estudantes: Peterson Abrantes, Lucas Calanca, Rodrigo Felício da Costa, Sara
            Arantes (responsáveis por desenvolver as atividades nas escolas). Posteriormente,
            contamos com a recuperação da plataforma e banco de dados por Carlos Emir
            Mantovani Macedo e arte e logomarca desenvolvida por Marcos Arthur de Oliveira
            (Piu).
          </p>

          <p>
            A última versão foi refeita sem banco de dados para diminuir os custos de
            manutenção do projeto e dar mais liberdade aos usuários além de garantir o
            funcionamento off-line, de modo que cada um cria e salva suas próprias atividades.
            Isso foi possível graças ao trabalho anterior de Isanio e Carlos Emir, bem como
            as ideias e concepções do projeto apoiadas pelo uso de IA generativa por Mary
            Grace P. Andrioli, usando o{' '}
            <a
              href="https://claude.ai"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold underline"
              style={{ color: '#0088bf' }}
            >
              Claude.ai
            </a>
            . O projeto continua sendo Creative Commons e aberto, disponível também no{' '}
            <a
              href="https://github.com/maryandrioli/javos"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold underline"
              style={{ color: '#0088bf' }}
            >
              GitHub
            </a>
            .
          </p>
        </div>
      </div>
    </div>
  )
}
