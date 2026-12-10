import React, { useMemo, useRef, useState } from "react";
import {
  MessageCircle, Music2, Search, Plus, Settings, UserRound, Shield,
  Palette, Sun, Moon, Menu, X, Send, Heart, SkipBack, SkipForward,
  Play, Pause, Upload, Headphones, Users, MoreHorizontal, ChevronRight
} from "lucide-react";

const initialChats = [
  { id: 1, name: "Общий чат", text: "Добро пожаловать в Vexran 👋", time: "сейчас", color: "violet", unread: 2 },
  { id: 2, name: "Друзья", text: "Увидимся вечером?", time: "12:41", color: "blue", unread: 0 },
  { id: 3, name: "Музыка", text: "Новый плейлист уже тут", time: "Вчера", color: "pink", unread: 0 }
];

const tracks = [
  { title: "Midnight City", artist: "M83", duration: "4:03" },
  { title: "After Dark", artist: "Mr.Kitty", duration: "4:17" },
  { title: "The Less I Know The Better", artist: "Tame Impala", duration: "3:36" }
];

export default function App() {
  const [dark, setDark] = useState(true);
  const [drawer, setDrawer] = useState(false);
  const [activeChat, setActiveChat] = useState(1);
  const [chats, setChats] = useState(initialChats);
  const [messages, setMessages] = useState({
    1: [{ id: 1, author: "Vexran", body: "Добро пожаловать в Vexran! Это твой общий чат.", mine: false, time: "14:20" }],
    2: [{ id: 2, author: "Алекс", body: "Увидимся вечером?", mine: false, time: "12:41" }],
    3: [{ id: 3, author: "Vexran", body: "Делимся любимой музыкой 🎧", mine: false, time: "Вчера" }]
  });
  const [draft, setDraft] = useState("");
  const [trackIndex, setTrackIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [favorite, setFavorite] = useState(false);
  const [query, setQuery] = useState("");
  const [panel, setPanel] = useState("chat");
  const [showSettings, setShowSettings] = useState(false);
  const [username, setUsername] = useState("Гость");
  const [editingName, setEditingName] = useState(false);
  const [notice, setNotice] = useState("");
  const fileRef = useRef(null);

  const currentChat = chats.find(c => c.id === activeChat) || chats[0];
  const visibleChats = useMemo(() => chats.filter(c => c.name.toLowerCase().includes(query.toLowerCase())), [chats, query]);
  const currentMessages = messages[activeChat] || [];

  function sendMessage(e) {
    e.preventDefault();
    const value = draft.trim();
    if (!value) return;
    const next = { id: Date.now(), author: username, body: value, mine: true, time: new Date().toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" }) };
    setMessages(prev => ({ ...prev, [activeChat]: [...(prev[activeChat] || []), next] }));
    setChats(prev => prev.map(c => c.id === activeChat ? { ...c, text: value, time: "сейчас" } : c));
    setDraft("");
  }

  function changeTrack(direction) {
    setTrackIndex(i => (i + direction + tracks.length) % tracks.length);
    setPlaying(true);
    setFavorite(false);
  }

  function addChat() {
    const id = Date.now();
    const chat = { id, name: `Новый чат ${chats.length}`, text: "Чат создан", time: "сейчас", color: "green", unread: 0 };
    setChats(prev => [...prev, chat]);
    setMessages(prev => ({ ...prev, [id]: [] }));
    setActiveChat(id);
    setDrawer(false);
  }

  function uploadFile(file) {
    if (!file) return;
    setNotice(`Выбран файл: ${file.name}. Загрузка на сервер появится после подключения backend.`);
    window.setTimeout(() => setNotice(""), 4500);
  }

  return (
    <div className={dark ? "app dark" : "app light"}>
      <header className="topbar">
        <button className="icon-btn menu-btn" onClick={() => setDrawer(true)} aria-label="Открыть чаты"><Menu /></button>
        <a className="brand" href="#" onClick={e => e.preventDefault()}><span className="brand-mark">V</span><span>vexran</span></a>
        <div className="top-actions">
          <button className="player-mini" onClick={() => setPanel("music")}>
            <span className="album"><Music2 size={17}/></span>
            <span className="track-mini"><b>{tracks[trackIndex].title}</b><small>{tracks[trackIndex].artist}</small></span>
            <span className="mini-play" onClick={e => { e.stopPropagation(); setPlaying(!playing); }}>{playing ? <Pause size={15}/> : <Play size={15}/>}</span>
          </button>
          <button className="icon-btn" onClick={() => setShowSettings(true)} aria-label="Настройки"><Settings /></button>
          <button className="avatar" onClick={() => setShowSettings(true)}>{username.slice(0,1).toUpperCase()}</button>
        </div>
      </header>

      <main className="workspace">
        <aside className="rail">
          <button className={`rail-btn ${panel === "chat" ? "selected" : ""}`} onClick={() => setPanel("chat")} title="Чаты"><MessageCircle /></button>
          <button className={`rail-btn ${panel === "music" ? "selected" : ""}`} onClick={() => setPanel("music")} title="Музыка"><Headphones /></button>
          <div className="rail-spacer" />
          <button className="rail-btn" onClick={() => setShowSettings(true)} title="Настройки"><Settings /></button>
        </aside>

        <section className="main-area">
          {panel === "chat" ? (
            <>
              <div className="chat-heading">
                <div><div className="eyebrow">VEXRAN COMMUNITY</div><h1>{currentChat?.name || "Общий чат"}</h1><p>Общайся, делись идеями и оставайся на связи.</p></div>
                <div className="online-pill"><span/> В сети</div>
              </div>
              <div className="messages">
                <div className="day-label"><span>Сегодня</span></div>
                {currentMessages.map(msg => (
                  <div className={`message-row ${msg.mine ? "mine" : ""}`} key={msg.id}>
                    {!msg.mine && <div className="message-avatar">{msg.author.slice(0,1)}</div>}
                    <div className="message-content">
                      {!msg.mine && <div className="message-author">{msg.author}</div>}
                      <div className="bubble">{msg.body}</div>
                      <div className="message-time">{msg.time}</div>
                    </div>
                  </div>
                ))}
                {currentMessages.length === 0 && <div className="empty-chat"><MessageCircle size={30}/><b>Здесь пока тихо</b><span>Отправь первое сообщение.</span></div>}
              </div>
              <form className="composer" onSubmit={sendMessage}>
                <button type="button" className="attach-btn" onClick={() => fileRef.current?.click()} title="Прикрепить файл"><Plus/></button>
                <input ref={fileRef} type="file" hidden onChange={e => uploadFile(e.target.files?.[0])}/>
                <input value={draft} onChange={e => setDraft(e.target.value)} placeholder={`Написать в «${currentChat?.name || "чат"}»...`} />
                <button className="send-btn" type="submit" disabled={!draft.trim()}><Send size={18}/></button>
              </form>
            </>
          ) : (
            <div className="music-page">
              <div className="eyebrow">YOUR SOUNDSPACE</div><h1>Музыка</h1><p className="subheading">Твой звук. Твоё настроение.</p>
              <div className="music-feature">
                <div className="cover-art"><div className="cover-orb"/><Music2 size={48}/><span>VEXRAN</span></div>
                <div className="music-info"><div className="eyebrow">СЕЙЧАС ИГРАЕТ</div><h2>{tracks[trackIndex].title}</h2><p>{tracks[trackIndex].artist}</p><div className="progress"><span/></div><div className="duration"><span>1:24</span><span>{tracks[trackIndex].duration}</span></div>
                  <div className="player-controls"><button onClick={() => changeTrack(-1)}><SkipBack/></button><button className="big-play" onClick={() => setPlaying(!playing)}>{playing ? <Pause/> : <Play/>}</button><button onClick={() => changeTrack(1)}><SkipForward/></button><button className={favorite ? "liked" : ""} onClick={() => setFavorite(!favorite)}><Heart fill={favorite ? "currentColor" : "none"}/></button></div>
                </div>
              </div>
              <div className="section-title"><h3>Популярное</h3><span>ДЕМО-ПОДБОРКА</span></div>
              <div className="track-list">{tracks.map((track, i) => <button className={`track-row ${trackIndex === i ? "active-track" : ""}`} key={track.title} onClick={() => { setTrackIndex(i); setPlaying(true); }}><span className="track-number">{String(i+1).padStart(2,"0")}</span><span className="track-icon"><Music2 size={17}/></span><span className="track-name"><b>{track.title}</b><small>{track.artist}</small></span><span className="track-duration">{track.duration}</span><Play size={15}/></button>)}</div>
              <button className="upload-music" onClick={() => fileRef.current?.click()}><Upload size={18}/> Добавить свою музыку</button>
              <input ref={fileRef} type="file" accept="audio/*" hidden onChange={e => uploadFile(e.target.files?.[0])}/>
              <p className="spotify-note">Поиск Spotify и настоящее воспроизведение подключаются через API на следующем этапе.</p>
            </div>
          )}
        </section>
      </main>

      {drawer && <div className="overlay" onMouseDown={e => { if (e.target === e.currentTarget) setDrawer(false); }}>
        <aside className="drawer">
          <div className="drawer-head"><div><div className="eyebrow">VEXRAN</div><h2>Твои чаты</h2></div><button className="icon-btn" onClick={() => setDrawer(false)}><X/></button></div>
          <div className="search-box"><Search size={17}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Поиск чатов"/></div>
          <button className="new-chat" onClick={addChat}><Plus size={17}/> Создать чат</button>
          <div className="chat-list">{visibleChats.map(chat => <button key={chat.id} className={`chat-item ${activeChat === chat.id ? "active" : ""}`} onClick={() => { setActiveChat(chat.id); setPanel("chat"); setDrawer(false); }}><span className={`chat-icon ${chat.color}`}><MessageCircle size={18}/></span><span className="chat-meta"><b>{chat.name}</b><small>{chat.text}</small></span><span className="chat-side"><small>{chat.time}</small>{chat.unread > 0 && <i>{chat.unread}</i>}</span></button>)}</div>
          <div className="drawer-footer"><div className="avatar">{username.slice(0,1).toUpperCase()}</div><div><b>{username}</b><small>Мой профиль</small></div><button className="icon-btn" onClick={() => { setDrawer(false); setShowSettings(true); }}><Settings size={18}/></button></div>
        </aside>
      </div>}

      {showSettings && <div className="modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) setShowSettings(false); }}><section className="settings-modal">
        <div className="modal-head"><div><div className="eyebrow">PERSONAL SPACE</div><h2>Настройки</h2></div><button className="icon-btn" onClick={() => setShowSettings(false)}><X/></button></div>
        <div className="settings-section"><div className="settings-icon"><UserRound/></div><div className="settings-copy"><b>Профиль</b><small>Имя, которое видят другие</small></div><div className="profile-edit">{editingName ? <input value={username} onChange={e => setUsername(e.target.value)} onKeyDown={e => e.key === "Enter" && setEditingName(false)} autoFocus/> : <span>{username}</span>}<button onClick={() => setEditingName(!editingName)}>{editingName ? "Готово" : "Изменить"}</button></div></div>
        <div className="settings-section"><div className="settings-icon"><Palette/></div><div className="settings-copy"><b>Оформление</b><small>Выбери тему интерфейса</small></div><button className="theme-toggle" onClick={() => setDark(!dark)}>{dark ? <><Moon size={16}/> Тёмная</> : <><Sun size={16}/> Светлая</>} <ChevronRight size={16}/></button></div>
        <div className="settings-section"><div className="settings-icon"><Shield/></div><div className="settings-copy"><b>Приватность</b><small>Настройки безопасности</small></div><span className="soon">Скоро</span></div>
        <div className="settings-foot">Vexran Web · демо-версия 1.0</div>
      </section></div>}
      {notice && <div className="toast">{notice}</div>}
    </div>
  );
}