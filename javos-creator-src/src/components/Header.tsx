interface HeaderProps {
  currentPage: string
  onNavigate: (page: string) => void
}

export function Header({ currentPage, onNavigate }: HeaderProps) {
  const menuItems = [
    { id: 'home', label: 'Início' },
    { id: 'gregmaker', label: 'Greg Maker' },
    { id: 'sobre', label: 'Sobre' },
  ]

  return (
    <header>
      {/* Logo area with striped gray background */}
      <div
        className="py-8 px-6"
        style={{
          backgroundColor: '#e8e8e8',
          backgroundImage:
            'repeating-linear-gradient(45deg, transparent, transparent 10px, rgba(255,255,255,0.4) 10px, rgba(255,255,255,0.4) 20px)',
        }}
      >
        <div className="max-w-4xl mx-auto flex items-center justify-center">
          <a
            href="#"
            onClick={(e) => {
              e.preventDefault()
              onNavigate('home')
            }}
            className="flex items-center"
          >
            <img src="/javos-logo.png" alt="JavoS" className="h-14" />
          </a>
        </div>
      </div>

      {/* Navigation menu */}
      <nav style={{ backgroundColor: '#0088bf' }}>
        <div className="max-w-4xl mx-auto flex items-center justify-center">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className="px-6 py-3 text-white text-sm font-semibold transition-colors cursor-pointer"
              style={{
                backgroundColor:
                  currentPage === item.id ? 'rgba(0,0,0,0.2)' : 'transparent',
                borderBottom:
                  currentPage === item.id ? '3px solid #f48120' : '3px solid transparent',
              }}
              onMouseEnter={(e) => {
                if (currentPage !== item.id)
                  (e.target as HTMLElement).style.backgroundColor = 'rgba(0,0,0,0.1)'
              }}
              onMouseLeave={(e) => {
                if (currentPage !== item.id)
                  (e.target as HTMLElement).style.backgroundColor = 'transparent'
              }}
            >
              {item.label}
            </button>
          ))}
        </div>
      </nav>
    </header>
  )
}
