// 共用小工具（數字格式、取元素、隨機）
const nf=x=>Math.round(x).toLocaleString('en-US');
const stars=n=>'★'.repeat(n||1);
const $=id=>document.getElementById(id);
const rnd=a=>a[Math.floor(Math.random()*a.length)];
const pct=x=>Math.round(x*100)+'%';
const fmt=x=>{x=Math.round(x*10)/10;return (x>0?'+':'')+x};

export {nf, stars, $, rnd, pct, fmt};
