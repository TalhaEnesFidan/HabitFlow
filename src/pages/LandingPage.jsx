import { Link } from 'react-router-dom'
import '../styles/Landing.css'

const features = [
    {
        icon: '✅',
        title: 'Günlük Takip',
        desc: 'Alışkanlıklarını tek tıkla işaretle. Tamamladığında yeşil, kaçırdığında kırmızı — durumunu anında gör.',
    },
    {
        icon: '🔥',
        title: 'Streak Sistemi',
        desc: 'Üst üste tamamladığın günleri takip et. Serini koru ve motivasyonunu yüksek tut.',
    },
    {
        icon: '📊',
        title: 'İstatistikler',
        desc: 'Günlük, haftalık ve aylık başarı oranlarını grafiklerle analiz et.',
    },
    {
        icon: '🎨',
        title: 'Kişiselleştir',
        desc: 'Her alışkanlığa özel emoji, renk ve açıklama ekle. Tamamen sana özel bir deneyim.',
    },
    {
        icon: '🏆',
        title: 'Rozet Kazan',
        desc: 'Hedeflerine ulaştıkça rozetler kazan. Başarılarını profil sayfanda sergile.',
    },
    {
        icon: '📱',
        title: 'Her Yerden Erişim',
        desc: 'Bilgisayar, tablet veya telefonundan — her yerden alışkanlıklarını takip et.',
    },
]

export default function LandingPage() {
    return (
        <div className="landing-page">
            {/* Navbar */}
            <nav className="landing-nav">
                <div className="landing-logo">
                    🌊 <span>HabitFlow</span>
                </div>
                <div className="landing-nav-links">
                    <Link to="/giris" className="btn btn-ghost" style={{ color: 'rgba(255,255,255,0.7)' }}>
                        Giriş Yap
                    </Link>
                    <Link to="/kayit" className="btn btn-primary">
                        Ücretsiz Başla
                    </Link>
                </div>
            </nav>

            {/* Hero */}
            <section className="landing-hero">
                <div className="landing-badge">
                    ✨ Alışkanlık takibi artık çok kolay
                </div>
                <h1>
                    Alışkanlıklarını Oluştur,<br />
                    <span className="highlight">Takip Et ve Geliştir</span>
                </h1>
                <p>
                    HabitFlow ile günlük alışkanlıklarını kolayca takip et, streak'lerini koru,
                    istatistiklerle ilerlemeini analiz et ve hedeflerine ulaş.
                </p>
                <div className="landing-cta">
                    <Link to="/kayit" className="btn btn-primary">
                        🚀 Hemen Başla — Ücretsiz
                    </Link>
                    <Link to="/giris" className="btn btn-secondary">
                        Giriş Yap
                    </Link>
                </div>
            </section>

            {/* Features */}
            <section className="landing-features">
                <h2>Neden HabitFlow?</h2>
                <div className="features-grid">
                    {features.map((f, i) => (
                        <div key={i} className="feature-card">
                            <div className="feature-icon">{f.icon}</div>
                            <h3>{f.title}</h3>
                            <p>{f.desc}</p>
                        </div>
                    ))}
                </div>
            </section>

            {/* Stats */}
            <section className="landing-stats">
                <div className="stats-grid">
                    <div className="stat-item">
                        <h3>10K+</h3>
                        <p>Aktif Kullanıcı</p>
                    </div>
                    <div className="stat-item">
                        <h3>50K+</h3>
                        <p>Alışkanlık Takibi</p>
                    </div>
                    <div className="stat-item">
                        <h3>%92</h3>
                        <p>Memnuniyet Oranı</p>
                    </div>
                    <div className="stat-item">
                        <h3>7 Gün</h3>
                        <p>Ortalama Streak</p>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="landing-footer">
                <p>© 2026 HabitFlow. Tüm hakları saklıdır.</p>
            </footer>
        </div>
    )
}
