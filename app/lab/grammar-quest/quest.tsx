"use client";

import { useEffect, useState } from "react";
import "./quest.css";

type Question = { prompt: string; options: [string,string,string]; answer: number; why: string };
const topics: { id:string; icon:string; title:string; subtitle:string; questions:Question[] }[] = [
  {id:"past",icon:"⏰",title:"Past tense",subtitle:"过去式 · 拼写和时态判断",questions:[
    {prompt:"Yesterday, Mia ___ a new book. (take)",options:["taked","took","takes"],answer:1,why:"take 的过去式是不规则变化 took。"},
    {prompt:"Last weekend, we ___ the zoo. (visit)",options:["visited","visitted","visit"],answer:0,why:"visit 加 -ed，不双写 t。"},
    {prompt:"The children ___ a party two days ago. (plan)",options:["planed","plans","planned"],answer:2,why:"plan 的过去式要双写 n，再加 -ed。"},
    {prompt:"Yesterday, she ___ the game. (enjoy)",options:["enjoied","enjoyed","enjoys"],answer:1,why:"enjoy 是元音字母 + y，直接加 -ed。"},
    {prompt:"She ___ her rabbit every morning. (feed)",options:["feeds","fed","feed"],answer:0,why:"every morning 表示习惯；she 作主语时用 feeds。"},
    {prompt:"When the bell rang, the children ___ outside. (run)",options:["run","runs","ran"],answer:2,why:"rang 提示事情发生在过去；run 的过去式是 ran。"},
    {prompt:"Yesterday, Dad ___ the car. (stop)",options:["stopped","stoped","stops"],answer:0,why:"stop 符合双写规则：stopped。"},
    {prompt:"My sister usually ___ to school. (walk)",options:["walked","walks","walk"],answer:1,why:"usually 表示经常发生；my sister 是第三人称单数。"},
  ]},
  {id:"nouns",icon:"🦊",title:"Noun detective",subtitle:"可数与不可数名词",questions:[
    {prompt:"We built ___ in the forest.",options:["a shelter","shelter","shelters"],answer:0,why:"具体的一座庇护所是可数的：a shelter。"},
    {prompt:"Animals need food, water and ___.",options:["a shelter","shelters","shelter"],answer:2,why:"这里泛指庇护，shelter 作不可数名词。"},
    {prompt:"Mia won ___ last year.",options:["competition","a competition","competitions"],answer:1,why:"一场具体的比赛可数：a competition。"},
    {prompt:"There is ___ for food among animals.",options:["a competition","competitions","competition"],answer:2,why:"这里指抽象的竞争，competition 不可数。"},
    {prompt:"A rabbit has ___ that includes grass.",options:["a diet","diet","diets"],answer:0,why:"一种具体的饮食结构可以说 a diet。"},
    {prompt:"Wolves and foxes have different ___.",options:["diet","a diet","diets"],answer:2,why:"不同的饮食结构，用复数 diets。"},
  ]},
  {id:"compare",icon:"📏",title:"Compare & shine",subtitle:"原级 · 比较级 · 最高级",questions:[
    {prompt:"The fox is ___ than the wolf. (small)",options:["small","smaller","smallest"],answer:1,why:"than 提示比较两者，用比较级 smaller。"},
    {prompt:"This is the ___ animal of them all. (big)",options:["bigger","big","biggest"],answer:2,why:"the 和 of them all 提示最高级；big 要双写 g。"},
    {prompt:"A rabbit is ___. (small)",options:["small","smaller","smallest"],answer:0,why:"只描述兔子的特点，用形容词原级 small。"},
    {prompt:"This story is ___ than that one. (interesting)",options:["interestinger","more interesting","most interesting"],answer:1,why:"较长的形容词比较级通常用 more interesting。"},
    {prompt:"The mouse is the ___ of the three. (happy)",options:["happyest","happier","happiest"],answer:2,why:"最高级：辅音字母 + y，变 y 为 i，再加 -est。"},
    {prompt:"This is the ___ idea. (good)",options:["goodest","better","best"],answer:2,why:"good 的最高级是不规则变化 best。"},
    {prompt:"The path is ___ than before. (wide)",options:["wider","wideer","widest"],answer:0,why:"wide 以 e 结尾，比较级只加 -r。"},
    {prompt:"That is the ___ star. (bright)",options:["brighest","brightest","brighter"],answer:1,why:"bright 的最高级是 brightest，别漏掉 t。"},
  ]},
];
const roundSize=5;
const levels=["Explorer","Star seeker","Grammar champion"];
export default function GrammarQuest(){
  const [topic,setTopic]=useState<(typeof topics)[number]|null>(null),[order,setOrder]=useState<number[]>([]),[index,setIndex]=useState(0),[selected,setSelected]=useState<number|null>(null),[score,setScore]=useState(0),[done,setDone]=useState(false),[level,setLevel]=useState(0),[total,setTotal]=useState(0);
  const [nickname,setNickname]=useState(""); const [nameInput,setNameInput]=useState(""); const [nameReady,setNameReady]=useState(false); const [leaderboard,setLeaderboard]=useState<{playerName:string;score:number}[]>([]); const [boardError,setBoardError]=useState(false);
  useEffect(()=>{const saved=localStorage.getItem("miazNickname")||"";setNameInput(saved);setNameReady(true)},[]);
  async function loadBoard(){try{const response=await fetch("/api/scores?game=grammar-quest");if(!response.ok)throw Error();const data=await response.json();setLeaderboard(data.leaderboard||[]);setBoardError(false)}catch{setBoardError(true)}}
  useEffect(()=>{if(nickname)void loadBoard()},[nickname]);
  function confirmName(e:React.FormEvent){e.preventDefault();const value=nameInput.normalize("NFKC").trim().replace(/\s+/g," ");if(!value||value.length>16||/[<>\u0000-\u001f\u007f]/u.test(value))return;localStorage.setItem("miazNickname",value);setNickname(value)}
  async function submitFinal(points:number){try{await fetch("/api/scores",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({gameId:"grammar-quest",nickname,score:points})});await loadBoard()}catch{setBoardError(true)}}
  function begin(t:(typeof topics)[number],nextLevel=0){setTopic(t);setOrder([...t.questions.keys()].sort(()=>Math.random()-.5).slice(0,roundSize));setIndex(0);setSelected(null);setScore(0);setDone(false);setLevel(nextLevel);if(nextLevel===0)setTotal(0)}
  function choose(i:number){if(selected!==null||!topic)return;setSelected(i);if(i===topic.questions[order[index]].answer)setScore(s=>s+1)}
  function next(){if(index===roundSize-1){const points=total+score;setTotal(points);setDone(true);if(level===2)void submitFinal(points)}else{setIndex(i=>i+1);setSelected(null)}}
  const q=topic&&!done?topic.questions[order[index]]:null;
  return <main className="quest-page"><div className="quest-shell"><nav className="quest-nav"><a href="/lab/">← Mia&apos;s Lab</a><span>Grammar Quest ✦</span></nav>
    {nameReady&&!nickname?<form className="quest-name" onSubmit={confirmName}><span>👋</span><h1>What should we call you?</h1><p>Your nickname will appear on the Grammar Quest leaderboard.</p><input autoFocus value={nameInput} onChange={e=>setNameInput(e.target.value)} maxLength={16} aria-label="Nickname" placeholder="Your nickname" required/><button>Let&apos;s play!</button></form>:nickname&&<>
    {!topic?<><div className="quest-heading"><p>Pick your adventure</p><h1>Grammar Quest</h1><span>Choose a topic and unlock three levels!</span></div><div className="quest-topics">{topics.map(t=><button className="quest-topic" key={t.id} onClick={()=>begin(t)}><span className="quest-icon">{t.icon}</span><strong>{t.title}</strong><small>{t.subtitle}</small><b>Let&apos;s play →</b></button>)}</div></>:
    done?<section className="quest-panel quest-result"><div className="quest-celebrate">{score>=4?"🏆":"🌟"}</div><p>Level {level+1} · {levels[level]}</p><h1>{score} / {roundSize}</h1><span>{level===2?`Quest complete! You earned ${total} stars in all three levels.`:score>=4?"Amazing! The next level is unlocked.":"Keep practicing — get 4 stars to unlock the next level."}</span><div className="quest-actions">{level<2&&score>=4&&<button onClick={()=>begin(topic,level+1)}>Next level ✦</button>}<button onClick={()=>begin(topic,level)}>Try this level again</button><button className="secondary" onClick={()=>setTopic(null)}>Choose a topic</button></div>{level===2&&<div className="quest-board"><h2>🏆 Leaderboard</h2>{boardError?<p>Leaderboard is temporarily unavailable.</p>:leaderboard.length?<ol>{leaderboard.map((row,i)=><li key={`${row.playerName}-${i}`}><span>{row.playerName}</span><strong>{row.score} ⭐</strong></li>)}</ol>:<p>Be the first on the board!</p>}</div>}</section>:
    <section className="quest-panel"><div className="quest-progress"><button onClick={()=>setTopic(null)}>← Topics</button><span>{topic.icon} {topic.title} · Level {level+1}</span><b>{index+1} / {roundSize}</b></div><div className="quest-levels">{levels.map((name,i)=><span className={i===level?"active":i<level?"cleared":""} key={name}>{i<level?"✓ ":i===level?"✦ ":"○ "}{name}</span>)}</div><div className="quest-meter"><span style={{width:`${(index+1)/roundSize*100}%`}} /></div><p className="quest-prompt-label">Choose the best answer</p><h1 className="quest-prompt">{q?.prompt}</h1><div className="quest-options">{q?.options.map((option,i)=><button key={option} disabled={selected!==null} className={selected===null?"":i===q.answer?"correct":i===selected?"incorrect":""} onClick={()=>choose(i)}>{option}</button>)}</div>{selected!==null&&q&&<div className="quest-feedback" role="status"><strong>{selected===q.answer?"Yes! That's right ✨ +1 star":"Good try — here's the trick 💡"}</strong><p>{q.why}</p><button onClick={next}>{index===roundSize-1?"See my score":"Next question"}</button></div>}</section>}
    <div className="quest-player">👋 {nickname} <button onClick={()=>{setNameInput(nickname);setNickname("")}}>Change nickname</button></div></>}
  </div></main>
}
