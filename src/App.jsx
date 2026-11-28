import { useState, useEffect } from 'react';
import { AdMob, BannerAdSize, BannerAdPosition } from '@capacitor-community/admob';

export default function App() {
  const [topic, setTopic] = useState('');
  const [vibe, setVibe] = useState('Aesthetic & Chill');
  const [language, setLanguage] = useState('Tanglish');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [copiedIndex, setCopiedIndex] = useState(null);
  const [savedList, setSavedList] = useState([]);
  const [activeTab, setActiveTab] = useState('generate');

  const vibes = ['Aesthetic & Chill', 'Mass & Attitude', 'Funny & Relatable', 'Motivational', 'Travel & Vlog'];
  const languages = ['Tanglish', 'English', 'Tamil'];

   useEffect(() => {
    const stored = localStorage.getItem('instaboost_saved');
    if (stored) setSavedList(JSON.parse(stored));

    const showBanner = async () => {
      try {
        await AdMob.initialize();
        await AdMob.showBanner({
          adId: 'INGA_UNGA_BANNER_AD_UNIT_ID_PASTE_PANNUNGA',
          adSize: BannerAdSize.ADAPTIVE_BANNER,
          position: BannerAdPosition.BOTTOM_CENTER,
          margin: 0,
          isTesting: false
        });
      } catch (e) {
        console.log('AdMob skip:', e);
      }
    };
    showBanner();
  }, []);
  const handleGenerate = async () => {
    if (!topic.trim()) return alert('First oru topic enter pannunga bro!');
    setLoading(true);
    setResult(null);
    try {
      const response = await fetch('https://instaboost-backend-rg0s.onrender.com/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic, vibe, language }),
      });
      const rawText = await response.text();
      if (rawText.startsWith('<')) {
        return alert('Server waking up bro! 30 seconds wait panni thirumba tap pannunga ⏳');
      }
      const json = JSON.parse(rawText);
      if (json.success) setResult(json.data);
      else alert('Error: ' + json.message);
    } catch (err) {
      alert('Error: ' + err.message);
    } finally {
      setLoading(false);
    }
  };
  const copyText = (text, id) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(id);
    setTimeout(() => setCopiedIndex(null), 1500);
  };

  const toggleSave = (text) => {
    const updated = savedList.includes(text) ? savedList.filter((i) => i !== text) : [text, ...savedList];
    setSavedList(updated);
    localStorage.setItem('instaboost_saved', JSON.stringify(updated));
  };
  return (
    <div style={styles.container}>
      <div style={styles.appShell}>
        <header style={styles.header}>
          <div style={styles.badge}>✨ AI Creator Studio</div>
          <h1 style={styles.title}>InstaBoost AI</h1>
          <p style={styles.subtitle}>Viral Bios, Captions & Hashtags in 1 Click</p>
          <div style={styles.tabBar}>
            <button onClick={() => setActiveTab('generate')} style={{ ...styles.tabBtn, ...(activeTab === 'generate' ? styles.activeTabBtn : {}) }}>✨ Create</button>
            <button onClick={() => setActiveTab('saved')} style={{ ...styles.tabBtn, ...(activeTab === 'saved' ? styles.activeTabBtn : {}) }}>🔖 Saved ({savedList.length})</button>
          </div>
        </header>

        {activeTab === 'generate' ? (
          <>
            <div style={styles.card}>
              <label style={styles.label}>Post / Reel Topic Enna?</label>
              <textarea rows="3" placeholder="Ex: Bike ride to Ooty..." value={topic} onChange={(e) => setTopic(e.target.value)} style={styles.textarea} />
              <label style={styles.label}>Language</label>
              <div style={styles.pillRow}>
                {languages.map((lang) => (<button key={lang} onClick={() => setLanguage(lang)} style={{ ...styles.pill, ...(language === lang ? styles.activePill : {}) }}>{lang}</button>))}
              </div>
              <label style={styles.label}>Mood / Vibe</label>
              <div style={styles.pillRow}>
                {vibes.map((v) => (<button key={v} onClick={() => setVibe(v)} style={{ ...styles.pill, ...(vibe === v ? styles.activePill : {}) }}>{v}</button>))}
              </div>
              <button onClick={handleGenerate} disabled={loading} style={styles.generateBtn}>{loading ? 'Generating Magic... ✨' : 'Generate Viral Content 🚀'}</button>
            </div>

            {result && (
              <div style={styles.resultsArea}>
                <h3 style={styles.sectionTitle}>💬 Viral Captions</h3>
                {result.captions.map((cap, i) => (
                  <div key={i} style={styles.resultCard}>
                    <p style={styles.resultText}>{cap}</p>
                    <div style={styles.actionGroup}>
                      <button onClick={() => toggleSave(cap)} style={styles.iconBtn}>{savedList.includes(cap) ? '❤️' : '🤍'}</button>
                      <button onClick={() => copyText(cap, `cap-${i}`)} style={styles.iconBtn}>{copiedIndex === `cap-${i}` ? '✅' : '📋'}</button>
                    </div>
                  </div>
                ))}
                <h3 style={styles.sectionTitle}>👤 Profile Bios</h3>
                {result.bios.map((bio, i) => (
                  <div key={i} style={styles.resultCard}>
                    <p style={styles.resultText}>{bio}</p>
                    <div style={styles.actionGroup}>
                      <button onClick={() => toggleSave(bio)} style={styles.iconBtn}>{savedList.includes(bio) ? '❤️' : '🤍'}</button>
                      <button onClick={() => copyText(bio, `bio-${i}`)} style={styles.iconBtn}>{copiedIndex === `bio-${i}` ? '✅' : '📋'}</button>
                    </div>
                  </div>
                ))}
                <h3 style={styles.sectionTitle}>#️⃣ Trending Hashtags</h3>
                <div style={styles.resultCard}>
                  <p style={styles.hashtagText}>{result.hashtags.join(' ')}</p>
                  <button onClick={() => copyText(result.hashtags.join(' '), 'tags')} style={styles.iconBtn}>{copiedIndex === 'tags' ? '✅' : '📋'}</button>
                </div>
              </div>
            )}
          </>
        ) : (
          <div style={styles.resultsArea}>
            {savedList.length === 0 ? <p style={styles.emptyText}>Innum ethuvum save pannala bro!</p> : savedList.map((item, idx) => (
              <div key={idx} style={styles.resultCard}>
                <p style={styles.resultText}>{item}</p>
                <div style={styles.actionGroup}>
                  <button onClick={() => copyText(item, `saved-${idx}`)} style={styles.iconBtn}>{copiedIndex === `saved-${idx}` ? '✅' : '📋'}</button>
                  <button onClick={() => toggleSave(item)} style={styles.iconBtn}>🗑️</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
const styles = {
  container: { minHeight: '100vh', backgroundColor: '#0f172a', display: 'flex', justifyContent: 'center', fontFamily: 'system-ui, sans-serif', color: '#f8fafc' },
   appShell: { width: '100%', maxWidth: '460px', padding: '44px 16px 85px' },
  header: { textAlign: 'center', marginBottom: '20px' },
  badge: { display: 'inline-block', background: 'rgba(236, 72, 153, 0.15)', color: '#f472b6', padding: '4px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: '600' },
  title: { fontSize: '28px', fontWeight: '800', margin: '8px 0 4px', background: 'linear-gradient(to right, #f472b6, #a855f7)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' },
  subtitle: { fontSize: '13px', color: '#94a3b8', margin: '0 0 14px' },
  tabBar: { display: 'flex', gap: '8px', backgroundColor: '#1e293b', padding: '4px', borderRadius: '12px', border: '1px solid #334155' },
  tabBtn: { flex: 1, padding: '8px', borderRadius: '8px', border: 'none', backgroundColor: 'transparent', color: '#94a3b8', fontSize: '13px', fontWeight: '600', cursor: 'pointer' },
  activeTabBtn: { backgroundColor: '#334155', color: '#fff' },
  card: { backgroundColor: '#1e293b', padding: '18px', borderRadius: '16px', border: '1px solid #334155' },
  label: { display: 'block', fontSize: '13px', fontWeight: '600', color: '#cbd5e1', marginBottom: '8px', marginTop: '14px' },
  textarea: { width: '100%', backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: '12px', padding: '12px', color: '#fff', fontSize: '14px', boxSizing: 'border-box', outline: 'none' },
  pillRow: { display: 'flex', flexWrap: 'wrap', gap: '8px' },
  pill: { backgroundColor: '#0f172a', color: '#94a3b8', border: '1px solid #334155', padding: '6px 12px', borderRadius: '20px', fontSize: '12px', cursor: 'pointer' },
  activePill: { backgroundColor: '#a855f7', color: '#fff', borderColor: '#a855f7', fontWeight: '600' },
  generateBtn: { width: '100%', marginTop: '20px', padding: '14px', borderRadius: '12px', border: 'none', background: 'linear-gradient(to right, #ec4899, #8b5cf6)', color: '#fff', fontSize: '15px', fontWeight: '700', cursor: 'pointer' },
  resultsArea: { marginTop: '20px' },
  sectionTitle: { fontSize: '16px', color: '#e2e8f0', marginTop: '20px', marginBottom: '10px' },
  resultCard: { backgroundColor: '#1e293b', padding: '14px', borderRadius: '12px', border: '1px solid #334155', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', marginBottom: '10px' },
  resultText: { margin: 0, fontSize: '14px', lineHeight: '1.5', color: '#f1f5f9' },
  hashtagText: { margin: 0, fontSize: '13px', lineHeight: '1.6', color: '#38bdf8' },
  actionGroup: { display: 'flex', gap: '6px', flexShrink: 0 },
  iconBtn: { backgroundColor: '#0f172a', border: '1px solid #334155', color: '#cbd5e1', padding: '6px 10px', borderRadius: '8px', cursor: 'pointer', fontSize: '14px' },
  emptyText: { textAlign: 'center', color: '#94a3b8', fontSize: '14px', marginTop: '40px' }
};