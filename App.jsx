import React, { useMemo, useState } from 'react';
import {
  MessageCircle, Search, Plus, Send, Music2, Play, Pause, SkipBack, SkipForward,
  Heart, Download, Settings, Shield, UserRound, Palette, Bell, Lock, ChevronLeft,
  ChevronRight, X, Menu, MoreHorizontal, Paperclip, Smile, Mic, Image, LogOut,
  Headphones, Sparkles, Check, Globe, Mail, Moon, Sun, Volume2, ListMusic
} from 'lucide-react';

const initialChats = [
  {id:1,name:'Общий чат',avatar:'V',color:'#7966ed',preview:'Добро пожаловать в Vexran!',time:'сейчас',online:true},
  {id:2,name:'Алекс',avatar:'A',color:'#d88968',preview:'Как тебе новый интерфейс?',time:'12:42',online:true},
  {id:3,name:'Дизайн-команда',avatar:'D',color:'#4caa91',preview:'Макеты готовы ✨',time:'Вчера',online:false},
  {id:4,name:'Музыка 🎧',avatar:'♫',color:'#bd6bba',preview:'Этот трек просто топ',time:'Пн',online:false}
];
const tracks = [
  {title:'Midnight City',artist:'M83',duration:'4:03',cover:'🌃'},
  {title:'After Dark',artist:'Mr.Kitty',duration:'4:17',cover:'🌙'},
  {title:'Resonance',artist:'HOME',duration:'3:32',cover:'🌆'},
  {title:'The Perfect Girl',artist:'Mareux',duration:'3:14',cover:'🪩'}
];
const countries=['Украина','Польша','Германия','США','Великобритания','Франция','Канада','Другая страна'];

function Avatar({name='V',color='#7966ed',size='md'}) {
  return <div className={`avatar ${size}`} style={{'--avatar-color':color}}>{name.slice(0,1).toUpperCase()}</div>;
}

function Auth({onDone}) {
  const [step,setStep]=useState(0), [email,setEmail]=useState(''), [country,setCountry]=useState('Украина'),
    [code,setCode]=useState(''), [username,setUsername]=useState('');
  const [error,setError]=useState('');
  const next=()=>{
    setError('');
    if(step===0 && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){setError('Введи корректную почту.');return;}
    if(step===2 && code.length!==6){setError('Введи 6 цифр.');return;}
    if(step===3 && username.trim().length<3){setError('Username должен содержать минимум 3 символа.');return;}
    if(step===3){onDone(username.trim(),email);return;}
    setStep(s=>s+1);
  };
  return <div className="auth-shell">
    <div className="auth-glow glow-one"/><div className="auth-glow glow-two"/>
    <div className="auth-card">
      <div className="brand-mark">V</div><div className="brand-name">vexran<span>.</span></div>
      <div className="auth-progress">{[0,1,2,3].map((n)=><i key={n} className={step>=n?'active':''}/>)}</div>
      <div className="eyebrow">ТВОЁ ПРОСТРАНСТВО</div>
      <h1>{['Добро пожаловать','Выбери страну','Проверь почту','Как тебя называть?'][step]}</h1>
      <p className="muted">{['Войди или создай аккаунт Vexran.','Укажи страну, в которой находишься.','Введи код подтверждения из письма.','Придумай уникальный username.'][step]}</p>
      {step===0&&<label className="field-label">Электронная почта<div className="input-wrap"><Mail size={18}/><input value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com" type="email" onKeyDown={e=>e.key==='Enter'&&next()}/></div></label>}
      {step===1&&<label className="field-label">Страна<div className="input-wrap"><Globe size={18}/><select value={country} onChange={e=>setCountry(e.target.value)}>{countries.map(c=><option key={c}>{c}</option>)}</select></div></label>}
      {step===2&&<><div className="mail-icon"><Mail size={25}/></div><div className="code-inputs"><input aria-label="Код подтверждения" maxLength={6} value={code} onChange={e=>setCode(e.target.value.replace(/\D/g,''))} placeholder="••••••" /></div><p className="hint">Демо-режим: реальная отправка письма будет подключена позже. Для макета введи любые 6 цифр.</p></>}
      {step===3&&<label className="field-label">Username<div className="input-wrap"><span className="at">@</span><input value={username} onChange={e=>setUsername(e.target.value.replace(/\s/g,''))} placeholder="yourname" onKeyDown={e=>e.key==='Enter'&&next()}/></div></label>}
      {error&&<div className="error">{error}</div>}
      <button className="primary-btn wide" onClick={next}>{step===3?'Открыть Vexran':'Продолжить'} <ChevronRight size={18}/></button>
      {step>0&&<button className="back-btn" onClick={()=>{setStep(s=>s-1);setError('')}}><ChevronLeft size={16}/> Назад</button>}
      <div className="auth-footer">Продолжая, ты принимаешь условия использования Vexran.</div>
    </div>
    <div className="auth-bottom">MESSAGES · MUSIC · YOUR SPACE</div>
  </div>;
}

function App() {
  const [user,setUser]=useState(null), [theme,setTheme]=useState('dark'), [activeChat,setActiveChat]=useState(1);
  const [chats,setChats]=useState(initialChats), [messages,setMessages]=useState({1:[{id:1,from:'Vexran',text:'Привет! Добро пожаловать в Vexran 👋',time:'только что',mine:false},{id:2,from:'Vexran',text:'Это твой первый чат. Напиши что-нибудь!',time:'только что',mine:false}]}), [draft,setDraft]=useState('');
  const [drawer,setDrawer]=useState(false), [panel,setPanel]=useState('chat'), [settingsTab,setSettingsTab]=useState('profile');
  const [musicOpen,setMusicOpen]=useState(false), [playing,setPlaying]=useState(false), [trackIndex,setTrackIndex]=useState(0), [favorite,setFavorite]=useState([]);
  const [musicQuery,setMusicQuery]=useState(''), [profileName,setProfileName]=useState(''), [bioText,setBioText]=useState('На связи в Vexran ✨');
  const [notifications,setNotifications]=useState(true), [privateMode,setPrivateMode]=useState(false);
  const [search,setSearch]=useState('');
  const current=chats.find(c=>c.id===activeChat)||chats[0];
  const filtered=useMemo(()=>chats.filter(c=>c.name.toLowerCase().includes(search.toLowerCase())),[chats,search]);
  const send=()=>{
    if(!draft.trim())return;
    const msg={id:Date.now(),from:user?.name||'Ты',text:draft.trim(),time:new Date().toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit'}),mine:true};
    setMessages(m=>({...m,[activeChat]:[...(m[activeChat]||[]),msg]}));setDraft('');
  };
  const selectChat=id=>{setActiveChat(id);setPanel('chat');setDrawer(false)};
  const nextTrack=dir=>{setTrackIndex(i=>(i+dir+tracks.length)%tracks.length);setPlaying(true)};
  const toggleFav=title=>setFavorite(f=>f.includes(title)?f.filter(x=>x!==title):[...f,title]);
  const track=tracks[trackIndex];
  if(!user)return <Auth onDone={(name,email)=>{setUser({name,email});setProfileName(name)}}/>;
  return <div className={`app ${theme}`} data-theme={theme}>
    <aside className="rail">
      <div className="rail-logo">V</div>
      <button className={`rail-btn ${panel==='chat'?'selected':''}`} title="Чаты" onClick={()=>{setPanel('chat');setDrawer(true)}}><MessageCircle/></button>
      <button className={`rail-btn ${panel==='music'?'selected':''}`} title="Музыка" onClick={()=>{setPanel('music');setMusicOpen(true)}}><Music2/></button>
      <div className="rail-spacer"/>
      <button className="rail-btn" title="Настройки" onClick={()=>{setPanel('settings');setSettingsTab('profile')}}><Settings/></button>
      <button className="rail-user" onClick={()=>{setPanel('settings');setSettingsTab('profile')}}><Avatar name={profileName||user.name}/></button>
    </aside>

    {drawer&&<><div className="drawer-scrim" onClick={()=>setDrawer(false)}/><aside className="chat-drawer">
      <div className="drawer-head"><div><div className="eyebrow">ТВОЁ ОБЩЕНИЕ</div><h2>Сообщения</h2></div><button className="icon-btn" onClick={()=>setDrawer(false)}><X/></button></div>
      <div className="search-box"><Search size={17}/><input placeholder="Найти чат..." value={search} onChange={e=>setSearch(e.target.value)}/></div>
      <div className="drawer-section"><span>ВСЕ ЧАТЫ</span><button className="tiny-add" onClick={()=>{const id=Date.now();setChats(c=>[{id,name:'Новый чат',avatar:'N',color:'#6b91db',preview:'Новый диалог',time:'сейчас'},...c]);selectChat(id)}}><Plus size={16}/></button></div>
      <div className="chat-list">{filtered.map(c=><button key={c.id} className={`chat-row ${activeChat===c.id?'active':''}`} onClick={()=>selectChat(c.id)}><div className="avatar-wrap"><Avatar name={c.avatar} color={c.color}/>{c.online&&<i className="online-dot"/>}</div><div className="chat-row-text"><strong>{c.name}</strong><span>{c.preview}</span></div><small>{c.time}</small></button>)}</div>
      <div className="drawer-bottom"><Sparkles size={16}/> Vexran — твой мир общения</div>
    </aside></>}

    <main className="main-area">
      <header className="topbar">
        <div className="top-left"><button className="icon-btn menu-trigger" onClick={()=>setDrawer(true)}><Menu/></button><div className="crumb"><span>Vexran</span><ChevronRight size={14}/><b>{panel==='settings'?'Настройки':panel==='music'?'Музыка':current.name}</b></div></div>
        <div className="top-actions">
          <button className={`music-pill ${musicOpen?'on':''}`} onClick={()=>setMusicOpen(v=>!v)}><span className="music-eq">♫</span><span className="music-pill-title">{track.title}</span>{playing?<Pause size={15}/>:<Play size={15}/>}</button>
          <button className="icon-btn theme-btn" title="Сменить тему" onClick={()=>setTheme(t=>t==='dark'?'light':'dark')}>{theme==='dark'?<Sun/>:<Moon/>}</button>
          <button className="profile-mini" onClick={()=>{setPanel('settings');setSettingsTab('profile')}}><Avatar name={profileName||user.name} size="sm"/></button>
        </div>
      </header>

      {panel==='chat'&&<section className="chat-view">
        <div className="chat-heading"><div className="heading-avatar"><Avatar name={current.avatar} color={current.color} size="lg"/></div><div><h2>{current.name}</h2><span className="status-line"><i className={current.online?'online-dot':'offline-dot'}/>{current.online?'в сети':'был(а) недавно'}</span></div><div className="heading-actions"><button className="icon-btn"><Search/></button><button className="icon-btn"><MoreHorizontal/></button></div></div>
        <div className="messages-area"><div className="date-chip">Сегодня</div>{(messages[activeChat]||[]).map(m=><div key={m.id} className={`message-line ${m.mine?'mine':''}`}><div className="message-bubble">{!m.mine&&<b>{m.from}</b>}<p>{m.text}</p><small>{m.time}{m.mine&&<Check size={12}/>}</small></div></div>)}
          {activeChat!==1&&(messages[activeChat]||[]).length===0&&<div className="empty-chat"><div className="empty-icon"><MessageCircle/></div><h3>Начни разговор</h3><p>Напиши первое сообщение в этом чате.</p></div>}
        </div>
        <div className="composer"><button className="icon-btn attach-btn" title="Прикрепить файл"><Paperclip/></button><button className="icon-btn attach-btn" title="Изображение"><Image/></button><div className="composer-input"><input value={draft} onChange={e=>setDraft(e.target.value)} placeholder="Написать сообщение..." onKeyDown={e=>e.key==='Enter'&&!e.shiftKey&&(e.preventDefault(),send())}/><button className="icon-btn"><Smile/></button></div><button className="send-btn" onClick={send}><Send size={18}/></button></div>
      </section>}

      {panel==='music'&&<section className="content-page"><div className="page-kicker">ТВОЙ ЗВУК</div><h1>Музыка</h1><p className="muted">Слушай любимое, сохраняй треки и открывай новое.</p><div className="music-search"><Search/><input value={musicQuery} onChange={e=>setMusicQuery(e.target.value)} placeholder="Поиск треков или исполнителей..."/></div><div className="section-title"><h3>Популярное в Vexran</h3><span>ДЕМО-КАТАЛОГ</span></div><div className="track-list">{tracks.filter(t=>(t.title+t.artist).toLowerCase().includes(musicQuery.toLowerCase())).map(t=><TrackRow key={t.title} track={t} active={track.title===t.title} playing={playing} favorite={favorite.includes(t.title)} onPlay={()=>{setTrackIndex(tracks.indexOf(t));setPlaying(true)}} onFav={()=>toggleFav(t.title)}/>)}</div><div className="upload-card"><div className="upload-icon"><Download/></div><div><h3>Твоя музыка</h3><p>Загружай аудиофайлы с устройства. Подключение загрузки добавим на следующем этапе.</p></div><button className="secondary-btn" onClick={()=>document.getElementById('audio-upload')?.click()}>Выбрать файл</button><input id="audio-upload" type="file" accept="audio/*" hidden onChange={e=>e.target.files?.[0]&&alert('Файл выбран: '+e.target.files[0].name+'. Реальное воспроизведение подключим позже.')}/></div></section>}

      {panel==='settings'&&<section className="settings-page"><div className="page-kicker">ПЕРСОНАЛИЗАЦИЯ</div><h1>Настройки</h1><div className="settings-layout"><nav className="settings-nav">
        {[['profile',UserRound,'Профиль'],['privacy',Shield,'Конфиденциальность'],['appearance',Palette,'Внешний вид'],['notifications',Bell,'Уведомления'],['account',Lock,'Аккаунт']].map(([id,Icon,label])=><button key={id} className={settingsTab===id?'active':''} onClick={()=>setSettingsTab(id)}><Icon size={18}/>{label}<ChevronRight size={15}/></button>)}
      </nav><div className="settings-content">
        {settingsTab==='profile'&&<><h2>Твой профиль</h2><p className="muted">Так тебя видят другие пользователи Vexran.</p><div className="profile-edit"><Avatar name={profileName||user.name} size="xl"/><div><strong>{profileName||user.name}</strong><span>@{user.name}</span><button className="text-btn" onClick={()=>alert('Загрузка аватара будет подключена позже.')}>Изменить аватар</button></div></div><label className="field-label">Имя пользователя<input className="plain-input" value={profileName} onChange={e=>setProfileName(e.target.value)}/></label><label className="field-label">О себе<textarea className="plain-input textarea" value={bioText} onChange={e=>setBioText(e.target.value)}/></label><div className="info-row"><span>Email</span><b>{user.email}</b></div><button className="primary-btn" onClick={()=>alert('Изменения сохранены в демо-сессии.')}>Сохранить изменения</button></>}
        {settingsTab==='privacy'&&<><h2>Конфиденциальность</h2><p className="muted">Управляй тем, что видят другие.</p><SettingToggle icon={Lock} title="Приватный профиль" desc="Только одобренные контакты смогут видеть профиль." value={privateMode} onChange={setPrivateMode}/><SettingToggle icon={UserRound} title="Показывать статус онлайн" desc="Разрешить контактам видеть, когда ты в сети." value={!privateMode} onChange={v=>setPrivateMode(!v)}/><SettingToggle icon={MessageCircle} title="Разрешить сообщения от всех" desc="Настройка доступности входящих сообщений." value={!privateMode} onChange={v=>setPrivateMode(!v)}/></>}
        {settingsTab==='appearance'&&<><h2>Внешний вид</h2><p className="muted">Настрой Vexran под себя.</p><div className="theme-options"><button className={theme==='dark'?'chosen':''} onClick={()=>setTheme('dark')}><div className="theme-preview dark-preview"><span/></div><b>Тёмная</b>{theme==='dark'&&<Check size={16}/>}</button><button className={theme==='light'?'chosen':''} onClick={()=>setTheme('light')}><div className="theme-preview light-preview"><span/></div><b>Светлая</b>{theme==='light'&&<Check size={16}/>}</button></div><div className="info-row"><span>Акцентный цвет</span><span className="accent-dots"><i/><i/><i/><i/></span></div></>}
        {settingsTab==='notifications'&&<><h2>Уведомления</h2><p className="muted">Выбери, о чём Vexran будет сообщать.</p><SettingToggle icon={Bell} title="Push-уведомления" desc="Уведомления о новых сообщениях." value={notifications} onChange={setNotifications}/><SettingToggle icon={Volume2} title="Звуки приложения" desc="Звуковой сигнал при новых событиях." value={notifications} onChange={setNotifications}/></>}
        {settingsTab==='account'&&<><h2>Аккаунт</h2><p className="muted">Управление твоей учётной записью.</p><div className="info-row"><span>Электронная почта</span><b>{user.email}</b></div><div className="info-row"><span>Username</span><b>@{user.name}</b></div><div className="danger-zone"><h3>Выйти из аккаунта</h3><p>Ты вернёшься на экран входа. Данные демо-сессии не сохраняются.</p><button className="danger-btn" onClick={()=>setUser(null)}><LogOut size={16}/> Выйти</button></div></>}
      </div></div></section>}

      <footer className="bottom-status"><span><i className="online-dot"/> Все системы работают</span><span>VEXRAN PREVIEW <b>0.1.0</b></span></footer>
    </main>

    {musicOpen&&<div className="music-popover"><div className="music-pop-head"><div><span className="page-kicker">СЕЙЧАС ИГРАЕТ</span><h3>Твой плеер</h3></div><button className="icon-btn" onClick={()=>setMusicOpen(false)}><X size={17}/></button></div><div className="now-playing"><div className="album-art">{track.cover}</div><div className="now-track"><b>{track.title}</b><span>{track.artist}</span><div className="progress"><i/></div><div className="track-times"><span>1:24</span><span>{track.duration}</span></div></div></div><div className="player-controls"><button className="icon-btn" onClick={()=>nextTrack(-1)}><SkipBack/></button><button className="play-main" onClick={()=>setPlaying(p=>!p)}>{playing?<Pause fill="currentColor"/>:<Play fill="currentColor"/>}</button><button className="icon-btn" onClick={()=>nextTrack(1)}><SkipForward/></button><button className={`icon-btn ${favorite.includes(track.title)?'liked':''}`} onClick={()=>toggleFav(track.title)}><Heart fill={favorite.includes(track.title)?'currentColor':'none'}/></button></div><div className="popover-bottom"><button onClick={()=>{setPanel('music');setMusicOpen(false)}}><ListMusic size={15}/> Открыть библиотеку</button><span><Volume2 size={15}/> 80%</span></div><div className="spotify-note">Поиск Spotify и синхронизация плейлистов появятся после подключения API.</div></div>}
  </div>;
}

function TrackRow({track,active,playing,favorite,onPlay,onFav}) {
  return <div className={`track-row ${active?'playing-track':''}`}><div className="track-cover">{track.cover}</div><button className="track-info" onClick={onPlay}><b>{track.title}</b><span>{track.artist}</span></button><span className="track-duration">{track.duration}</span><button className={`icon-btn heart-btn ${favorite?'liked':''}`} onClick={onFav}><Heart size={17} fill={favorite?'currentColor':'none'}/></button><button className="small-play" onClick={onPlay}>{active&&playing?<Pause size={15}/>:<Play size={15}/>}</button></div>;
}
function SettingToggle({icon:Icon,title,desc,value,onChange}) {
  return <div className="setting-toggle"><div className="setting-icon"><Icon size={18}/></div><div className="setting-copy"><b>{title}</b><span>{desc}</span></div><button className={`switch ${value?'on':''}`} role="switch" aria-checked={value} onClick={()=>onChange(!value)}><i/></button></div>;
}
export default App;
