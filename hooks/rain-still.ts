// Moonlight as it looks at rest, for a screen that shows no shader or asks for less motion, and for the moment before
// the live scene is there. Traced from it: a soft night sky and the lake, and over them the moon behind the mountain
// with its wolf, the firs and the lotus where they stand in the live scene. On phones the rain falls, rings run over
// the lake, and lightning comes now and then, by CSS.
export const RAIN = `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">
<style>
.k{transform:scale(.78)}.v{transform:scale(1,.78)}.l{transform:translate(262px)}
@media (min-height:754px){.k{transform:scale(.817)}.v{transform:scale(1,.817)}}
@media (min-height:789px){.k{transform:scale(.853)}.v{transform:scale(1,.853)}}
@media (min-height:824px){.k{transform:scale(.89)}.v{transform:scale(1,.89)}}
@media (min-height:858px){.k{transform:scale(.927)}.v{transform:scale(1,.927)}}
@media (min-height:893px){.k{transform:scale(.963)}.v{transform:scale(1,.963)}}
@media (min-height:928px){.k{transform:scale(1)}.v{transform:scale(1,1)}}
@media (min-height:962px){.k{transform:scale(1.036)}.v{transform:scale(1,1.036)}.l{transform:translate(279px)}}
@media (min-height:996px){.k{transform:scale(1.071)}.v{transform:scale(1,1.071)}.l{transform:translate(289px)}}
@media (min-height:1029px){.k{transform:scale(1.107)}.v{transform:scale(1,1.107)}.l{transform:translate(299px)}}
@media (min-height:1063px){.k{transform:scale(1.143)}.v{transform:scale(1,1.143)}.l{transform:translate(308px)}}
@media (min-height:1097px){.k{transform:scale(1.179)}.v{transform:scale(1,1.179)}.l{transform:translate(318px)}}
@media (min-height:1131px){.k{transform:scale(1.214)}.v{transform:scale(1,1.214)}.l{transform:translate(328px)}}
@media (min-height:1164px){.k{transform:scale(1.25)}.v{transform:scale(1,1.25)}.l{transform:translate(337px)}}
@media (min-height:1219px) and (min-aspect-ratio:1/1){.k{transform:scale(1.33)}.v{transform:scale(1,1.33)}.l{transform:translate(359px)}}
@media (min-height:1301px) and (min-aspect-ratio:1/1){.k{transform:scale(1.423)}.v{transform:scale(1,1.423)}.l{transform:translate(384px)}}
@media (min-height:1392px) and (min-aspect-ratio:1/1){.k{transform:scale(1.523)}.v{transform:scale(1,1.523)}.l{transform:translate(411px)}}
@media (min-height:1489px) and (min-aspect-ratio:1/1){.k{transform:scale(1.629)}.v{transform:scale(1,1.629)}.l{transform:translate(440px)}}
@media (min-height:1594px) and (min-aspect-ratio:1/1){.k{transform:scale(1.743)}.v{transform:scale(1,1.743)}.l{transform:translate(470px)}}
@media (min-height:1705px) and (min-aspect-ratio:1/1){.k{transform:scale(1.865)}.v{transform:scale(1,1.865)}.l{transform:translate(503px)}}
@media (min-height:1824px) and (min-aspect-ratio:1/1){.k{transform:scale(1.996)}.v{transform:scale(1,1.996)}.l{transform:translate(539px)}}
@media (min-height:1952px) and (min-aspect-ratio:1/1){.k{transform:scale(2.136)}.v{transform:scale(1,2.136)}.l{transform:translate(576px)}}
@media (min-height:2089px) and (min-aspect-ratio:1/1){.k{transform:scale(2.285)}.v{transform:scale(1,2.285)}.l{transform:translate(617px)}}
@media (max-width:800px){.l{transform:translate(244px)}}
@media (max-width:750px){.l{transform:translate(210px)}}
@media (max-width:700px){.l{transform:translate(157px)}}
@media (max-width:650px){.l{transform:translate(102px)}}
@media (max-width:600px){.l{transform:translate(42px)}}
@media (max-width:550px){.l{transform:translate(8px)}}
@media (max-width:520px){.l{transform:translate(0px)}}
.p{opacity:0}
@media (max-width:1100px){.p{opacity:.4}}
@media (max-width:700px){.p{opacity:1}}
.w{scale:1}
@media (max-width:1340px){.w{scale:.84}}
@media (max-width:1240px){.w{scale:.7}}
@media (max-width:1140px){.d{opacity:.7}}
@media (max-width:820px){.d{opacity:.55}}
@media (max-width:1440px){.m{opacity:.88}}
@media (max-width:1360px){.m{opacity:.66}}
@media (max-width:1280px){.m{opacity:.48}}
@media (max-width:1200px){.m{opacity:.38}}
@media (max-width:1100px){.m{opacity:.28}}
@media (max-width:960px){.m{opacity:.2}}
.n{animation:near 1s steps(26) infinite}.r{animation:far 1.3s steps(24) infinite}
.o{opacity:0;animation:ring 3.1s ease-out infinite}.o1{animation-delay:-.8s}.o2{animation-delay:-1.5s}.o3{animation-delay:-2.3s}
.f{opacity:0;transform:scale(0);animation:flash 42s step-end infinite}
@keyframes near{0%{transform:translateY(0)}100%{transform:translateY(640px)}}
@keyframes far{0%{transform:translateY(0)}100%{transform:translateY(420px)}}
@keyframes ring{0%{opacity:.6;transform:scale(.06)}100%{opacity:0;transform:none}}
@keyframes flash{0%{opacity:1;transform:none}0.1%{opacity:.8}0.2%{opacity:.62}0.3%{opacity:.47}0.4%{opacity:.35}0.52%{opacity:.25}0.7%{opacity:.85}0.8%{opacity:.68}0.9%{opacity:.52}1%{opacity:.4}1.15%{opacity:.3}1.3%{opacity:.21}1.5%{opacity:.13}1.7%{opacity:.06}1.9%,100%{opacity:0;transform:scale(0)}}
</style>
<defs><linearGradient id="sk" gradientUnits="userSpaceOnUse" y1="0" x2="0" y2="567"><stop stop-color="#140f22"/><stop offset=".097" stop-color="#141023"/><stop offset=".129" stop-color="#151125"/><stop offset=".21" stop-color="#171227"/><stop offset=".293" stop-color="#171227"/><stop offset=".375" stop-color="#181329"/><stop offset=".387" stop-color="#19142b"/><stop offset=".428" stop-color="#201936"/><stop offset=".438" stop-color="#201a37"/><stop offset=".663" stop-color="#251d3f"/><stop offset=".714" stop-color="#241c3c"/><stop offset=".74" stop-color="#261e40"/><stop offset=".767" stop-color="#231b3a"/><stop offset=".8" stop-color="#231b3a"/><stop offset=".82" stop-color="#241c3b"/><stop offset=".853" stop-color="#211a37"/><stop offset=".869" stop-color="#1f1934"/><stop offset=".882" stop-color="#1f1933"/><stop offset=".926" stop-color="#211b37"/><stop offset=".966" stop-color="#261e3f"/><stop offset=".991" stop-color="#2a2246"/><stop offset="1" stop-color="#2b2247"/></linearGradient><linearGradient id="wa" gradientUnits="userSpaceOnUse" y1="567" x2="0" y2="945"><stop stop-color="#282042"/><stop offset=".011" stop-color="#271f40"/><stop offset=".029" stop-color="#241c3a"/><stop offset=".048" stop-color="#211a36"/><stop offset=".098" stop-color="#1d1730"/><stop offset=".125" stop-color="#1d1730"/><stop offset=".26" stop-color="#1c162f"/><stop offset=".387" stop-color="#1c172f"/><stop offset=".411" stop-color="#1b162e"/><stop offset=".438" stop-color="#1c162f"/><stop offset=".462" stop-color="#1b162d"/><stop offset=".517" stop-color="#1a152d"/><stop offset=".533" stop-color="#19152b"/><stop offset=".552" stop-color="#1a152c"/><stop offset=".597" stop-color="#19142a"/><stop offset=".618" stop-color="#19152b"/><stop offset=".631" stop-color="#181429"/><stop offset=".655" stop-color="#19142a"/><stop offset=".668" stop-color="#181328"/><stop offset=".724" stop-color="#171327"/><stop offset=".745" stop-color="#151124"/><stop offset=".775" stop-color="#161226"/><stop offset=".812" stop-color="#141122"/><stop offset=".836" stop-color="#151123"/><stop offset=".844" stop-color="#141122"/><stop offset=".867" stop-color="#141122"/><stop offset=".875" stop-color="#141021"/><stop offset=".883" stop-color="#141022"/><stop offset=".91" stop-color="#120f1e"/><stop offset=".923" stop-color="#141021"/><stop offset=".934" stop-color="#141021"/><stop offset=".95" stop-color="#110f1e"/><stop offset=".966" stop-color="#120f1f"/><stop offset=".987" stop-color="#110e1d"/><stop offset="1" stop-color="#110e1d"/></linearGradient><radialGradient id="a"><stop stop-color="#3d2c61"/><stop offset=".25" stop-color="#3d2c61" stop-opacity=".879"/><stop offset=".5" stop-color="#3d2c61" stop-opacity=".5625"/><stop offset=".75" stop-color="#3d2c61" stop-opacity=".191"/><stop offset="1" stop-color="#3d2c61" stop-opacity="0"/></radialGradient><radialGradient id="b"><stop stop-color="#0b0912"/><stop offset=".25" stop-color="#0b0912" stop-opacity=".879"/><stop offset=".5" stop-color="#0b0912" stop-opacity=".5625"/><stop offset=".75" stop-color="#0b0912" stop-opacity=".191"/><stop offset="1" stop-color="#0b0912" stop-opacity="0"/></radialGradient><radialGradient id="c"><stop stop-color="#6a4fa8"/><stop offset=".25" stop-color="#6a4fa8" stop-opacity=".879"/><stop offset=".5" stop-color="#6a4fa8" stop-opacity=".5625"/><stop offset=".75" stop-color="#6a4fa8" stop-opacity=".191"/><stop offset="1" stop-color="#6a4fa8" stop-opacity="0"/></radialGradient><clipPath id="lake"><path d="M0 567H1512V945H0z"/></clipPath><radialGradient id="d"><stop stop-color="#8f84a8"/><stop offset=".25" stop-color="#8f84a8" stop-opacity=".879"/><stop offset=".5" stop-color="#8f84a8" stop-opacity=".5625"/><stop offset=".75" stop-color="#8f84a8" stop-opacity=".191"/><stop offset="1" stop-color="#8f84a8" stop-opacity="0"/></radialGradient><linearGradient id="mo" gradientUnits="userSpaceOnUse" y1="230" x2="0" y2="572"><stop stop-color="#372d50"/><stop offset=".182" stop-color="#372c50"/><stop offset=".196" stop-color="#352b4d"/><stop offset=".199" stop-color="#342a4b"/><stop offset=".211" stop-color="#2d2441"/><stop offset=".223" stop-color="#231d34"/><stop offset=".226" stop-color="#211b31"/><stop offset=".235" stop-color="#1f192e"/><stop offset=".24" stop-color="#1e182d"/><stop offset=".273" stop-color="#1e182d"/><stop offset=".305" stop-color="#1a1527"/><stop offset=".32" stop-color="#191426"/><stop offset=".387" stop-color="#191427"/><stop offset=".44" stop-color="#181326"/><stop offset=".537" stop-color="#181326"/><stop offset=".625" stop-color="#191428"/><stop offset=".657" stop-color="#181326"/><stop offset=".733" stop-color="#1a152a"/><stop offset=".786" stop-color="#1a1529"/><stop offset=".889" stop-color="#211a35"/><stop offset=".974" stop-color="#2b2247"/><stop offset="1" stop-color="#2b2247"/></linearGradient><linearGradient id="fo" gradientUnits="userSpaceOnUse" y1="400" x2="0" y2="572"><stop stop-color="#131020"/><stop offset=".164" stop-color="#131020"/><stop offset=".181" stop-color="#120e1e"/><stop offset=".193" stop-color="#120e1e"/><stop offset=".216" stop-color="#0f0c19"/><stop offset=".234" stop-color="#0f0c19"/><stop offset=".246" stop-color="#0e0b17"/><stop offset=".257" stop-color="#0f0c19"/><stop offset=".287" stop-color="#0f0c18"/><stop offset=".298" stop-color="#100d1b"/><stop offset=".31" stop-color="#100d1a"/><stop offset=".339" stop-color="#100d1a"/><stop offset=".351" stop-color="#0e0c17"/><stop offset=".392" stop-color="#0e0b17"/><stop offset=".415" stop-color="#0d0b15"/><stop offset=".673" stop-color="#0e0c17"/><stop offset=".795" stop-color="#120e1d"/><stop offset=".871" stop-color="#151122"/><stop offset=".918" stop-color="#191429"/><stop offset=".965" stop-color="#1f1932"/><stop offset="1" stop-color="#211b35"/></linearGradient><radialGradient id="m"><stop stop-color="#efe8ff"/><stop offset=".25" stop-color="#efe8ff" stop-opacity=".879"/><stop offset=".5" stop-color="#efe8ff" stop-opacity=".5625"/><stop offset=".75" stop-color="#efe8ff" stop-opacity=".191"/><stop offset="1" stop-color="#efe8ff" stop-opacity="0"/></radialGradient><radialGradient id="n"><stop stop-color="#6d6388"/><stop offset=".25" stop-color="#6d6388" stop-opacity=".879"/><stop offset=".5" stop-color="#6d6388" stop-opacity=".5625"/><stop offset=".75" stop-color="#6d6388" stop-opacity=".191"/><stop offset="1" stop-color="#6d6388" stop-opacity="0"/></radialGradient><radialGradient id="o"><stop stop-color="#14111d"/><stop offset=".25" stop-color="#14111d" stop-opacity=".879"/><stop offset=".5" stop-color="#14111d" stop-opacity=".5625"/><stop offset=".75" stop-color="#14111d" stop-opacity=".191"/><stop offset="1" stop-color="#14111d" stop-opacity="0"/></radialGradient><radialGradient id="p"><stop stop-color="#5d479c"/><stop offset=".25" stop-color="#5d479c" stop-opacity=".879"/><stop offset=".5" stop-color="#5d479c" stop-opacity=".5625"/><stop offset=".75" stop-color="#5d479c" stop-opacity=".191"/><stop offset="1" stop-color="#5d479c" stop-opacity="0"/></radialGradient><clipPath id="mn"><circle cx="1412" cy="156" r="172"/></clipPath><clipPath id="mc"><use href="#mt"/></clipPath><radialGradient id="q"><stop stop-color="#4f6076"/><stop offset=".25" stop-color="#4f6076" stop-opacity=".879"/><stop offset=".5" stop-color="#4f6076" stop-opacity=".5625"/><stop offset=".75" stop-color="#4f6076" stop-opacity=".191"/><stop offset="1" stop-color="#4f6076" stop-opacity="0"/></radialGradient><radialGradient id="r"><stop stop-color="#0f1720"/><stop offset=".25" stop-color="#0f1720" stop-opacity=".879"/><stop offset=".5" stop-color="#0f1720" stop-opacity=".5625"/><stop offset=".75" stop-color="#0f1720" stop-opacity=".191"/><stop offset="1" stop-color="#0f1720" stop-opacity="0"/></radialGradient><radialGradient id="s"><stop stop-color="#8f8cb0"/><stop offset=".25" stop-color="#8f8cb0" stop-opacity=".879"/><stop offset=".5" stop-color="#8f8cb0" stop-opacity=".5625"/><stop offset=".75" stop-color="#8f8cb0" stop-opacity=".191"/><stop offset="1" stop-color="#8f8cb0" stop-opacity="0"/></radialGradient><radialGradient id="t"><stop stop-color="#1c3a35"/><stop offset=".25" stop-color="#1c3a35" stop-opacity=".879"/><stop offset=".5" stop-color="#1c3a35" stop-opacity=".5625"/><stop offset=".75" stop-color="#1c3a35" stop-opacity=".191"/><stop offset="1" stop-color="#1c3a35" stop-opacity="0"/></radialGradient><path id="l0" d="M1571 679q-1-8-2-14t-3-9-2-5-4-5-7-5-8-4-29-12-32-12-11-3q-5 0-7 0t-5 0-7 3q-4 1-11 5t-19 12q-14 9-23 13t-10 6-1 4 2 6 5 10q5 8 10 14t11 12 13 10 16 10 20 10q9 4 16 5t13 3q7 0 14 0t14-3 15-6 13-7 11-8 6-8q2-2 2-8t0-14z"/><clipPath id="k0"><use href="#l0"/></clipPath><path id="l1" d="M1377 727q-1-2-7-9t-9-12q-5-5-8-7t-7-4-7-2-8 0-29 6-32 8-11 5-7 5-7 7-9 17-11 18-5 8 1 2 3 3 9 6 14 7 14 5 13 3q5 0 12 0t16-1 15-2 12-3 9-4 7-4 8-6 8-9 8-12 7-12 2-8-1-5z"/><clipPath id="k1"><use href="#l1"/></clipPath><path id="l2" d="M527 760q-2-12-4-17t-4-8-3-3q-2-1-7-3t-29-8-31-7-10 0-8 2-14 8q-9 5-14 7t-5 3 0 4 5 11 8 13 7 9 6 6q4 3 8 6t8 4 12 5q7 2 12 3t10 2 10 0 10-1 11-4q6-2 13-6t9-6 1-5-1-15z"/><clipPath id="k2"><use href="#l2"/></clipPath><path id="l3" d="M457 799q0-3-3-8t-13-17-26-33-22-27-8-7q-4-2-7-3t-6-2-7-1-7 0-11 1-30 8-45 12-31 7-13 5-8 7-6 8-4 11-3 11q0 5 0 8t1 9 2 9 3 6 5 6 12 14 20 20 16 13 11 7 11 7q6 2 12 5t15 4 20 2 21-1 18-3 13-4q7-2 12-4t9-4 9-5 7-6q4-2 7-6t8-8 7-9 5-8 4-8 2-8 0-8z"/><clipPath id="k3"><use href="#l3"/></clipPath><path id="l4" d="M1538 808q-2-4-9-16t-14-23-11-16-7-7-6-5-6-4-7-2-7-2-11-1-57 4-57 5-14 4-14 7q-6 3-11 8t-13 14q-6 9-19 30t-20 29-8 12q-2 2-2 3t1 3 3 5 8 8 10 9q6 4 12 8t13 8 12 7 12 6 16 6 16 4 14 2 21 2 23 1 16-1 18-3 18-5 10-4 10-5 15-11 17-16 12-15q5-7 8-13t6-10 4-9q1-3 1-6t-1-5-2-6z"/><clipPath id="k4"><use href="#l4"/></clipPath><linearGradient id="p0" x2="0" y2="1"><stop stop-color="#45435f"/><stop offset=".5" stop-color="#66637e"/><stop offset=".9" stop-color="#696780"/></linearGradient><linearGradient id="p1" x2="0" y2="1"><stop stop-color="#3c3c57"/><stop offset=".5" stop-color="#414155"/><stop offset=".9" stop-color="#292c3f"/></linearGradient><linearGradient id="p2" x2="0" y2="1"><stop stop-color="#3a3a56"/><stop offset=".5" stop-color="#3d3c59"/><stop offset=".9" stop-color="#3a3b54"/></linearGradient><linearGradient id="p3" x2="0" y2="1"><stop stop-color="#363550"/><stop offset=".5" stop-color="#3c3a57"/><stop offset=".9" stop-color="#373751"/></linearGradient><linearGradient id="p4" x2="0" y2="1"><stop stop-color="#484763"/><stop offset=".5" stop-color="#585570"/><stop offset=".9" stop-color="#454250"/></linearGradient><linearGradient id="f0" x2="0" y2="1"><stop offset=".1" stop-color="#4e2253"/><stop offset=".3" stop-color="#572652"/><stop offset=".5" stop-color="#53254f"/><stop offset=".7" stop-color="#60325c"/><stop offset=".9" stop-color="#614564"/></linearGradient><linearGradient id="f1" x2="0" y2="1"><stop offset=".1" stop-color="#2c2142"/><stop offset=".3" stop-color="#4e1845"/><stop offset=".5" stop-color="#4f1a46"/><stop offset=".7" stop-color="#472b4f"/><stop offset=".9" stop-color="#433146"/></linearGradient><linearGradient id="f2" x2="0" y2="1"><stop offset=".1" stop-color="#491d44"/><stop offset=".3" stop-color="#5c2656"/><stop offset=".5" stop-color="#62285b"/><stop offset=".7" stop-color="#50294e"/><stop offset=".9" stop-color="#513848"/></linearGradient><linearGradient id="f3" x2="0" y2="1"><stop offset=".1" stop-color="#4e1b45"/><stop offset=".3" stop-color="#582151"/><stop offset=".5" stop-color="#552751"/><stop offset=".7" stop-color="#513659"/><stop offset=".9" stop-color="#4b3547"/></linearGradient><linearGradient id="fr" x2="0" y2="1"><stop offset=".1" stop-color="#494b55"/><stop offset=".3" stop-color="#212b2c"/><stop offset=".5" stop-color="#30323f"/><stop offset=".7" stop-color="#182124"/><stop offset=".9" stop-color="#20252c"/></linearGradient>
<radialGradient id="fl"><stop stop-color="#8f7ae0" stop-opacity=".5"/><stop offset=".4" stop-color="#8f7ae0" stop-opacity=".27"/><stop offset=".75" stop-color="#8f7ae0" stop-opacity=".07"/><stop offset="1" stop-color="#8f7ae0" stop-opacity="0"/></radialGradient>
<path id="b1" d="M26 -742l.4 12.2-3.5 11.6-7 9.8-7.4 9.5 .8 11.9-4.6 11-1.3 11.6-2.8 11.3-1.1 11.8-4.5 11-1.4 11.7-2.3 11.6-2.3 12-.2 12.3 3.7 11.9 7.1 10.1-4 11.1-.5 11.8-2.6 11.4-3.6 11.1-2 12.3-8.6 8.8-4 11.5 1.2 12.1 2.6 12-4.4 11.4-.2 11.8 1.7 11.7 3.4 11.4 .3 11.8 1.4 12 5.7 10.5"/><path id="b1a" d="M-.5 -641.3l-4.5 7.7-1.7 8.8-7.7 4.6-5.1 7.5-1 8.5-.8 8.6 .6 8.9-4.5 7.8-1.8 9-4.5 8-8.5 3.9-5.7 7.4-7.5 4.9-7 5.7-8.9 1.7-8.9 .8M-7.5 -570.8l11.9 7.7 8.6 11.3 3.8 13.7 9 11.1 1.5 14 4.9 13.2-5.2 13.6 2.7 14.2M-11.1 -515.3l-5.6 6.7-8 3.1-3.1 8-5.7 6.4-6.8 5.4-2.3 8.3-3.4 7.6-4 7.2-3.7 7.8-7.2 4.7-5.9 6.1-2.5 8.2-5.1 6.7-5.4 6.6-3.9 8 1.1 8.8"/><path id="b2" d="M-18 -690l-2.1 10.4 1.9 10.4-2.8 10.1-3.3 9.9-1.8 10.7 4.9 9.7 1.9 10.2 3.2 9.8 3.5 9.9 7.2 7.6 7 7.6 5.4 8.7 7.1 8.1 1.6 10.5 3.2 9.9 1.8 10.1-.7 10.2 1.3 10.1-4 9.3-2.7 9.9-1.8 10.3-5.2 9.2 5.2 9.5-1.3 10.8-.2 10.3-3 9.8 1.1 10.2-.1 10.2 6 8.5 4.3 9.5-1.3 10.6 3.7 10"/><path id="b2a" d="M-12.6 -598.9l.1 8.4-3.8 7.6-4.3 6.9-5.2 6.4 1 8.6-4.6 7.2-2.2 8.1-5.2 6.4-1.2 8.5-2.6 8.2 .8 8.5 1.2 8.5-7.4 4.6-6.4 6-4.1 7.7-2.7 8.4M18.9 -546.5l2.1 9.9 4.4 9.2 8.9 5.1 6.9 7.4 5.8 8.1 2 9.8 1.5 9.6 3.2 9.2 6.1 7.8 8.6 5 3.3 9.3 6.5 7.4 7.7 5.9 6.3 7.4 3.8 9.1 7.3 6.6M14.6 -496.9l-4.6 14.8-12.4 9.4-8.2 12.6-3.8 14.5-12.3 9.5-9.5 12.3-14.5 5.6-15.6 .4"/>
<pattern id="rn" width="470" height="640" patternUnits="userSpaceOnUse" fill="#b6a7e2"><ellipse cx="20" cy="148" rx=".8" ry="45" opacity="0.19"/><ellipse cx="70" cy="394" rx=".8" ry="40" opacity="0.11000000000000001"/><ellipse cx="119" cy="517" rx=".8" ry="51" opacity="0.1"/><ellipse cx="195" cy="149" rx=".8" ry="37" opacity="0.21000000000000002"/><ellipse cx="246" cy="329" rx=".8" ry="42" opacity="0.16999999999999998"/><ellipse cx="272" cy="91" rx=".8" ry="42" opacity="0.16999999999999998"/><ellipse cx="327" cy="107" rx=".8" ry="53" opacity="0.18"/><ellipse cx="390" cy="131" rx=".8" ry="48" opacity="0.13999999999999999"/><ellipse cx="460" cy="166" rx=".8" ry="38" opacity="0.15"/></pattern><pattern id="rf" width="250" height="420" patternUnits="userSpaceOnUse" fill="#a797d8"><ellipse cx="12" cy="93" rx=".55" ry="21" opacity="0.16"/><ellipse cx="25" cy="121" rx=".55" ry="21" opacity="0.22000000000000003"/><ellipse cx="43" cy="132" rx=".55" ry="15" opacity="0.15"/><ellipse cx="64" cy="38" rx=".55" ry="13" opacity="0.1"/><ellipse cx="69" cy="307" rx=".55" ry="14" opacity="0.16999999999999998"/><ellipse cx="86" cy="194" rx=".55" ry="15" opacity="0.12"/><ellipse cx="103" cy="242" rx=".55" ry="20" opacity="0.13999999999999999"/><ellipse cx="120" cy="189" rx=".55" ry="17" opacity="0.12"/><ellipse cx="136" cy="303" rx=".55" ry="19" opacity="0.13999999999999999"/><ellipse cx="160" cy="270" rx=".55" ry="19" opacity="0.13"/><ellipse cx="172" cy="144" rx=".55" ry="13" opacity="0.11000000000000001"/><ellipse cx="193" cy="160" rx=".55" ry="14" opacity="0.12"/><ellipse cx="214" cy="341" rx=".55" ry="18" opacity="0.12"/><ellipse cx="228" cy="308" rx=".55" ry="18" opacity="0.1"/><ellipse cx="239" cy="348" rx=".55" ry="17" opacity="0.15"/></pattern></defs>
<rect width="100%" height="100%" fill="#171124"/>
<svg y="100%" overflow="visible"><g class="v"><svg y="-945" width="100%" height="945" viewBox="0 0 1512 945" preserveAspectRatio="none" overflow="visible">
<path fill="url(#sk)" d="M0-60H1512V567H0z"/><g fill="url(#a)"><circle cx="1326" cy="246" r="384" opacity=".5"/></g>
<g fill="url(#b)"><circle cx="510" cy="294" r="240" opacity=".38"/></g>
<g fill="url(#a)"><ellipse cx="1014" cy="198" rx="144" ry="384" opacity=".29"/></g>
<g fill="url(#c)"><ellipse cx="1422" cy="534" rx="144" ry="84" opacity=".21"/>
<ellipse cx="1494" cy="102" rx="144" ry="384" opacity=".27"/></g>
<g fill="url(#b)"><ellipse cx="1182" cy="222" rx="84" ry="144" opacity=".37"/></g>
<g fill="url(#c)"><circle cx="1506" cy="294" r="30" opacity=".95"/>
<ellipse cx="294" cy="438" rx="144" ry="84" opacity=".11"/></g>
<g fill="url(#b)"><circle cx="1326" cy="390" r="84" opacity=".25"/>
<ellipse cx="270" cy="30" rx="144" ry="84" opacity=".71"/></g>
<g fill="url(#c)"><ellipse cx="1410" cy="126" rx="84" ry="30" opacity=".64"/></g>
<g fill="url(#a)"><ellipse cx="1002" cy="522" rx="144" ry="48" opacity=".3"/></g>
<g fill="url(#b)"><ellipse cx="678" cy="390" rx="240" ry="144" opacity=".14"/></g>
<g fill="url(#a)"><ellipse cx="1038" cy="102" rx="240" ry="48" opacity=".2"/></g>
<g fill="url(#b)"><ellipse cx="1446" cy="198" rx="240" ry="84" opacity=".36"/></g>
<g fill="url(#a)"><ellipse cx="474" cy="330" rx="84" ry="30" opacity=".34"/>
<ellipse cx="1350" cy="54" rx="144" ry="84" opacity=".39"/></g>
<g fill="url(#b)"><ellipse cx="318" cy="534" rx="144" ry="30" opacity=".3"/>
<ellipse cx="1242" cy="294" rx="84" ry="30" opacity=".3"/>
<circle cx="1206" cy="534" r="144" opacity=".15"/>
<ellipse cx="1002" cy="174" rx="240" ry="48" opacity=".19"/></g>
<g fill="url(#a)"><ellipse cx="1422" cy="318" rx="144" ry="30" opacity=".84"/></g>
<g fill="url(#b)"><ellipse cx="1146" cy="54" rx="84" ry="30" opacity=".52"/></g>
<g fill="url(#c)"><ellipse cx="1062" cy="438" rx="144" ry="48" opacity=".07"/></g>
<g fill="url(#a)"><ellipse cx="870" cy="234" rx="144" ry="48" opacity=".16"/></g>
<g fill="url(#c)"><ellipse cx="1254" cy="342" rx="30" ry="48" opacity=".17"/></g>
<g fill="url(#a)"><ellipse cx="510" cy="198" rx="240" ry="48" opacity=".09"/></g>
<g fill="url(#b)"><ellipse cx="1410" cy="282" rx="84" ry="48" opacity=".41"/>
<circle cx="1014" cy="318" r="84" opacity=".13"/>
<circle cx="822" cy="438" r="84" opacity=".17"/>
<ellipse cx="402" cy="402" rx="48" ry="84" opacity=".22"/>
<ellipse cx="642" cy="6" rx="144" ry="30" opacity=".6"/></g>
<g fill="url(#a)"><ellipse cx="54" cy="222" rx="84" ry="48" opacity=".15"/></g>
<g fill="url(#b)"><ellipse cx="18" cy="414" rx="84" ry="48" opacity=".21"/>
<ellipse cx="690" cy="558" rx="144" ry="30" opacity=".18"/></g>
<g fill="url(#a)"><ellipse cx="366" cy="474" rx="48" ry="30" opacity=".33"/></g>
<g fill="url(#c)"><ellipse cx="666" cy="450" rx="84" ry="48" opacity=".06"/></g>
<g fill="url(#b)"><ellipse cx="1230" cy="6" rx="84" ry="30" opacity=".4"/>
<circle cx="1110" cy="234" r="30" opacity=".34"/></g>
<g fill="url(#c)"><circle cx="510" cy="558" r="84" opacity=".06"/></g>
<g fill="url(#b)"><ellipse cx="342" cy="66" rx="144" ry="48" opacity=".37"/>
<ellipse cx="1290" cy="366" rx="30" ry="84" opacity=".17"/></g>
<g fill="url(#a)"><ellipse cx="858" cy="546" rx="84" ry="30" opacity=".25"/></g>
<g fill="url(#c)"><ellipse cx="1494" cy="270" rx="30" ry="48" opacity=".42"/>
<ellipse cx="1098" cy="90" rx="48" ry="30" opacity=".1"/>
<ellipse cx="1194" cy="186" rx="84" ry="48" opacity=".05"/>
<ellipse cx="66" cy="486" rx="84" ry="30" opacity=".07"/></g>
<g fill="url(#b)"><ellipse cx="1470" cy="510" rx="84" ry="18" opacity=".2"/></g>
<g fill="url(#c)"><circle cx="1458" cy="534" r="30" opacity=".15"/></g>
<g fill="url(#b)"><ellipse cx="1026" cy="102" rx="84" ry="30" opacity=".18"/>
<circle cx="678" cy="330" r="48" opacity=".24"/>
<ellipse cx="234" cy="498" rx="144" ry="48" opacity=".13"/></g>
<g fill="url(#c)"><ellipse cx="246" cy="126" rx="144" ry="30" opacity=".04"/></g>
<g fill="url(#a)"><ellipse cx="822" cy="318" rx="144" ry="84" opacity=".08"/></g>
<g fill="url(#b)"><ellipse cx="1314" cy="126" rx="84" ry="48" opacity=".35"/></g>
<g fill="url(#c)"><ellipse cx="1050" cy="138" rx="48" ry="30" opacity=".08"/>
<ellipse cx="342" cy="354" rx="48" ry="84" opacity=".05"/>
<circle cx="1350" cy="534" r="30" opacity=".12"/></g>
<g fill="url(#b)"><ellipse cx="1494" cy="30" rx="84" ry="30" opacity=".38"/>
<circle cx="1494" cy="390" r="84" opacity=".08"/>
<circle cx="1086" cy="174" r="48" opacity=".2"/>
<ellipse cx="1230" cy="270" rx="48" ry="30" opacity=".18"/></g>
<g fill="url(#a)"><ellipse cx="498" cy="54" rx="48" ry="144" opacity=".06"/></g>
<g fill="url(#b)"><ellipse cx="1170" cy="114" rx="48" ry="30" opacity=".22"/>
<ellipse cx="1506" cy="150" rx="84" ry="48" opacity=".32"/></g>
<g fill="url(#c)"><ellipse cx="1506" cy="474" rx="48" ry="18" opacity=".12"/>
<ellipse cx="1410" cy="174" rx="48" ry="84" opacity=".13"/></g>
<g fill="url(#b)"><circle cx="330" cy="462" r="30" opacity=".2"/></g>
<g fill="url(#c)"><ellipse cx="966" cy="78" rx="84" ry="30" opacity=".05"/></g>
<g fill="url(#b)"><circle cx="954" cy="162" r="48" opacity=".22"/></g>
<g fill="url(#c)"><ellipse cx="90" cy="546" rx="84" ry="30" opacity=".06"/></g>
<g fill="url(#b)"><circle cx="1326" cy="246" r="48" opacity=".34"/></g>
<g fill="url(#c)"><ellipse cx="1314" cy="282" rx="48" ry="30" opacity=".14"/></g>
<g fill="url(#a)"><ellipse cx="978" cy="210" rx="48" ry="30" opacity=".18"/></g>
<g fill="url(#c)"><ellipse cx="186" cy="438" rx="144" ry="48" opacity=".03"/>
<ellipse cx="630" cy="474" rx="48" ry="18" opacity=".08"/></g>
<g fill="url(#b)"><ellipse cx="786" cy="18" rx="48" ry="30" opacity=".47"/></g>
<g fill="url(#c)"><ellipse cx="882" cy="6" rx="84" ry="30" opacity=".05"/></g>
<g fill="url(#b)"><ellipse cx="846" cy="42" rx="48" ry="30" opacity=".46"/>
<circle cx="582" cy="30" r="84" opacity=".24"/>
<ellipse cx="426" cy="522" rx="48" ry="18" opacity=".26"/></g>
<g fill="url(#c)"><ellipse cx="1362" cy="6" rx="84" ry="30" opacity=".11"/></g>
<g fill="url(#b)"><ellipse cx="186" cy="234" rx="48" ry="18" opacity=".29"/>
<ellipse cx="1398" cy="546" rx="48" ry="18" opacity=".13"/>
<ellipse cx="1398" cy="54" rx="48" ry="30" opacity=".37"/></g>
<g fill="url(#c)"><ellipse cx="1338" cy="78" rx="144" ry="30" opacity=".1"/>
<ellipse cx="1170" cy="318" rx="84" ry="30" opacity=".05"/></g>
<g fill="url(#b)"><ellipse cx="894" cy="114" rx="48" ry="30" opacity=".26"/></g>
<g fill="url(#c)"><ellipse cx="1086" cy="498" rx="84" ry="18" opacity=".06"/></g>
<g fill="url(#b)"><ellipse cx="1146" cy="474" rx="144" ry="30" opacity=".09"/></g>
<g fill="url(#a)"><ellipse cx="570" cy="522" rx="84" ry="18" opacity=".16"/></g>
<g fill="url(#b)"><ellipse cx="1494" cy="534" rx="30" ry="18" opacity=".19"/></g>
<g fill="url(#c)"><ellipse cx="1482" cy="558" rx="30" ry="18" opacity=".13"/></g>
<g fill="url(#b)"><ellipse cx="390" cy="246" rx="144" ry="30" opacity=".13"/></g>
<g fill="url(#c)"><circle cx="1014" cy="174" r="30" opacity=".07"/>
<circle cx="1266" cy="246" r="30" opacity=".1"/>
<ellipse cx="1422" cy="330" rx="84" ry="30" opacity=".06"/>
<ellipse cx="1098" cy="6" rx="48" ry="18" opacity=".07"/></g>
<g fill="url(#b)"><ellipse cx="6" cy="66" rx="48" ry="84" opacity=".27"/>
<ellipse cx="1146" cy="546" rx="84" ry="18" opacity=".15"/>
<circle cx="894" cy="462" r="48" opacity=".13"/></g>
<g fill="url(#a)"><ellipse cx="966" cy="438" rx="48" ry="84" opacity=".11"/></g>
<g fill="url(#c)"><ellipse cx="1338" cy="486" rx="144" ry="30" opacity=".03"/>
<ellipse cx="1458" cy="114" rx="48" ry="18" opacity=".31"/></g>
<g fill="url(#a)"><ellipse cx="726" cy="42" rx="144" ry="48" opacity=".04"/>
<circle cx="1062" cy="222" r="30" opacity=".21"/>
<ellipse cx="1086" cy="126" rx="48" ry="18" opacity=".2"/></g>
<g fill="url(#b)"><ellipse cx="1122" cy="366" rx="144" ry="48" opacity=".05"/></g>

<path fill="url(#wa)" d="M0 567H1512V945H0z"/><g clip-path="url(#lake)"><g fill="url(#d)"><ellipse cx="1435" cy="854" rx="280" ry="98" opacity=".53"/>
<ellipse cx="1505" cy="938" rx="168" ry="56" opacity=".4"/></g>
<g fill="url(#b)"><ellipse cx="203" cy="602" rx="448" ry="98" opacity=".52"/></g>
<g fill="url(#c)"><ellipse cx="1435" cy="574" rx="168" ry="98" opacity=".24"/>
<ellipse cx="1015" cy="686" rx="168" ry="448" opacity=".08"/></g>
<g fill="url(#b)"><ellipse cx="1491" cy="826" rx="98" ry="56" opacity=".3"/>
<ellipse cx="511" cy="798" rx="280" ry="168" opacity=".32"/></g>
<g fill="url(#d)"><ellipse cx="1281" cy="770" rx="280" ry="56" opacity=".07"/></g>
<g fill="url(#b)"><ellipse cx="1351" cy="686" rx="280" ry="98" opacity=".27"/></g>
<g fill="url(#d)"><ellipse cx="1337" cy="854" rx="98" ry="21" opacity=".22"/></g>
<g fill="url(#c)"><ellipse cx="763" cy="574" rx="448" ry="98" opacity=".05"/></g>
<g fill="url(#d)"><ellipse cx="1253" cy="938" rx="98" ry="56" opacity=".09"/>
<ellipse cx="1421" cy="756" rx="56" ry="21" opacity=".17"/></g>
<g fill="url(#b)"><ellipse cx="1351" cy="910" rx="98" ry="35" opacity=".31"/>
<ellipse cx="427" cy="602" rx="98" ry="168" opacity=".3"/>
<ellipse cx="1169" cy="616" rx="168" ry="56" opacity=".27"/></g>
<g fill="url(#d)"><ellipse cx="1505" cy="896" rx="98" ry="21" opacity=".21"/></g>
<g fill="url(#c)"><ellipse cx="539" cy="588" rx="56" ry="98" opacity=".09"/></g>
<g fill="url(#d)"><ellipse cx="1351" cy="784" rx="56" ry="21" opacity=".14"/></g>
<g fill="url(#b)"><ellipse cx="1253" cy="840" rx="98" ry="21" opacity=".26"/></g>
<g fill="url(#a)"><ellipse cx="1127" cy="854" rx="98" ry="280" opacity=".07"/></g>
<g fill="url(#b)"><ellipse cx="1309" cy="756" rx="56" ry="21" opacity=".48"/>
<ellipse cx="1505" cy="938" rx="21" ry="35" opacity=".29"/>
<ellipse cx="1449" cy="784" rx="35" ry="21" opacity=".43"/></g>
<g fill="url(#c)"><ellipse cx="343" cy="728" rx="56" ry="168" opacity=".04"/></g>
<g fill="url(#d)"><ellipse cx="1267" cy="868" rx="35" ry="21" opacity=".14"/>
<ellipse cx="1351" cy="742" rx="56" ry="21" opacity=".09"/></g>
<g fill="url(#b)"><ellipse cx="1491" cy="728" rx="168" ry="35" opacity=".29"/>
<ellipse cx="35" cy="672" rx="35" ry="98" opacity=".32"/></g>
<g fill="url(#d)"><ellipse cx="1379" cy="938" rx="168" ry="35" opacity=".05"/>
<ellipse cx="1295" cy="812" rx="35" ry="21" opacity=".13"/></g>
<g fill="url(#b)"><ellipse cx="1099" cy="798" rx="448" ry="98" opacity=".06"/></g>
<g fill="url(#d)"><ellipse cx="1169" cy="714" rx="168" ry="35" opacity=".04"/></g>
<g fill="url(#c)"><ellipse cx="861" cy="602" rx="98" ry="56" opacity=".05"/></g>
</g><g fill="none"><path stroke="#04030a" stroke-opacity=".3" stroke-width="2" d="M1148 710h70m54 2h82m-241 2h33m60 0h166m-138 2h77m-55 2h64m-199 2h25m-1011 4h55m8 0h75m950 0h100m-1160 2h33m1002 0h63m-112 4h26m121 0h56m6 0h46m-111 2h48m-110 2h15m57 0h34m2 0h77m-196 2h81m40 0h14m3 0h63m-185 2h219m-191 2h180m-75 2h76m-1131 2h30m1042 0h49m-16 2h39m-20 2h74m-253 2h46m28 0h118m-1361 2h56m1190 0h47m80 0h49m-160 2h16m-14 4h60m-286 2h30m160 0h46m82 0h62m-194 2h122m24 0h48m-273 2h21m209 0h47m-42 2h42m-220 2h72m132 0h16m-393 2h33m10 0h33m125 0h17m152 0h23m-91 2h43m-36 2h42m-238 2h155m41 0h64m-1190 4h70m998 0h20m-63 2h11m121 0h53m-196 2h18m63 0h41m-178 2h65m2 0h18m37 0h24m20 0h80m-223 4h62m-38 4h26m-20 2h15m38 0h5m51 0h90m-231 6h52m19 6h11m-113 2h53m155 0h34m-276 4h32m12 0h68m5 0h11m4 0h16m130 0h9m-96 2h5m77 0h7m8 0h8m-7 4h5m-253 2h20m-22 2h35m154 0h11m-209 2h72m-60 2h35m15 0h47m88 0h24m-196 2h48m173 2h13m-206 2h15m-47 2h43m-3 2h17m20 0h27m-40 2h6m38 0h18m97 0h8m4 0h6m-233 2h29m15 0h35m6 0h152m-240 2h27m4 0h5m-39 10h37m192 0h11m-321 2h41m59 0h39m-75 2h48m97 0h37m-264 2h70m19 0h25m36 0h8m28 0h25m-246 2h98m65 2h30m2 0h49m127 0h6m-348 2h72m58 0h27m15 0h32m106 0h19m4 0h5"/>
<path stroke="#04030a" stroke-opacity=".55" stroke-width="2" d="M241 714h19m1052 22h21m19 6h12m-161 2h18m106 4h14m10 0h10m34 0h8m14 4h7m-62 4h9m48 2h42m-90 6h60m-47 2h51m-63 2h40m-75 4h80m-77 2h34m18 0h31m50 0h12m-92 2h9m5 0h16m-169 2h69m88 0h101m-152 4h39m-29 2h22m-133 4h63m30 0h11m69 0h19m7 0h54m-109 2h21m12 0h10m58 0h7m-210 2h104m-49 4h7m-99 2h45m19 0h61m20 0h65m11 0h27m-263 2h70m43 0h24m36 0h29m3 0h58m-133 2h26m18 0h29m21 0h39m-204 2h52m21 0h29m25 0h38m8 0h31m-183 2h52m10 0h31m27 0h40m3 0h20m-142 2h7m37 0h29m59 0h10m-8 2h8m-230 2h48m138 0h21m-118 2h10m100 0h9m-142 4h6m9 0h47m3 0h63m22 0h9m-123 2h6m40 0h5m65 2h12m-178 4h61m12 0h35m17 0h23m-131 4h22m29 0h9m60 0h15m-196 2h86m29 0h18m7 0h47m-154 2h16m34 0h35m52 0h23m1 2h12m-4 2h13m-95 2h72m7 4h23m-113 6h15m55 8h12m7 0h15m4 0h5m-99 2h76m-63 2h44m-35 2h21m3 0h27"/>
<path stroke="#a79cc0" stroke-opacity=".5" stroke-width="2" d="M1369 744h10m-6 10h8m13 0h37m7 16h47m7 4h20m-226 8h38m78 0h7m76 2h27m-155 6h42m30 4h38m-94 2h38m-66 6h25m45 2h15"/>
<path stroke="#a79cc0" stroke-opacity=".22000000000000003" stroke-width="2" d="M1411 716h13m-5 2h10m-20 2h27m5 0h6m3 0h9m12 2h22m-119 2h9m-96 2h46m31 0h12m-65 2h46m7 4h7m39 0h6m2 2h13m31 4h21m-173 4h7m23 2h22m-75 2h79m3 0h35m-76 8h18m90 0h26m-58 2h11m17 0h8m63 2h7m-139 2h39m3 0h21m10 2h10m-111 2h20m87 0h13m-2 2h5m-35 2h48m-210 2h49m85 0h25m-114 2h19m138 0h20m16 0h5m-128 2h6m-115 6h83m78 0h37m29 0h5m-95 2h24m-137 2h9m140 0h17m-110 2h23m-51 2h18m22 0h33m18 0h9m0 2h7m32 0h27m-77 2h53m2 0h29m-234 2h28m60 0h57m80 0h19m-234 2h27m32 0h15m41 2h14m-81 2h32m-75 6h43m102 0h16m-167 2h19m28 0h22m39 0h11m68 0h35m-128 2h72m-101 2h25m2 0h17m21 0h36m-50 2h77m-204 2h10m7 0h53m29 0h13m44 0h21m10 0h11m5 0h18m-216 2h8m3 0h43m166 0h6m-223 2h104m39 0h12m11 0h36m14 0h13m-216 2h37m13 0h54m10 0h80m-160 2h5m31 0h40m25 0h10m35 0h5m4 0h9m18 0h11m-19 2h19m-138 2h67m38 0h11m14 0h8m-190 2h12m5 0h6m69 0h18m8 0h28m22 0h7m-70 4h22m37 0h21m-150 2h47m3 0h6m13 0h54m24 0h8m-251 2h36m30 0h8m48 0h18m3 0h36m25 0h24m-149 2h24m8 4h36m13 0h65m-216 2h50m3 0h59m32 0h98m-250 2h125m17 0h108m-248 2h102m59 0h33m22 0h9m-223 2h74m33 0h27m25 0h36m23 0h10m-239 2h10m121 0h81m5 0h13m4 0h6m-225 2h13m123 0h9m7 0h20m4 0h42m6 0h11m-211 4h15m-42 2h20m-7 4h11m118 0h38m5 0h20m35 0h5"/>
<path stroke="#04030a" stroke-opacity=".55" stroke-width="3" d="M1460 880.5h33m13 6h6m-58 18h23m18 27h17"/>
<path stroke="#04030a" stroke-opacity=".3" stroke-width="3" d="M1240 868.5h58m69 0h10m-78 6h19m-60 3h15m-20 3h55m-138 3h62m18 0h38m186 0h9m-280 3h38m23 0h17m207 0h14m-276 3h23m226 3h8m-33 9h7m-84 3h42m51 3h19m-44 9h39m19 0h6m-26 3h33m-320 12h47m236 0h8m-279 3h37m260 0h7m-312 3h43m229 0h9m16 0h13m-54 3h20"/>
<path stroke="#a79cc0" stroke-opacity=".22000000000000003" stroke-width="3" d="M1303 868.5h10m110 0h44m11 0h18m-209 3h67m64 3h10m21 0h62m-28 3h11m5 0h13m-5 3h5m-85 3h26m48 24h11m-38 3h18m10 0h10m-24 30h12m-19 3h27"/>
<path stroke="#a79cc0" stroke-opacity=".22000000000000003" stroke-width="1" d="M1332 673.5h14m-14 5h22m-42 13h15m66 7h10m-82 1h33m2 1h5m9 0h5m87 1h5"/>
<path stroke="#5b48a0" stroke-opacity=".2" stroke-width="1" d="M1431 568.5h79m-89 1h86m-96 1h96m-94 1h93m-70 1h70m-67 1h67m-65 5h62m-94 7h86m-1402 3h49m1297 1h53m-41 15h38m-1334 2h97m1201 6h29m-1185 1h16m37 1h21m813 2h19m252 1h39m-146 1h92m-1211 3h21m49 0h68m435 2h92m422 0h114m-1128 1h61m982 2h63m-1208 2h47m1088 1h35m-1 1h40m-1282 1h50m1134 2h103m-1297 2h90m1128 2h29m4 0h107m-1137 1h33m980 0h49m15 0h30m-61 2h50m-1355 3h51m-3 2h124m14 0h23m925 0h21m-898 1h30m967 1h39m78 0h23m-1173 1h36m519 0h49m-723 1h27m129 0h23m966 2h29m39 1h28m-1205 1h32m1182 1h32m-122 1h51m-1198 1h63m1184 1h54m-15 2h16m-91 1h18m-55 1h90m32 1h22m-322 2h37m-25 1h38m128 6h42m57 0h31m-275 2h24m79 3h44m107 0h22m-675 1h41m461 0h48m-14 6h23m-164 1h28m-3 1h28m49 4h38m-19 1h18m29 2h23m-209 1h62m-74 1h42m131 2h28m-87 2h14m8 0h14m92 4h5m-30 3h29"/>
<path stroke="#04030a" stroke-opacity=".3" stroke-width="1" d="M1404 581.5h44m-57 9h89m-1169 7h96m1074 0h28m-185 2h50m57 2h42m8 1h31m-88 4h88m-435 3h67m160 4h149m-1244 4h114m-78 1h100m947 2h67m-65 1h103m-1156 2h160m967 1h95m-1187 2h60m1104 0h72m-288 1h71m156 0h61m-1404 2h87m155 2h73m846 0h128m-1068 1h54m-293 1h111m63 2h59m1046 0h104m-43 1h82m-1414 1h89m62 0h70m789 2h81m47 1h125m-194 1h181m71 2h93m-82 2h76m-1232 1h45m-185 1h137m887 2h55m54 0h115m-1270 4h47m125 0h35m767 2h64m20 0h77m-967 1h45m-82 1h106m-240 3h45m129 0h41m783 0h44m-899 1h43m38 1h55m-55 1h55m-115 3h54m894 1h69m-960 2h57m840 2h117m-1233 5h74m92 0h130m761 0h61m-985 1h139m806 1h114m-208 2h33m-933 2h64m94 0h35m-190 1h49m94 0h45m748 0h43m62 4h127m-184 1h129m-1311 1h84m6 0h94m147 1h29m-258 6h51m129 0h54m833 0h111m-1153 1h64m947 3h41m118 2h132m-253 2h88m-1131 1h59m1021 0h60m-23 1h71m-172 2h56"/>
<path stroke="#5b48a0" stroke-opacity=".2" stroke-width="3" d="M1242 874.5h44m36 0h36m-83 3h49m-93 21h13m-9 3h16m-28 6h18m-16 3h14m-10 3h17m234 0h27m-53 12h48"/>
<path stroke="#5b48a0" stroke-opacity=".2" stroke-width="2" d="M1336 716h31m4 0h6m2 0h6m79 0h7m27 0h11m-215 4h34m160 6h8m11 12h5m-190 4h21m-54 2h15m195 2h12m-210 2h7m17 8h35m90 0h13m-147 8h7m13 2h29m-15 4h34m-125 20h22m-24 12h18m-18 2h26m3 0h17"/>
<path stroke="#04030a" stroke-opacity=".55" stroke-width="1" d="M367 625.5h42m-163 4h77m6 1h55m-117 2h33m-55 1h54m-49 1h49m-203 4h53m96 4h62m-218 12h40m119 0h46m-13 1h25m25 0h33m-123 10h20m22 2h42m-78 1h59m-208 2h16m51 1h68m195 0h47m-231 5h28m9 7h43m-121 6h23m8 0h29m-206 1h24m10 0h33m162 2h22m133 0h28m-299 4h41m72 1h20m-65 3h28m-136 4h21m19 0h25m13 0h17m18 0h28m830 1h21m-839 1h19"/>
<path stroke="#5b48a0" stroke-opacity=".4" stroke-width="2" d="M1408 786h12"/></g><path fill="#33505a" fill-opacity=".44" d="M275 677q-2 2-2 3t7 3 15 1 9-1 1-1-1-1-1-1 10 2q9 1 14 0t6-1 1-1-7-2-29-2-23 1zM496 660q-2 2-1 2t15 1 17 0 3-2-1-1-14-1-15 0-4 1z"/>
<path fill="#33505a" fill-opacity=".2" d="M840 725q-15 1-18 2t-6 1-6 1-2 2 2 0 8 1 6 2 0 1-5 1-6 1 6 3 24 1 27-1q10-2 13-3t4-2-1-1q0-1-2-1t-3 0 2-1 4-1q0-1-2-3t-5-2-14-1-26 0zM1208 714q-10 2-8 3t4 1 3-1 9-2q7 0 13 1t8 0 0-2-2-1q-2 0-3 0t-3 0-4 0q-3-1-5-1t-12 2z"/>
<path fill="#0c1216" fill-opacity=".62" d="M263 670q0 1 13 1t13 1 1 1 0-1 0-1 1 0 1 1 1-2q0-1-15-1t-15 1z"/>
<path fill="#33505a" fill-opacity=".2" d="M293 676q0 0-4 1t-10-1q-5 0-6 1t-1 3 3 2 4 2 2 0 1-1q-1-1-1-2t9-2q8-2 6-3t-3 0zM497 659q-2 0-3 2t0 2 6 1 5 0 1 0 2 0 1-1 2-3-5-2-9 1zM1204 743q0 1 2 1t8 0 7-1-8-1-9 1zM305 682q-1 1-3 2t-1 1 1 0 1 0 2 0 2 0 2-1 3 0q3 0 0-1t-4-2q-2 0-3 1zM1230 732q0 2 1 2t4 0 3 0 1 0 1-2-1 0-1 1-4-1-4 0z"/>
<path fill="#33505a" fill-opacity=".3" d="M527 658q0 1 1 2t1 2-3 1 2 1q4 0 5-1t2-1-3-3q-4-1-5-1z"/>
<path fill="#0c1216" fill-opacity=".62" d="M1225 692q3 0 3 1t4 1 5 1 0 1 0 1 2 1 1 0-1-1 0-1 0-1 0-1 1-2-9-1-6 1z"/>
</svg></g></svg>
<g class="f" style="animation-duration:42s;animation-delay:6s"><ellipse cx="36%" cy="26%" rx="30%" ry="20%" fill="url(#fl)" opacity="0.8"/><ellipse cx="38%" cy="21%" rx="15%" ry="10%" fill="url(#fl)" opacity="0.8"/>
<svg x="37%" y="100%" overflow="visible"><g class="k" fill="none" stroke="#a48ff0" stroke-linejoin="round"><use href="#b1" stroke-width="13" opacity=".08"/><use href="#b1" stroke-width="5" opacity=".22"/><use href="#b1a" stroke-width="3.4" opacity=".16"/><g stroke="#ece4ff"><use href="#b1" stroke-width="1.7"/><use href="#b1a" stroke-width=".9" opacity=".75"/></g><use href="#b1" transform="matrix(1 0 0 -.5 0 -567)" stroke-width="3" opacity=".2"/></g></svg></g>
<g class="f" style="animation-duration:54s;animation-delay:20s"><ellipse cx="63%" cy="30%" rx="26%" ry="17%" fill="url(#fl)" opacity="0.6"/><ellipse cx="65%" cy="25%" rx="13%" ry="8.5%" fill="url(#fl)" opacity="0.6"/>
<svg x="62%" y="100%" overflow="visible"><g class="k" fill="none" stroke="#a48ff0" stroke-linejoin="round"><use href="#b2" stroke-width="13" opacity=".08"/><use href="#b2" stroke-width="5" opacity=".22"/><use href="#b2a" stroke-width="3.4" opacity=".16"/><g stroke="#ece4ff"><use href="#b2" stroke-width="1.7"/><use href="#b2a" stroke-width=".9" opacity=".75"/></g><use href="#b2" transform="matrix(1 0 0 -.5 0 -567)" stroke-width="3" opacity=".2"/></g></svg></g>
<g class="f" style="animation-duration:36s;animation-delay:16s"><ellipse cx="50%" cy="18%" rx="38%" ry="15%" fill="url(#fl)" opacity="0.7"/><ellipse cx="52%" cy="13%" rx="19%" ry="7.5%" fill="url(#fl)" opacity="0.7"/></g>
<svg x="100%" y="100%" overflow="visible"><g class="k"><g transform="translate(-1512 -945)">
<g class="m"><g clip-path="url(#mn)"><circle cx="1412" cy="156" r="172" fill="#14111d"/><g fill="url(#m)"><circle cx="1451" cy="213" r="80" opacity=".95"/>
<circle cx="1376" cy="163" r="80" opacity=".85"/>
<circle cx="1351" cy="263" r="80" opacity=".74"/>
<circle cx="1476" cy="138" r="80" opacity=".77"/>
<circle cx="1476" cy="288" r="80" opacity=".91"/>
<circle cx="1401" cy="63" r="80" opacity=".48"/>
<ellipse cx="1511" cy="213" rx="50" ry="80" opacity=".74"/>
<circle cx="1401" cy="313" r="80" opacity=".83"/></g>
<g fill="url(#n)"><circle cx="1451" cy="88" r="80" opacity=".95"/>
<circle cx="1326" cy="163" r="80" opacity=".58"/></g>
<g fill="url(#p)"><ellipse cx="1486" cy="278" rx="33" ry="50" opacity=".54"/></g>
<g fill="url(#n)"><ellipse cx="1351" cy="273" rx="50" ry="20" opacity=".95"/></g>
<g fill="url(#p)"><circle cx="1326" cy="63" r="80" opacity=".27"/>
<circle cx="1451" cy="213" r="50" opacity=".28"/></g>
<g fill="url(#o)"><circle cx="1481" cy="93" r="50" opacity=".32"/>
<ellipse cx="1406" cy="68" rx="20" ry="33" opacity=".54"/></g>
<g fill="url(#m)"><ellipse cx="1456" cy="158" rx="50" ry="33" opacity=".41"/></g>
<g fill="url(#n)"><circle cx="1391" cy="123" r="50" opacity=".86"/></g>
<g fill="url(#m)"><ellipse cx="1436" cy="268" rx="33" ry="50" opacity=".48"/>
<ellipse cx="1421" cy="103" rx="33" ry="13" opacity=".37"/></g>
<g fill="url(#p)"><circle cx="1501" cy="13" r="80" opacity=".23"/></g>
<g fill="url(#o)"><ellipse cx="1416" cy="23" rx="80" ry="20" opacity=".45"/></g>
<g fill="url(#m)"><circle cx="1406" cy="198" r="20" opacity=".53"/>
<ellipse cx="1516" cy="113" rx="20" ry="50" opacity=".35"/></g>
<g fill="url(#o)"><ellipse cx="1321" cy="253" rx="20" ry="33" opacity=".3"/>
<ellipse cx="1266" cy="148" rx="33" ry="80" opacity=".95"/>
<circle cx="1336" cy="128" r="33" opacity=".32"/></g>
<g fill="url(#n)"><circle cx="1306" cy="208" r="33" opacity=".35"/></g>
<g fill="url(#o)"><ellipse cx="1511" cy="163" rx="13" ry="20" opacity=".4"/></g>
<g fill="url(#m)"><ellipse cx="1456" cy="53" rx="50" ry="13" opacity=".17"/>
<circle cx="1466" cy="308" r="20" opacity=".89"/>
<ellipse cx="1496" cy="138" rx="50" ry="13" opacity=".32"/></g>
<g fill="url(#o)"><ellipse cx="1491" cy="118" rx="50" ry="13" opacity=".23"/>
<ellipse cx="1451" cy="73" rx="20" ry="50" opacity=".21"/></g>
<g fill="url(#p)"><ellipse cx="1326" cy="-2" rx="80" ry="33" opacity=".31"/></g>
<g fill="url(#m)"><circle cx="1431" cy="63" r="13" opacity=".33"/></g>
<g fill="url(#n)"><ellipse cx="1366" cy="218" rx="20" ry="33" opacity=".95"/></g>
<g fill="url(#m)"><ellipse cx="1301" cy="333" rx="80" ry="50" opacity=".6"/></g>
<g fill="url(#p)"><ellipse cx="1446" cy="3" rx="80" ry="20" opacity=".2"/></g>
<g fill="url(#o)"><circle cx="1336" cy="38" r="20" opacity=".85"/></g>
<g fill="url(#p)"><ellipse cx="1276" cy="68" rx="20" ry="33" opacity=".24"/></g>
<g fill="url(#m)"><ellipse cx="1506" cy="233" rx="33" ry="20" opacity=".36"/></g>
<g fill="url(#p)"><ellipse cx="1421" cy="123" rx="80" ry="20" opacity=".41"/></g>
<g fill="url(#m)"><ellipse cx="1346" cy="213" rx="20" ry="33" opacity=".13"/></g>
<g fill="url(#o)"><ellipse cx="1326" cy="178" rx="20" ry="33" opacity=".21"/>
<ellipse cx="1301" cy="93" rx="20" ry="33" opacity=".92"/></g>
<g fill="url(#m)"><ellipse cx="1421" cy="153" rx="33" ry="13" opacity=".22"/></g>
<g fill="url(#o)"><ellipse cx="1481" cy="28" rx="50" ry="20" opacity=".48"/></g>
<g fill="url(#m)"><ellipse cx="1391" cy="263" rx="50" ry="13" opacity=".19"/></g>
<g fill="url(#p)"><circle cx="1376" cy="238" r="80" opacity=".1"/></g>
<g fill="url(#m)"><ellipse cx="1336" cy="88" rx="20" ry="33" opacity=".07"/></g>
<g fill="url(#o)"><ellipse cx="1481" cy="68" rx="33" ry="8" opacity=".4"/></g>
<g fill="url(#n)"><ellipse cx="1476" cy="58" rx="13" ry="8" opacity=".95"/></g>
<g fill="url(#o)"><ellipse cx="1286" cy="288" rx="20" ry="33" opacity=".95"/></g>
<g fill="url(#m)"><ellipse cx="1431" cy="238" rx="13" ry="20" opacity=".33"/></g>
<g fill="url(#p)"><ellipse cx="1486" cy="98" rx="50" ry="33" opacity=".25"/></g>
<g fill="url(#m)"><ellipse cx="1421" cy="113" rx="20" ry="8" opacity=".2"/></g>
<g fill="url(#p)"><ellipse cx="1466" cy="153" rx="33" ry="20" opacity=".14"/></g>
<g fill="url(#o)"><circle cx="1436" cy="78" r="13" opacity=".3"/></g>
<g fill="url(#n)"><ellipse cx="1411" cy="38" rx="50" ry="13" opacity=".49"/></g>
<g fill="url(#o)"><ellipse cx="1366" cy="98" rx="20" ry="50" opacity=".13"/>
<ellipse cx="1366" cy="278" rx="13" ry="5" opacity=".29"/></g>
<g fill="url(#n)"><ellipse cx="1436" cy="198" rx="13" ry="20" opacity=".26"/>
<ellipse cx="1491" cy="273" rx="13" ry="20" opacity=".44"/></g>
<g fill="url(#m)"><ellipse cx="1396" cy="223" rx="20" ry="50" opacity=".08"/>
<ellipse cx="1491" cy="173" rx="13" ry="33" opacity=".23"/></g>
<g fill="url(#n)"><ellipse cx="1511" cy="163" rx="13" ry="20" opacity=".95"/></g>
<g fill="url(#m)"><ellipse cx="1291" cy="233" rx="13" ry="33" opacity=".07"/>
<ellipse cx="1396" cy="98" rx="8" ry="20" opacity=".17"/></g>
<g fill="url(#p)"><ellipse cx="1401" cy="298" rx="80" ry="20" opacity=".16"/></g>
<g fill="url(#o)"><ellipse cx="1411" cy="98" rx="8" ry="20" opacity=".2"/></g>
<g fill="url(#m)"><circle cx="1386" cy="138" r="13" opacity=".19"/></g>
<g fill="url(#p)"><ellipse cx="1421" cy="253" rx="13" ry="20" opacity=".26"/></g>
<g fill="url(#o)"><ellipse cx="1281" cy="108" rx="20" ry="33" opacity=".95"/>
<ellipse cx="1356" cy="273" rx="20" ry="5" opacity=".23"/></g>
<g fill="url(#m)"><ellipse cx="1301" cy="138" rx="20" ry="33" opacity=".05"/></g>
<g fill="url(#o)"><ellipse cx="1456" cy="228" rx="13" ry="33" opacity=".07"/></g>
<g fill="url(#m)"><ellipse cx="1356" cy="283" rx="20" ry="8" opacity=".19"/>
<ellipse cx="1446" cy="48" rx="13" ry="8" opacity=".16"/></g>
<g fill="url(#n)"><circle cx="1366" cy="178" r="13" opacity=".37"/>
<ellipse cx="1296" cy="28" rx="50" ry="20" opacity=".15"/></g>
<g fill="url(#o)"><ellipse cx="1386" cy="18" rx="50" ry="20" opacity=".21"/></g>
<g fill="url(#m)"><ellipse cx="1366" cy="253" rx="20" ry="13" opacity=".18"/></g>
<g fill="url(#o)"><ellipse cx="1311" cy="233" rx="20" ry="33" opacity=".14"/></g>
<g fill="url(#m)"><ellipse cx="1351" cy="168" rx="13" ry="20" opacity=".14"/></g>
<g fill="url(#o)"><ellipse cx="1281" cy="268" rx="13" ry="33" opacity=".95"/></g>
<g fill="url(#m)"><circle cx="1296" cy="258" r="13" opacity=".1"/></g>
<g fill="url(#o)"><ellipse cx="1461" cy="63" rx="13" ry="8" opacity=".34"/>
<ellipse cx="1256" cy="168" rx="33" ry="80" opacity=".95"/></g>
<g fill="url(#m)"><circle cx="1466" cy="258" r="13" opacity=".29"/>
<ellipse cx="1526" cy="98" rx="33" ry="13" opacity=".27"/></g>
<g fill="url(#o)"><ellipse cx="1361" cy="208" rx="8" ry="13" opacity=".21"/></g>
<g fill="url(#p)"><ellipse cx="1461" cy="278" rx="13" ry="20" opacity=".13"/>
<circle cx="1396" cy="238" r="33" opacity=".17"/></g>
<g fill="url(#m)"><ellipse cx="1411" cy="273" rx="50" ry="13" opacity=".56"/></g>
<g fill="url(#o)"><ellipse cx="1486" cy="73" rx="20" ry="8" opacity=".34"/>
<circle cx="1401" cy="53" r="20" opacity=".13"/></g>
<g fill="url(#m)"><ellipse cx="1511" cy="253" rx="8" ry="13" opacity=".29"/>
<ellipse cx="1426" cy="328" rx="80" ry="20" opacity=".95"/>
<circle cx="1421" cy="203" r="13" opacity=".23"/>
<ellipse cx="1476" cy="278" rx="8" ry="13" opacity=".25"/>
<ellipse cx="1431" cy="108" rx="20" ry="5" opacity=".15"/>
<circle cx="1326" cy="243" r="13" opacity=".11"/></g>
<g fill="url(#o)"><circle cx="1311" cy="168" r="13" opacity=".24"/></g>
<g fill="url(#n)"><ellipse cx="1411" cy="138" rx="20" ry="13" opacity=".95"/></g>
<g fill="url(#p)"><ellipse cx="1441" cy="68" rx="80" ry="20" opacity=".12"/></g>
<g fill="url(#m)"><ellipse cx="1451" cy="123" rx="13" ry="8" opacity=".14"/></g>
<g fill="url(#p)"><ellipse cx="1506" cy="213" rx="13" ry="20" opacity=".12"/></g>
<g fill="url(#m)"><ellipse cx="1481" cy="213" rx="8" ry="20" opacity=".24"/>
<ellipse cx="1436" cy="248" rx="8" ry="13" opacity=".37"/></g>
<g fill="url(#p)"><ellipse cx="1431" cy="268" rx="8" ry="20" opacity=".26"/></g>
<g fill="url(#m)"><ellipse cx="1381" cy="63" rx="13" ry="8" opacity=".13"/>
<circle cx="1461" cy="298" r="8" opacity=".71"/></g>
<g fill="url(#p)"><circle cx="1386" cy="168" r="20" opacity=".1"/></g>
<g fill="url(#m)"><ellipse cx="1441" cy="63" rx="8" ry="5" opacity=".17"/>
<ellipse cx="1336" cy="268" rx="8" ry="13" opacity=".14"/>
<circle cx="1406" cy="243" r="13" opacity=".11"/>
<ellipse cx="1351" cy="223" rx="8" ry="13" opacity=".14"/></g>
<g fill="url(#o)"><circle cx="1361" cy="238" r="13" opacity=".11"/></g>
<g fill="url(#m)"><ellipse cx="1371" cy="223" rx="8" ry="20" opacity=".1"/></g>
<g fill="url(#o)"><ellipse cx="1416" cy="73" rx="13" ry="33" opacity=".1"/></g>
<g fill="url(#m)"><circle cx="1426" cy="93" r="8" opacity=".16"/></g>
<g fill="url(#p)"><ellipse cx="1396" cy="58" rx="33" ry="80" opacity=".08"/></g>
<g fill="url(#m)"><ellipse cx="1471" cy="93" rx="20" ry="13" opacity=".06"/>
<ellipse cx="1461" cy="203" rx="20" ry="13" opacity=".18"/>
<ellipse cx="1461" cy="138" rx="50" ry="13" opacity=".08"/></g>
<g fill="url(#o)"><ellipse cx="1326" cy="223" rx="8" ry="20" opacity=".15"/></g>
<g fill="url(#p)"><circle cx="1431" cy="123" r="20" opacity=".35"/></g>
<g fill="url(#m)"><ellipse cx="1441" cy="163" rx="20" ry="8" opacity=".2"/></g>
<g fill="url(#o)"><circle cx="1451" cy="33" r="13" opacity=".3"/>
<ellipse cx="1381" cy="278" rx="33" ry="8" opacity=".12"/>
<ellipse cx="1366" cy="73" rx="20" ry="13" opacity=".13"/>
<ellipse cx="1306" cy="78" rx="20" ry="8" opacity=".84"/></g>
<g fill="url(#m)"><circle cx="1316" cy="293" r="13" opacity=".09"/>
<circle cx="1351" cy="88" r="13" opacity=".06"/></g>
<g fill="url(#o)"><ellipse cx="1351" cy="268" rx="13" ry="5" opacity=".14"/></g>
<g fill="url(#m)"><circle cx="1371" cy="268" r="8" opacity=".18"/></g>
<g fill="url(#o)"><ellipse cx="1301" cy="293" rx="8" ry="13" opacity=".95"/></g>
<g fill="url(#p)"><ellipse cx="1456" cy="158" rx="80" ry="33" opacity=".03"/></g>
<g fill="url(#m)"><ellipse cx="1426" cy="68" rx="5" ry="13" opacity=".12"/></g>
<g fill="url(#p)"><ellipse cx="1501" cy="263" rx="13" ry="20" opacity=".14"/></g>
<g fill="url(#o)"><circle cx="1341" cy="188" r="13" opacity=".1"/></g>
<g fill="url(#m)"><circle cx="1441" cy="43" r="8" opacity=".11"/></g>
<g fill="url(#p)"><circle cx="1336" cy="293" r="13" opacity=".22"/></g>
<g fill="url(#m)"><ellipse cx="1316" cy="193" rx="20" ry="13" opacity=".05"/>
<ellipse cx="1296" cy="83" rx="33" ry="8" opacity=".04"/></g>
<path fill="#fbf4ff" fill-opacity=".2" d="M1446 266.4L1468.2 313.5 1440 269.6zM1439.9 269.5L1416.7 214.1 1446.1 266.5zM1439.6 267.8L1446.3 204.1 1446.4 268.2zM1442.5 271.4L1397.4 261.6 1443.5 264.6zM1441.8 264.8L1491.9 250.2 1444.2 271.2z"/>
<path fill="#fbf4ff" fill-opacity=".09" d="M1346.9 154.3L1355.9 185.1 1343.1 155.7zM1345.9 153.2L1380.3 173.8 1344.1 156.8zM1345.1 157L1315.1 157.1 1344.9 153zM1344.3 153.1L1380.7 142 1345.7 156.9zM1310.6 182.1L1327 214.2 1307.4 183.9zM1310 181.5L1342.2 205.4 1308 184.5zM1309.3 181.2L1346.6 188.3 1308.7 184.8zM1310.7 183.7L1297.8 210.8 1307.3 182.3z"/></g><g fill="url(#b)"><ellipse cx="1269" cy="151" rx="28" ry="70" opacity=".55"/></g>
<g fill="url(#c)"><ellipse cx="1304" cy="60" rx="28" ry="18" opacity=".09"/></g>
<g fill="url(#b)"><ellipse cx="1276" cy="18" rx="18" ry="46" opacity=".28"/></g>
<g fill="url(#a)"><ellipse cx="1255" cy="74" rx="28" ry="18" opacity=".16"/>
<ellipse cx="1514" cy="18" rx="28" ry="18" opacity=".21"/></g>
<g fill="url(#b)"><ellipse cx="1472" cy="39" rx="46" ry="11" opacity=".85"/>
<ellipse cx="1255" cy="60" rx="18" ry="7" opacity=".25"/></g>
<g fill="url(#c)"><circle cx="1304" cy="18" r="11" opacity=".08"/></g>
<g fill="url(#a)"><ellipse cx="1374" cy="11" rx="28" ry="11" opacity=".18"/></g>
<g fill="url(#b)"><ellipse cx="1402" cy="11" rx="46" ry="18" opacity=".08"/></g>
<g fill="url(#c)"><ellipse cx="1234" cy="130" rx="18" ry="46" opacity=".03"/></g>
<g fill="url(#a)"><ellipse cx="1416" cy="18" rx="70" ry="28" opacity=".13"/></g>
<g fill="url(#b)"><ellipse cx="1276" cy="102" rx="28" ry="18" opacity=".39"/>
<ellipse cx="1304" cy="249" rx="46" ry="11" opacity=".14"/>
<ellipse cx="1262" cy="200" rx="18" ry="28" opacity=".3"/></g>
<g fill="url(#c)"><ellipse cx="1241" cy="207" rx="11" ry="28" opacity=".04"/></g>
<g fill="url(#b)"><ellipse cx="1402" cy="11" rx="70" ry="28" opacity=".05"/></g>
<g fill="url(#c)"><ellipse cx="1283" cy="221" rx="11" ry="18" opacity=".07"/></g>
<g fill="url(#a)"><ellipse cx="1395" cy="-3" rx="28" ry="46" opacity=".12"/></g>
<g fill="url(#b)"><ellipse cx="1325" cy="74" rx="18" ry="46" opacity=".79"/>
<ellipse cx="1276" cy="242" rx="7" ry="18" opacity=".35"/></g>
<g fill="url(#a)"><ellipse cx="1339" cy="25" rx="11" ry="7" opacity=".13"/></g>
<g fill="url(#b)"><ellipse cx="1409" cy="-3" rx="46" ry="70" opacity=".04"/></g>
<g fill="url(#a)"><circle cx="1416" cy="39" r="70" opacity=".09"/>
<ellipse cx="1269" cy="151" rx="18" ry="46" opacity=".04"/></g>
<g fill="url(#b)"><ellipse cx="1290" cy="32" rx="18" ry="7" opacity=".11"/></g>
</g><path id="mt" fill="url(#mo)" d="M1511 284l-14 10-8 8-3 1-3 0-5 3-8 1-10 5-7 1-8 4-7 0-4 1-4 0-5 1-14 0-22 2-6 0-5 2-9 1-24 36-10 9-10 7-3-1-7 3-2 2-2-6 1-4-1-1 0-4-1 1 0 2-2 10 0 1-1 2 1 1-2 5 2 1-3 3-3 0-2 3-5 3-2-1 0-8-1-3-2 5-3-5-2 2-1 3-1 1-2-1 0-8-1-1-2 17-4 7-2 7-4 6-1 1-1-8-1-2-1 1-1 8-2 1-3 5-3 2-1 3-1 0-3-5 1-2 1 0 0-1-2-1 1-2-2-1 0-2-1-7 1-4-2-8-1 0-2 4 1 3-4 6 1 3 1 1-1 1 1 2-2 0-1 1-2-3-3 6-2-1 0-2-1 1-3 25 1 2-2 7-2 3-2-1-1-1-3-14-3-11-2-2-3-1 1-2-1-1 1-1-1-1 0-2-2 0 0-4-2 4-2 22-1 1 1 3 0 1-2 1-2-2-2 1-2-4-1-2-2 4-1 0-1 0-1-5-2 0 1-1-1-2-1-9-2 3-1 17-1 3-2-7-2 2 0 3-1 0-2 5-3 1-4-2 1-1-1-9-2 0-1 7 0 1-1-1-1 1-1-4-2-2-2 10 0 15-3 12-3 1-1-3-1-1-1 4-2 3-4 10-2 0-1-3-2-17 0-1-1 1-1 4-3-4-2 1-2-1-1-8-2 5-1 9 1 1-1 2-2 3-1-1-1-6-1-1-2 8 0 1-2 0-2-3 1-3-1-3-2-3 1-1-1-5 1-2-2-5-2 2-2 12 0 10-2 1 1 1-1 1 0 1 2 1-1 1-1-1-3-3-1-1-1 2-3 3-2 7-2 5-3 3-5-4 0-3-2-2 1-1-1-1 1-2-2-4 1-2 1 0-1-2 1-1-3-6 0-2 1-2-2-14-1-3-2 8 1 3-1 2 0 2-1 8 0 2 1 2-1 1 0 4-2 7 1 1-5 20-2 3-2-1 1-3-1-1 1-1-2-5 1-4-2-16 0-1-1 0-2 12-1 2 1 1 0 1 0 1-1 0-3-4-1 7-3 7-3-1 2-1-2-3 2-1 0-1-1-4-2-2 0-2 0-4-1 1-2 12-1 5 1 2-1 4-2 4-2 2-2 5-2 0-1-3-1-7 0-3-1 2-2 0-2-9-1-2-2 3-2 12-2 4-2 2-1-4-1 3-6 6-5-1-4-7-2 0-2-4-1 0-2 4-3 4-2-1 0-3-1 0-2 1 1 1-1-1-1 1-4-6-2 0-3 8-2 1-2 4-1-1-2 1-2-1-3 4-2-3-1 0-1 0-3 4-3-3-2-3-2 3-4 3-2 2-1 1-2-2-1 2-2 0-3 3-2-1-2-4-2-1-2 1-9 10-2-2-1 2-3 1-5 7-3 0-3 2-3 3 0 2 668 0 0-283z"/><g clip-path="url(#mc)"><g fill="url(#c)"><circle cx="1415" cy="559" r="108" opacity=".26"/></g>
<g fill="url(#b)"><circle cx="1163" cy="487" r="108" opacity=".48"/>
<circle cx="1271" cy="415" r="108" opacity=".39"/></g>
<g fill="url(#c)"><circle cx="1487" cy="559" r="63" opacity=".13"/>
<ellipse cx="1352" cy="532" rx="23" ry="36" opacity=".13"/></g>
<g fill="url(#b)"><ellipse cx="1415" cy="559" rx="63" ry="108" opacity=".09"/></g>
<g fill="url(#a)"><circle cx="1487" cy="415" r="108" opacity=".06"/></g>
<g fill="url(#c)"><ellipse cx="1397" cy="271" rx="108" ry="63" opacity=".74"/></g>
<g fill="url(#b)"><ellipse cx="1091" cy="451" rx="63" ry="108" opacity=".41"/>
<ellipse cx="1262" cy="496" rx="63" ry="36" opacity=".24"/>
<ellipse cx="1433" cy="496" rx="36" ry="23" opacity=".23"/></g>
<g fill="url(#c)"><ellipse cx="1181" cy="532" rx="63" ry="36" opacity=".04"/></g>
<g fill="url(#a)"><ellipse cx="1451" cy="532" rx="36" ry="23" opacity=".32"/></g>
<g fill="url(#c)"><ellipse cx="1514" cy="478" rx="63" ry="36" opacity=".05"/></g>
<g fill="url(#b)"><circle cx="1496" cy="523" r="23" opacity=".19"/></g>
<g fill="url(#c)"><ellipse cx="1289" cy="361" rx="63" ry="36" opacity=".19"/>
<circle cx="1325" cy="496" r="23" opacity=".05"/></g>
<g fill="url(#b)"><ellipse cx="1307" cy="487" rx="14" ry="36" opacity=".32"/></g>
<g fill="url(#c)"><ellipse cx="1289" cy="514" rx="14" ry="23" opacity=".07"/>
<ellipse cx="1379" cy="523" rx="36" ry="23" opacity=".05"/></g>
<g fill="url(#b)"><ellipse cx="1361" cy="505" rx="14" ry="9" opacity=".31"/></g>
<g fill="url(#c)"><ellipse cx="1478" cy="559" rx="63" ry="14" opacity=".06"/>
<ellipse cx="1424" cy="415" rx="36" ry="23" opacity=".04"/></g>
<g fill="url(#b)"><ellipse cx="893" cy="523" rx="108" ry="63" opacity=".23"/></g>
<g fill="url(#a)"><ellipse cx="1307" cy="460" rx="63" ry="36" opacity=".04"/></g>
<g fill="url(#b)"><ellipse cx="1334" cy="424" rx="23" ry="14" opacity=".41"/>
<ellipse cx="1388" cy="568" rx="63" ry="14" opacity=".06"/></g>
<g fill="url(#c)"><ellipse cx="1109" cy="496" rx="36" ry="14" opacity=".05"/></g>
<g fill="url(#b)"><ellipse cx="1199" cy="487" rx="14" ry="36" opacity=".34"/></g>
<g fill="url(#c)"><ellipse cx="1334" cy="559" rx="14" ry="36" opacity=".05"/></g>
<g fill="url(#b)"><circle cx="1118" cy="514" r="23" opacity=".26"/>
<ellipse cx="1433" cy="514" rx="23" ry="9" opacity=".15"/></g>
<g fill="url(#a)"><ellipse cx="1064" cy="550" rx="36" ry="23" opacity=".11"/></g>
<g fill="url(#c)"><ellipse cx="1469" cy="370" rx="23" ry="9" opacity=".05"/></g>
<path fill="#050409" fill-opacity=".5" d="M1462 310q-2 2-1 3t1 2 2 1 2-2 1-3q0-2-1-2t-4 1z"/>
<path fill="#5b4b86" fill-opacity=".5" d="M1453 313q0 0-1 0t-1 1 2 1 4 0 1-1q1-1-2-2t-3 1z"/>
<path fill="#5b4b86" fill-opacity=".22" d="M1436 317q-1 1-7 2t-7 1-1 0-2 0-3-1q-3 1-3 1t2 3 4 2q1 1 6-1t8-1 7-1q3-1 4-3t-2-2-4 0-2 0zM1379 323q-2 1-5 1t-2 1q0 2 1 3t3-1 4-3 5 0 4 0 2-1-4-2q-5 0-8 2zM1502 291q-1 1-3 2t-6 5 0 4 4-1q2 0 4-5t2-5-1 0z"/>
<path fill="#5b4b86" fill-opacity=".15" d="M1510 299q-2 2-3 3t-1 3 2 3 1 3-4 5-5 7-2 4 2-1 6-6 6-14q0-8-2-7z"/>
<path fill="#050409" fill-opacity=".15" d="M1507 289q-2 5-2 6t1 2 3-2 3-6q0-4-2-4t-3 4zM1488 302q-1 2-1 4t2 2 1 3-3 4-5 2-6 5-11 9-7 5 0 1 4 0q4 0 6 1t6-1 11-6 13-10 7-8-1-6-6-4-6 0q-1-2-2-2t-2 1z"/>
<path fill="#050409" fill-opacity=".22" d="M1358 483q-1 1-3 8t-1 12q0 4 0 5t1 1 2-1 3-2 1-6-1-12q-1-6-2-5z"/>
<path fill="#5b4b86" fill-opacity=".1" d="M1195 441q0 2 0 2t-2 0-1 2 3 4 5 3 4-1 2-4-1-1-2-1q-1-1-2 0t-2 0-1-2-1-3q-1 0-2 1z"/>
<path fill="#050409" fill-opacity=".5" d="M1453 313q0 0-2 1t-3 1-2 1 3 0 5 1 3-1q1-1 1-2t-2-2-3 1zM1436 317q-2 2-3 3t0 1 3 0 2-1 0-3-2 0z"/>
<path fill="#050409" fill-opacity=".33" d="M1380 322q-2 1-5 1t-2 2 3 1 3-1 3-1 2-2-1-1-3 1zM1347 455q-1 7-1 11t1 5 3-2 2-4q1-3 0-5t-1-6-1-5-1-1-2 7zM1239 464q-2 7-1 9t1 4 0 3 3 2 3 0 0-3-2-12-4-3zM1300 397q-1 3 0 6t-1 7-1 7-1 6 0 3q1 1 4 0t4-2 1-3-1-3 0-4 0-5-2-6-1-6-1-3-1 3z"/>
<path fill="#5b4b86" fill-opacity=".22" d="M1464 310q-2 2-3 3t0 1 2 1 2 0 1-2 1-3-3 0z"/>
<path fill="#5b4b86" fill-opacity=".1" d="M1495 328q-2 2-15 10t-9 7q3 0 10-5t11-7 5-4 2-2 0-1-1 0q-1 0-3 2z"/>
<path fill="#5b4b86" fill-opacity=".15" d="M1348 372q-4 1-5 1t-1 1 1 2 4 0 4-1 3-1 1-2-2-1-5 1z"/>
<path fill="#050409" fill-opacity=".22" d="M1301 451q-1 1-1 8t-2 12-1 7 0 7-1 6-1 4-3 3-2-1-2-6-1-13q-1-8-2-10t-1-1-1 4-2 12-1 12 0 5 1 2 3-2 5 0 5 2 7-1q4-2 5-4t4-2q2-1 2-2t-1-2q-2-2-3-4t0-3 0-6-1-5q0-2-1-5t-1-4-1-7-2-6-1 0zM1490 301q-2 2-2 2t2 0 3-1 1-1-1-1-1-1-2 2z"/>
<path fill="#050409" fill-opacity=".5" d="M1464 309q-2 2-2 3t1 1 2 1 1 0 1-1 0-1-1-1 1-1 0-2-3 1z"/>
<path fill="#5b4b86" fill-opacity=".15" d="M1406 328q-2 1-4 2t-2 2 4 0 6 0q2-1 2-2t1-1q0-1-1-2t-3 0-3 1zM1455 314q-4 2-4 2t3 1 4-1 2-2-1-1-4 1zM1286 386q0 2 1 4t2 3 1-1 0-2-2-3-2-1zM1434 318q-2 1-1 2t1 1 3 0q1 0 1-2t0-2-4 1zM1135 475q-1 1-1 1t1 2 2 2 1-1-1-3-2-1zM1181 445q0 3 1 4t2 1 0-2-1-2 0-2-1-1-1 2z"/>
<path fill="#5b4b86" fill-opacity=".06" d="M1364 488q-1 1-1 2t0 3 1 3 0 1-1 2 0 5-8 8-12 9-5 7-1 5-2 6-4 6-1 2 1 1 3-1 6-4q4-4 6-11t5-9 5-3 8-1q4 1 6 0t4-1 1-2-3-3-2-3 0-4q2-2 1-3t-3-4 3-3 7-1 2-2-2-4-6-2-5 1q-2-1-3 0z"/>
<path fill="#5b4b86" fill-opacity=".1" d="M1338 366q-2 3-2 5t1 2 2 0 3-2 4-3 2-2 0-1-4 0-6 1zM1305 391q0 0-2 0t1 4q1 3 1 4t2 2 2 2 1 2 1 2 1 2 1-1q1 0 2-3t-1-4-3-3-3-2-2-3-1-2z"/>
<path fill="#5b4b86" fill-opacity=".22" d="M1472 307q-1 1-1 1t1 1 2 1 1-1 0-1-1-2q0 0-2 1z"/>
<path fill="#050409" fill-opacity=".33" d="M1284 438q-1 7-1 9t3 1 1-9-3-1zM1208 427q-1 8-1 10t1 2 2-2 2-5-1-5-2-5-1 5z"/>
<path fill="#050409" fill-opacity=".33" d="M1473 307q-1 1-1 2t1 1 1-1 1 0 1-1 1-1-2-1q-1 0-2 1z"/>
<path fill="#5b4b86" fill-opacity=".15" d="M1464 310q-2 2-2 2t1 1 2 1 1-1 1-2-1-2q0 0-2 1zM1214 426q0 1 1 4t2 5 2 0q0 0-1-2t-1-3-1-3-2-1zM1221 447q0 2 1 6t1 5 2 1q1-1 1-2t-1-2-1-1-2-4-1-3zM1382 322q-2 1-3 1t-1 0-3 1-2 2 2 0 2-1 2 0 2 0 2-1 1-2 0-1-2 1zM1105 489q0 1 0 3t2 3 2 1-1-2-1-4q-1-1-2-1z"/>
<path fill="#5b4b86" fill-opacity=".1" d="M1462 367q-6 5-4 4t5-1 5-3 1-3-7 3zM1496 358q-7 4-9 5t1 2q2 0 8-3t8-5 2-2-1-1-9 4zM1330 397q-4 2-5 3t0 1 2 0 2 0 4-1 3-2 0-3-1-1-5 3zM1321 411q-1 2 0 3t-1 3q-1 1-1 1t2 1 3 0 0-1 0-2 0-4-1-2-2 1zM1509 302q-2 2-2 2t2 1 3-2-3-1z"/>
<path fill="#050409" fill-opacity=".22" d="M1506 322q-5 6-4 7t6 0q4-2 4-7t-1-5-5 5z"/>
<path fill="#5b4b86" fill-opacity=".22" d="M1405 320q0 0-3 0t-2 1 4 0 4 0q0 0 0-1t-1-1-2 1z"/>
<path fill="#5b4b86" fill-opacity=".06" d="M1405 401q-6 5-5 5t4-1 7 1 5 3 1 2 4 2 4 2 2 1 3-1 1-1-2-1-2-2-2-2-1-1q0-1-3-2t-4-3-3-3-2-2 0-2-1 0-6 5z"/></g><path fill="#0a0712" d="M1392.5 266.4L1391.5 267.5L1390 271.5L1387.9 273.5L1386.8 275.5L1385.5 276.8L1384.5 277L1380.5 279.9L1379.7 281.5L1379.9 282.5L1383.5 287.1L1385.5 287L1388.5 285.6L1389.3 286.5L1388.5 289.1L1387.1 291.5L1389 299.5L1389.1 300.5L1387.9 304.5L1388.7 305.5L1388.5 312.5L1389.5 315.5L1386.5 317.4L1386 318.5L1388.5 320.8L1391.5 321.1L1397.5 321L1399.5 319.9L1402.5 320.9L1406.4 321.5L1410.5 320.6L1415.5 320.7L1418.5 321.9L1421.5 321.2L1424.5 319.9L1426.2 318.5L1427.7 316.5L1427.7 315.5L1426.5 314.9L1423.5 314.8L1422.5 314.1L1418.2 313.5L1418.1 311.5L1418.9 309.5L1417.8 306.5L1417.8 303.5L1416.4 302.5L1415.5 299.8L1409.5 293.5L1408.2 290.5L1407.5 289.8L1405.5 289.4L1405.3 288.5L1406 287.5L1406 286.5L1403.5 284.5L1404.1 283.5L1403.9 280.5L1400.2 273.5L1399.1 270.5L1398.6 266.5L1397.5 266L1394.5 269.6L1393.5 267.5z"/><g class="d"><g fill="none" stroke="#1c2736"><path d="M1482.6 686.7Q1497.4 757.9 1468 829" stroke-width="4.8"/>
<path d="M1305.3 758.1Q1317.8 830.5 1292 903" stroke-width="4.2"/>
<path d="M1401.4 848.3Q1430.7 911.6 1390 975" stroke-width="7.6"/>
<path d="M1388 633Q1403.3 786 1374 939" stroke-width="4.8"/>
<path d="M1300 661Q1307.4 783 1286 905" stroke-width="3.1"/></g><g class="w" style="transform-origin:1483px 687px"><use href="#l0" fill="#2e3344"/><g clip-path="url(#k0)"><g fill="url(#s)"><ellipse cx="1487" cy="699" rx="40" ry="26" opacity=".81"/></g>
<g fill="url(#r)"><ellipse cx="1487" cy="635" rx="60" ry="40" opacity=".85"/></g>
<g fill="url(#s)"><circle cx="1475" cy="695" r="10" opacity=".95"/></g>
<g fill="url(#q)"><ellipse cx="1503" cy="723" rx="60" ry="26" opacity=".66"/></g>
<g fill="url(#r)"><ellipse cx="1483" cy="711" rx="26" ry="6" opacity=".59"/></g>
<g fill="url(#s)"><ellipse cx="1487" cy="703" rx="16" ry="4" opacity=".95"/></g>
<g fill="url(#r)"><ellipse cx="1467" cy="703" rx="10" ry="6" opacity=".68"/></g>
<g fill="url(#q)"><ellipse cx="1415" cy="719" rx="60" ry="40" opacity=".7"/></g>
<g fill="url(#s)"><circle cx="1475" cy="695" r="10" opacity=".95"/></g>
<g fill="url(#r)"><ellipse cx="1499" cy="707" rx="16" ry="4" opacity=".4"/>
<ellipse cx="1495" cy="679" rx="16" ry="26" opacity=".24"/>
<ellipse cx="1475" cy="707" rx="16" ry="4" opacity=".41"/>
<ellipse cx="1459" cy="699" rx="10" ry="16" opacity=".32"/></g>
<g fill="url(#s)"><circle cx="1471" cy="691" r="6" opacity=".95"/></g>
<g fill="url(#r)"><ellipse cx="1487" cy="695" rx="10" ry="6" opacity=".22"/>
<ellipse cx="1455" cy="635" rx="26" ry="60" opacity=".26"/></g>
<g fill="url(#s)"><ellipse cx="1487" cy="703" rx="16" ry="4" opacity=".95"/>
<ellipse cx="1511" cy="675" rx="6" ry="4" opacity=".34"/></g>
</g><path fill="url(#p0)" d="M1514 694q0-2-2-4t-4-4-6-4-7-3-8-1-7-1q-4 0-7 1t-6 2-4 3-2 4 0 5 2 4 4 4 6 4 7 3 8 1q4 1 7 1t7-1 6-3 4-3 2-4 0-4z"/>
<path fill="#e4dcf6" fill-opacity=".8" d="M1475.5 686.1L1471.5 687.7L1467.1 690.5L1466.4 692.5L1468 696.5L1474.5 701.8L1482.5 704.9L1491.5 705.3L1494.5 705L1499.2 703.5L1501.2 702.5L1502.8 700.5L1503 699.5L1502.5 698.3L1495.5 699.3L1494.5 700.2L1492.5 700.6L1488.5 699.4L1487.5 700.4L1485.5 699.9L1484 698.5L1483.7 697.5L1483.2 691.5L1483.5 690L1484.5 690.8L1485.1 689.5L1483.5 688L1481.5 687z"/><g fill="none" stroke="#8199b8" stroke-width="1"><path stroke-opacity=".22" d="M1487.1 692l18.5 18.2 21.4 18.4M1506.4 709.9l28.3 15.2M1484.6 692.2l8 19.5 5.2 21M1494.1 711.7l16.8 20.4M1481.9 691.9l-2.6 18.5-5.2 17M1480.4 710.6l2.1 19.6M1479.3 691.2l-13.2 15-18.6 9.4M1467.4 706.8l-9 14.1M1476.9 690.1l-22.3 9.9-27.6 2.9M1455.7 700.7l-19.5 8.1M1475.1 688.6l-29.5 3.8-34.5-4.8M1446.4 693.3l-28.7 1.8M1473.9 687l-33.9-2.8-41.8-15.2M1440.3 685l-39-8.6M1473.5 685.3l-35.4-9.1-47.4-25.2M1438.1 676.9l-47-20.9M1473.9 683.7l-33.7-14.8-41-24.7M1439.8 669.5l-43.3-21.9M1475.1 682.4l-29-19.8-30.5-26M1445.4 663.1l-35.7-22.1M1487.1 682.4l19.4-19.6 28.7-28.3M1505.5 662.2l20.6-32.5"/>
<path stroke-opacity=".13" d="M1476.9 681.5l-21.3-23.8-20-33.5M1454.5 658.1l-28.2-28.6M1479.3 681l-11.7-26.2-7.3-42.4M1466.1 655l-19-39.2M1481.9 681l-1.3-26.3 3.5-41.3M1479.6 654.6l-3.7-42.6M1484.6 681.5l9.7-23.9 17.7-32.9M1492.7 657.1l6.4-37.9"/></g><g fill="none" stroke="#a79fc6" stroke-width="1.1"><path stroke-opacity=".3" d="M1570.7 687.8l-.2-4.8-.4-5.6M1477.4 611.4l-9.4-.8-9.2 1.1-9 3.2-8.4 4.4M1570.1 698.6l.5-3.1 .1-3.6 0-4.1"/>
<path stroke-opacity=".52" d="M1570.1 677.4l-.7-6.3-1.3-7.1-2.3-7.4-3.9-7.1-5.9-6-7.6-4.6-8.5-3.7-8.9-3.5-8.9-3.4-8.8-3.6-8.8-3.7-8.9-3.7-9-3.4-9.2-2.5"/>
<path stroke-opacity=".13999999999999999" d="M1441.4 619.3l-7.7 5-7.1 4.9-6.6 4.5-6.2 3.9-5.7 3.2-5.3 2.6-4.9 1.9-4.1 1.7-2.8 2.2-.7 3.8 1.7 5.9 3.5 7.2 4.4 7.4 4.9 7.1 5.2 6.5 5.5 5.9 5.8 5.4 6.2 4.9 6.7 4.5 7.2 4.4 7.8 4.3 8.5 4.2 8.9 4 9.1 3.6 9.1 2.6 9.2 1.6 9.1 .5 9.3-.8 9.3-1.9 9.5-3.2 9.5-4.2 9-5 7.8-5.2 5.9-4.5 3.6-3.6 2.1-3.1 1-2.9"/></g><g clip-path="url(#k0)"><path fill="#080b12" fill-opacity=".3" d="M1471 688q-1 2 0 2t2 2 4 3q3 3 4 4t2 1 1-1 0-4-1-5-2-2q-2-1-5-1t-5 1zM1439 622q-9 6-11 7t-1 3 6 6q7 5 11 5t7 0q2-1 4 1t3 1 2-1q0-1-3-7t-2-8q0-3-1-7t-2-5-2-1-11 6zM1467 678q-2 2-3 3t0 2 7-2 7-3-2-1-4-1-5 2zM1413 676q0 1 1 1t4 2 9 3 7 1-2-2-6-3-8-2-5 0z"/>
<path fill="#080b12" fill-opacity=".44" d="M1498 700q-2 1-2 1t2 1 2 0 1-1 1-1-1 0q-1-1-3 0zM1495 706q-2 1-5 1t-4 0 2 1 4 0 4 0 4 1 2-1 1-1-2-2-3-1-3 2zM1479 678q0 2 0 2t6 1 12 3 9 3q2 0 2-1t-2-1-2-2q-1-1-4-1t-3-2-2-1-3-1-3 0-3 0q-1 0-2 0t-3 0-2 0zM1462 695q-1 2 1 2t2 0 0-1-1-2-2 1z"/>
<path fill="#080b12" fill-opacity=".44" d="M1483 700q-1 1 1 1t5 1 5 0 2-1 2-1 1-1-3 0q-3 1-5 1t-3 0-2 0-3 0z"/>
<path fill="#080b12" fill-opacity=".3" d="M1467 691q-1 2 0 3t1 2 0-2 1-2q2-1 1-2t-1-1-2 2zM1507 685q1 1 1 2t-1 2-2-1-1 1q0 1 2 2t3 4-1 4-3 3-2 3 0 1 1 0 2 1q2-1 4-1t2-8-2-9 0-2 1-1q1 1 1 0t-3-2-2 1z"/></g><g fill="none" stroke="#e6e0f8" stroke-linecap="round" stroke-width="1.6"><path stroke-opacity=".8" d="M1465.5 622.5h0m16 6h0m22 1h0m4 5h0m-38 8h0m-70 6h0m33 14h0m74 14h0m-4 2h0m-86 5h0m90 5h0m-48 5h0m-29 2h0m42 1h0m1 1h0m1 1h0m5 3h0m3 1h0m-42 0h0m46 1h0m-5 4h0m27 3h0m-39 3h0m36 3h0m3 5h0"/>
<path stroke-opacity=".46" d="M1461.5 631.5h0m-41 9h0m66 4h0m-45 2h0m-11 1h0m8 2h0m43 1h0m-53 3h0m-17 4h0m25 1h0m22 9h0m31 2h0m-39 1h0m-25 2h0m-7 0h0m32 4h0m-22 0h0m23 3h0m12 5h0m12 3h0m18 1h0m-72 7h0m38 4h0m-4 1h0m26 24h0"/>
<path stroke-opacity=".24" d="M1456.5 631.5h0m49 39h0m-69 3h0m52 0h0m8 1h0m-54 35h0m8 5h0"/></g></g><g class="w" style="transform-origin:1305px 758px"><use href="#l1" fill="#2b3142"/><g clip-path="url(#k1)"><g fill="url(#s)"><ellipse cx="1257" cy="778" rx="60" ry="40" opacity=".35"/></g>
<g fill="url(#r)"><ellipse cx="1305" cy="706" rx="60" ry="40" opacity=".69"/></g>
<g fill="url(#s)"><circle cx="1297" cy="766" r="16" opacity=".45"/></g>
<g fill="url(#r)"><ellipse cx="1253" cy="726" rx="26" ry="16" opacity=".63"/>
<ellipse cx="1341" cy="706" rx="26" ry="16" opacity=".58"/></g>
<g fill="url(#q)"><ellipse cx="1225" cy="766" rx="26" ry="16" opacity=".51"/></g>
<g fill="url(#r)"><circle cx="1273" cy="766" r="16" opacity=".24"/></g>
<g fill="url(#q)"><ellipse cx="1377" cy="726" rx="40" ry="16" opacity=".24"/></g>
<g fill="url(#s)"><ellipse cx="1289" cy="770" rx="10" ry="6" opacity=".32"/>
<ellipse cx="1301" cy="702" rx="26" ry="40" opacity=".05"/></g>
<g fill="url(#r)"><ellipse cx="1269" cy="714" rx="16" ry="10" opacity=".45"/>
<ellipse cx="1289" cy="758" rx="16" ry="6" opacity=".21"/>
<ellipse cx="1277" cy="774" rx="60" ry="10" opacity=".08"/></g>
<g fill="url(#s)"><ellipse cx="1309" cy="758" rx="16" ry="4" opacity=".16"/>
<ellipse cx="1265" cy="750" rx="26" ry="16" opacity=".05"/></g>
<g fill="url(#r)"><ellipse cx="1233" cy="742" rx="26" ry="10" opacity=".3"/></g>
<g fill="url(#s)"><ellipse cx="1365" cy="694" rx="26" ry="6" opacity=".8"/></g>
</g><path fill="url(#p1)" d="M1321 759q0-1-1-2t-4-3q-1 0-4-1t-5 0q-3 0-6 0t-6 2-6 2-5 3q-2 1-3 3t-2 3 0 3 2 3 3 2 4 2 6 0q3 0 6 0t6-1 6-3 4-3 3-3 2-3 0-4z"/><g fill="none" stroke="#8199b8" stroke-width="1"><path stroke-opacity=".22" d="M1297.5 760.1l-31.6 5.6-43.8 1.1M1265.7 765.1l-44.2-.9M1298.2 761.2l-28.7 10-40.2 4.5M1268.8 770.6l-44.7 .2M1299.5 762.1l-23.4 13.4-26.6 10.7M1275.2 775.1l-33.8 6.1M1301.3 762.6l-16.1 15.6-16.7 13.2M1284.5 778l-22.3 11.9M1312.7 755.3l28.9-14.1 30.3-19.4M1341.9 741.8l32.3-16.7M1311.7 754.2l24.8-17.9 26.2-24.8M1337.1 736.7l30.8-21.2M1310.1 753.5l18.3-20.8 19.7-35M1329.3 733l26.8-31.7M1301.3 754.7l-17-16-25.4-25.6M1285.3 738.2l-18.6-29.4M1299.5 755.9l-24-10.9-32.4-16.8M1276.1 744.4l-27.9-22.2M1298.2 757.3l-29.1-5-36.1-4.5M1269.7 751.4l-32-12.6M1297.5 758.7l-31.6 .6-38.8-.2M1266 758.8l-37.5-3.2"/>
<path stroke-opacity=".13" d="M1303.5 762.7l-7.1 16.2-5.3 13.8M1295.1 778.9l-15.2 14.3M1305.8 762.4l2.1 15 3.8 13.1M1307 777.6l-2.8 14.2M1308.1 761.7l11.2 12 16.7 10.1M1318.2 774.2l8 12.9M1310.1 760.6l19.1 7.5 25 2.8M1328.3 768.7l18.2 8.7M1311.7 759.4l25.2 1.7 31.4-8.3M1336.2 761.9l26.9-.8M1312.7 757.9l29-4 35.4-17.9M1341.4 754.6l32.9-12.6M1313.1 756.5l30.3-9.3 34-19.1M1343.4 747.8l33.5-16.3M1308.1 753.2l9.9-22.2 7.3-37.6M1319.3 731.1l17-37M1305.8 753.3l1-21.9-3-32M1307.7 731.3l3.3-32.8M1303.5 753.8l-8.6-19.8-16-28.3M1296.3 733.6l-5.8-30.8"/></g><g fill="none" stroke="#a79fc6" stroke-width="1.1"><path stroke-opacity=".3" d="M1377.6 729.5l-.9-2-1.5-2.1M1293.6 701.8l-7.9 1.8-7.9 1.8-7.8 2.2-7.5 2.9M1375.8 739.3l1.7-4.4 .5-3.1-.4-2.3"/>
<path stroke-opacity=".52" d="M1375.2 725.4l-1.9-2.5-2.4-3-2.8-3.6-3.4-4.3-4-4.9-5-5.2-6-4.9-7.1-3.2-8.1-.9-8.3 1-8.3 1.9-8.2 2.1-8.1 2-8 1.9"/>
<path stroke-opacity=".13999999999999999" d="M1262.5 710.5l-7 3.9-6 5.2-5 6.2-4 6.6-3.4 6.6-3 6.1-2.8 5.4-2.6 4.6-2.5 3.9-2.4 3.1-2 2.5-1.1 2 .7 2.3 3.3 3.1 5.5 3.8 6.7 3.9 7.1 3.6 7.1 3.1 7 2.6 7 1.9 6.9 1.3 7.1 .8 7.3 .2 7.6-.3 8-.8 8.3-1.2 8.4-1.6 8.2-2.1 7.6-2.8 7.1-3.6 6.5-4.3 6-5.2 5.5-5.9 5.1-6.6 4.6-6.9 3.8-6.8 2.7-5.8"/></g><g clip-path="url(#k1)"><path fill="#b7bfe4" fill-opacity=".3" d="M1289 765q-2 1-3 2t-1 3 1 2 2 1 3 0-1-1-3 0 0-1 2 0q1 0 2-1t2-1 3 0q1-1 2-2t-1-2-3-1q-3 0-5 1z"/>
<path fill="#080b12" fill-opacity=".3" d="M1370 721q0 1 0 2t2 1 2 0-2-2-2-1z"/>
<path fill="#080b12" fill-opacity=".44" d="M1250 722q-1 1-1 2t7 6 11 9 9 6 6 2-1-2-4-3-7-5-10-8-5-6-2-2-3 1zM1260 713q-1 1-1 2t2 1 3 3 6 6q5 5 6 5t1 1 0-2q-1-1-5-7t-6-6-2-2-1-2-3 1zM1244 728q0 0 0 1t1 1 4 2 6 3 4 2-6-5q-6-4-7-4t-2 0z"/>
<path fill="#080b12" fill-opacity=".44" d="M1364 711q0 1 1 3t0 3-1 1 2-1 3 1 2 1-3-4-4-4zM1329 694q0 1-1 1t-2 3 1 3 2-1 1-1 2-1 1 0-1 5-1 3 2-3 5-5 1-3 1-1-4-1-7 1zM1283 748q0 1 1 1t5 2 6 3 2 1 1 0-1-2-3-1q-2 0-5-2t-4-2-2 0z"/></g><g fill="none" stroke="#e6e0f8" stroke-linecap="round" stroke-width="1.6"><path stroke-opacity=".8" d="M1325.5 704.5h0m-64 13h0m-2 31h0m-29 17h0m32 15h0"/>
<path stroke-opacity=".46" d="M1343.5 707.5h0m-25 1h0m27 8h0m18 8h0m-44 3h0m-73 4h0m-4 10h0m13 2h0m-12 0h0m23 1h0m63 2h0m-47 3h0m10 4h0m-17 4h0m-8 3h0m-37 0h0m58 7h0m5 2h0m-31 0h0m22 7h0m-22 2h0m5 8h0"/>
<path stroke-opacity=".24" d="M1335.5 700.5h0m-49 13h0m51 5h0m-62 5h0m1 2h0m1 2h0m-25 2h0m26 0h0m-22 3h0m96 4h0m-57 1h0m77 1h0m-11 1h0m-115 1h0m96 2h0m-93 2h0m50 2h0m1 2h0m24 0h0m-2 1h0m-28 0h0m26 1h0m-34 1h0m30 1h0m-33 36h0"/></g></g><path fill="url(#f0)" d="M1369.5 570L1368 571.5L1367 576.5L1363.5 583L1359.5 584L1356.5 582L1354.5 582L1352.5 580L1350.5 580L1349.5 579L1348 579.5L1347.5 597L1346.5 596L1339.5 595L1336.5 593L1335 593.5L1335 595.5L1337 599.5L1339 601.5L1339 603.5L1341 605.5L1343 609.5L1343 611.5L1345 613.5L1345 615.5L1346.5 617L1347.5 617L1348 618.5L1349.5 619L1354 623.5L1354 624.5L1355.5 625L1360.5 630L1362.5 631L1368.5 631L1370.5 634L1373.5 634L1377.5 638L1381.5 639L1382.5 640L1394.5 639L1396.5 637L1397.5 637L1402 631.5L1402 627.5L1403.5 626L1404.5 626L1405 624.5L1406.5 624L1412 618.5L1412 616.5L1414 613.5L1414 610.5L1416 607.5L1416 605.5L1418 603.5L1418 600.5L1419 599.5L1419 587.5L1420 586.5L1419 575.5L1418.5 575L1416.5 577L1415.5 577L1414.5 579L1410.5 581L1407.5 585L1406 581.5L1404 579.5L1401 572.5L1399.5 571L1398.5 571L1395 574.5L1395 575.5L1393.5 577L1392.5 577L1389.5 581L1388 581.5L1387.5 583L1377.5 575L1376.5 575L1372.5 571z"/>
<path fill="#e9b4e0" fill-opacity=".2" d="M1346 607l-2 2 1 2 8 6 2 1 1-3-1-2-5-5zM1360 625l5 4 2 0 0-2-2-1-4-1z"/>
<path fill="#1f0b24" fill-opacity=".44" d="M1418 577l-2 1-3 5 1 9 1 1 2 1 1-1 1-8-1-6zM1402 629l-4 4-4 3-3 1-9 0-5-2-1 0-1 1 3 2 1 0 1 1 2 0 1 1 6 0 1-1 5 0 5-4 0-1 2-2z"/>
<path fill="#c8287f" fill-opacity=".13" d="M1370 572l-2 4-1 8-6 2-10-4-1 1 1 2 8 4 4 1 5 5 4-3 1 0 3 4 3-1 3 3 2 0 1-1 0-4 2 0 3 1 6 4 0-1 0-2-4-10-5-1-15-12z"/>
<path fill="#1f0b24" fill-opacity=".3" d="M1336 593l-1 3 1 1 1 3 2 2 0 2 3 2 7 0 4 1-3-3-9-7-2-3zM1346 613l-1 3 2 1 1 0 0 1 1 1 1 0 4 5 1 1 1 0-1-4zM1359 615l-1 2 1 1 3 0-1-2-1-1z"/>
<path fill="#1f0b24" fill-opacity=".2" d="M1399 573l-4 4-1 3 1 3 5 10 0 4-2 3 0 7 1 3 2 1 2-2 1-6 0-5-1-7 2-5 1-2-4-4-2-6zM1350 590l-1 1-1 6 0 1 5 1 8 3 1 2 1 4 1-1 3-2 1-1-1-1-2-3-5-4-4 0z"/>
<path fill="#c8287f" fill-opacity=".13" d="M1377 600l-5 5-1 6 1 2 6 6 0 3-2 1-5 1 2 2 6 3 3 1 0 3 2 0 1-1-2-6-1-5 3-3 8-6-1-5 0-1-2-1-4-3-4 0-3-2z"/>
<path fill="#e9b4e0" fill-opacity=".13" d="M1389 587l0 5 4 3 1 1 1 0 0-1-1-2z"/>
<path fill="#1f0b24" fill-opacity=".3" d="M1413 589l-1 3-1 6 1 0 1 0 2 0 0 1 0 4-6 6-1 4 3-2 4-3 1-2 2-3 0-2 1-1 0-8-1 1-2 1zM1370 631l0 2 1 1 3 0 4 4 0-1-2-2-3-2-2-1zM1418 576l-2 2-1 1-1 1-3 2-1 1 1 1 2 0 1-2 3 5 2 1 0-1-1-3 1-8z"/>
<path fill="#1f0b24" fill-opacity=".44" d="M1359 627l2 3 1 0z"/>
<path fill="#1f0b24" fill-opacity=".2" d="M1387 594l0 4 1 4 3 1 2 0 1-2 0-2-4-5zM1353 607l0 2 2 2 2 2 0 4 1 1 8 4 4 0 0-2-1-2-4 0-2-1-2-1-2-5-4-4zM1406 622l-2 1-4 5 0 1 2 2 0-3 2-2 1 0 0-1 1-1 1 0 1-1 0-1z"/>
<path fill="#e9b4e0" fill-opacity=".2" d="M1359 624l-1 1 3 1 0-1z"/>
<path fill="#e9b4e0" fill-opacity=".2" d="M1363 612l-1 3 3 2 1 0z"/>
<path fill="#e9b4e0" fill-opacity=".13" d="M1359 620l-1 1 5 3 1 0 1 1 1 0 1 2 1-1-5-4zM1384 630l-5 4 0 1 5 1 5-3 0-2-1 0-5 4 1-3zM1356 622l3 4 0-1 0-1-2-2zM1369 626l-1 1 0 1-2 2 3 1 1-1-1-1 2-1zM1354 601l4 4 2 1 0-1-1-1-4-3zM1379 629l-4 4 3 1 2-3zM1360 626l0 1 2 0 1 0 1 2 1 0 1 0 0-1-2-2zM1381 593l-1 1 1 1 2 2 0-2 0-1z"/>
<path fill="#1f0b24" fill-opacity=".44" d="M1373 596l-1 1 1 3 1 0zM1344 610l-1 2 2 2 0 2 1 0 0-1 0-1 0-1-1-2z"/>
<path fill="#1f0b24" fill-opacity=".3" d="M1355 623l-1 2 2 0 3 3 0-1z"/>
<path fill="#e9b4e0" fill-opacity=".08" d="M1375 616l-1 2 2 5 1-1 0-1-1-3z"/>
<path fill="#1f0b24" fill-opacity=".2" d="M1362 603l-2 6 6 6-4-7zM1397 576l-2 4 6 12-1 3 0 6-1 5 2 0 1 5 1-1 1-6-3-5 1-4 0-8 0-1-1 0zM1356 619l-1 1 0 1 1 1 5 2-1-1zM1360 597l-1 3 2 1 1 0z"/>
<path fill="#1f0b24" fill-opacity=".13" d="M1346 607l-1 2 5 1 6 6 0-2-2-3-1 0-3-3-3 0zM1389 612l-13 13 1 0 1 0 1 1 1-1 3-4 3-3 2-1 1 1 3-2-2 3 1 0 3-2-2 3 1 0 1 0 2-2 3 3 1-2 1-1 3 3 0-1-1-4-3-1-1-2-1 1-4-1-2-1z"/>
<path fill="#c8287f" fill-opacity=".13" d="M1359 615l-1 2 2 1 2 0-2-3zM1395 635l-3 2-8 0-3 1 5 0 7 0 3-2zM1409 602l-2 4-2 1-2 5 1 0 6-7 0-1 0-2z"/>
<path fill="#e9b4e0" fill-opacity=".13" d="M1413 611l-4 5 1 0 2-1 1-2zM1409 616l-3 3 1 2 1 0 1-1 0-3z"/>
<path fill="#1f0b24" fill-opacity=".2" d="M1391 595l-1 6 2 1 1-2 0-1zM1398 631l-4 4 2 0 3-3 0-1zM1392 635l-2 1-5 0-1 1 8 0 1-1 1 0 0-1-1 0z"/>
<path fill="#e9b4e0" fill-opacity=".08" d="M1387 585l1 2 1 0 1 1 0-1-1-2z"/>
<path fill="#1f0b24" fill-opacity=".3" d="M1340 601l-1 3 2 1 1-1 2 0zM1412 584l0 5 1 0 0-4 0-1zM1399 634l-3 3 2 0 2-2 0-1z"/>
<path fill="url(#f1)" d="M1296.5 626L1294.5 628L1293.5 627L1288.5 627L1287 628.5L1286 630.5L1286 633.5L1284 636.5L1284 639.5L1282 642.5L1282 646.5L1283 647.5L1283 651.5L1284 653.5L1290 658.5L1290 660.5L1292.5 664L1294.5 664L1295.5 665L1303.5 665L1308 662.5L1308 660.5L1309 659.5L1309 655.5L1308 653.5L1310 651.5L1311 646.5L1308 644.5L1305 638.5L1306 637.5L1306 635.5L1302 627.5L1299.5 627L1298.5 626z"/>
<path fill="#c8287f" fill-opacity=".2" d="M1296 627l-1 1-3 0-4 1-1 2 0 3 7 3 2 0 3-3 2-1 1-3-1-1-3-2z"/>
<path fill="#1f0b24" fill-opacity=".44" d="M1285 636l0 4 3 1 1-2-2-2-1-1zM1304 633l-2 4 0 2 3 1 1 0-1-1 1-1 0-2zM1291 660l0 3 2 1 2 0-2-3z"/>
<path fill="#1f0b24" fill-opacity=".2" d="M1305 639l-1 3 4 8-1 6-1 2-2 1-3 4-2 1-2-1-1 2 8 0 4-2 1-5 0-2-1-1 0-1 2-2 1-5-1-1-2-1-2-5zM1289 627l-1 2 1 0 7 1 1 4 7-2-1-2-2-1-1-1-1-1-2 1-1-1-1 1-1-1z"/>
<path fill="#1f0b24" fill-opacity=".44" d="M1285 639l-3 4 1 4 0-3 2-3zM1308 644l-1 1 2 2 2 0-1-1z"/>
<path fill="#1f0b24" fill-opacity=".3" d="M1289 640l-2 2 2 2 1-2z"/>
<path fill="#1f0b24" fill-opacity=".2" d="M1295 633l0 2-1 1-1 0 0 1 3 0 2-2 0-1-1 0-1-1zM1304 631l-2 2-2 4 2 1 0-3 2-2z"/>
<path fill="#c8287f" fill-opacity=".08" d="M1292 628l-1 2-1 1 5 0-2-1 0-2z"/>
<path fill="#1f0b24" fill-opacity=".13" d="M1288 628l-1 2-1 1 1 1 0 1 0 1 2 0 1 1 2 1 2 0 1-2-2 0-3-1-2 0 0-2 0-2z"/><g class="w" style="transform-origin:1401px 848px"><use href="#l4" fill="#35394c"/><g clip-path="url(#k4)"><g fill="url(#r)"><ellipse cx="1403" cy="749" rx="105" ry="46" opacity=".82"/></g>
<g fill="url(#s)"><ellipse cx="1368" cy="854" rx="105" ry="28" opacity=".39"/></g>
<g fill="url(#r)"><ellipse cx="1347" cy="903" rx="105" ry="46" opacity=".67"/></g>
<g fill="url(#s)"><ellipse cx="1263" cy="833" rx="70" ry="46" opacity=".36"/>
<ellipse cx="1501" cy="819" rx="105" ry="46" opacity=".2"/></g>
<g fill="url(#r)"><ellipse cx="1291" cy="756" rx="105" ry="70" opacity=".81"/>
<ellipse cx="1487" cy="749" rx="70" ry="46" opacity=".49"/></g>
<g fill="url(#s)"><ellipse cx="1403" cy="756" rx="46" ry="28" opacity=".09"/></g>
<g fill="url(#q)"><circle cx="1473" cy="875" r="46" opacity=".25"/></g>
<g fill="url(#r)"><ellipse cx="1396" cy="791" rx="105" ry="28" opacity=".2"/>
<ellipse cx="1340" cy="840" rx="18" ry="46" opacity=".3"/></g>
<g fill="url(#s)"><ellipse cx="1375" cy="847" rx="46" ry="70" opacity=".07"/></g>
<g fill="url(#r)"><ellipse cx="1382" cy="917" rx="105" ry="28" opacity=".34"/>
<ellipse cx="1424" cy="854" rx="11" ry="28" opacity=".25"/></g>
<g fill="url(#s)"><circle cx="1403" cy="854" r="18" opacity=".19"/></g>
<g fill="url(#r)"><ellipse cx="1368" cy="833" rx="46" ry="11" opacity=".19"/></g>
<g fill="url(#s)"><ellipse cx="1333" cy="882" rx="46" ry="18" opacity=".05"/></g>
<g fill="url(#q)"><ellipse cx="1508" cy="798" rx="28" ry="46" opacity=".17"/>
<ellipse cx="1256" cy="840" rx="105" ry="18" opacity=".46"/></g>
<g fill="url(#s)"><ellipse cx="1438" cy="833" rx="28" ry="18" opacity=".07"/>
<ellipse cx="1263" cy="735" rx="70" ry="46" opacity=".88"/></g>
<g fill="url(#t)"><ellipse cx="1515" cy="840" rx="46" ry="18" opacity=".23"/></g>
<g fill="url(#r)"><ellipse cx="1466" cy="742" rx="28" ry="11" opacity=".43"/></g>
<g fill="url(#s)"><ellipse cx="1403" cy="735" rx="28" ry="7" opacity=".13"/></g>
</g><path fill="url(#p4)" d="M1422 851q0-3-3-6t-6-6-9-4-11-3q-6 0-12 0t-12 1-11 4-9 5-7 6-3 7 0 6 3 6 7 6 9 4 11 3 12 1 11-2 11-3 9-5 7-6 3-7q1-3 0-7z"/><g fill="none" stroke="#8199b8" stroke-width="1.3"><path stroke-opacity=".22" d="M1415.7 848.2l56.4-5.3 65.7-19.5M1472.4 841.7l68.3-26.2M1414.4 850.8l50.9 5.4 60.2-5.2M1466.5 854.6l68.6-20M1412 853.2l40.9 15.5 44.2 15.3M1454.6 867.3l56.4 1.2M1408.6 855.2l27.7 23.6 28.5 25.7M1437.6 878.2l38.7 20.6M1404.6 856.5l11 29.1 5.1 29.8M1418.1 885l23.7 27.7M1389.3 854.1l-49.4 17.4-67.7 2.5M1341.2 872.5l-57.9 11.9M1387.5 851.9l-56.6 8.7-83-8.8M1331.5 861.8l-78.7-2.7M1386.8 849.3l-58.7-.7-76-11.3M1328.1 849.7l-76.5-6.1M1389.3 844.1l-48-21.5-53.3-35.9M1340.1 823.8l-61.1-24.5M1400.3 839.3l-4.4-41.4-1.6-59.3M1394.3 798l-13.5-58.7M1404.6 839.1l13.4-41.5 23-61.7M1415.4 797.4l4.3-62.9M1408.6 839.7l29.2-38.3 43.4-63.4M1436 800.9l30.4-67.6M1412 841.1l42.5-32.3 56.7-46.1M1453.3 808l47.4-53M1414.4 843.1l52.2-24.1 61.8-27.4M1465.5 817.6l53.3-37.2M1415.7 845.5l56.8-15.3 62.8-22.5M1472.2 829.3l61.4-27"/>
<path stroke-opacity=".13" d="M1400.3 857l-5.9 30.9-13.7 28M1396.1 887.9l-1.5 28.1M1396 856.8l-23 29.2-34 23.4M1375.1 886.4l-18.2 26.2M1392.3 855.8l-37.9 24.5-49.5 15M1356.2 881.1l-36.2 21.8M1387.5 846.6l-55.8-11-63.2-19.2M1331.1 836.9l-67.7-10.4M1392.3 841.9l-36.1-31-40.7-55.1M1354.5 811.9l-52.7-45.2M1396 840.2l-20.8-37.9-19.3-61.6M1372.8 803.1l-37.4-56.6"/></g><g fill="none" stroke="#a79fc6" stroke-width="1.1"><path stroke-opacity=".3" d="M1538.8 811.8l-2.3-4.9-2.9-5.4M1383.2 738.4l-14.9 1.1-14.7 1.7-14.5 2.8-13.8 4.9M1537.7 829.5l2.2-7.3 .1-5.6-1.2-4.8"/>
<path stroke-opacity=".52" d="M1533.6 801.5l-3.6-6.1-4.2-7.3-4.9-8.3-5.9-9.6-7.1-10.5-9-10.6-11.1-9-13.5-5.5-15-1.8-15.5 .5-15.4 1.3-15.2 1.5-15.1 1.2-14.9 1.1"/>
<path stroke-opacity=".13999999999999999" d="M1325.3 748.9l-12.5 7.4-10.9 9.9-9.2 11.4-7.9 11.8-6.9 11.3-6.3 10.4-5.8 9.2-5.4 8-5.1 6.6-4.5 5.5-3.3 4.7-.8 4.8 3.3 6.1 7.7 8 10.7 8.9 11.9 8.7 12.3 7.8 12.2 6.7 12.3 5.7 12.4 4.7 12.6 3.7 13 2.7 13.7 2 14.5 1.1 15.1 .5 15.5-.3 15.4-1.4 14.7-2.7 13.9-4.2 13.1-5.8 12.4-7.5 11.8-9.1 11.1-10.6 10.4-11.9 9.1-12.3 7.2-11.6 4.7-9.6"/></g><g clip-path="url(#k4)"><path fill="#080b12" fill-opacity=".2" d="M1390 828q1 4 0 5t-2 1-4-2-4-3-2 3q0 2-8-1t-8-2q-1 0-2 1t4 5 10 4 7-1 5 0 5 0 9 1 10 3 5 3 0 7-1 9q0 3-2 5t-3 4 0 4 3 1q1 1 2-1t3-4 4-3 3-3q0-3 2-4t0-4-1-7 0-7-3-5-5-4-5-1-4 0q-2 1-4 0t-4 0-6-3-4-1z"/>
<path fill="#080b12" fill-opacity=".44" d="M1414 736q0 0-6 0t-6 1-7 0-7 1q0 0-4 0t-5 1 2 6 3 4 2-4 2-4 3 1q2 1 2 2t2 6q0 4 0 7t0 4 2-3 2-4q0-2-2-5t0-4q0-2 1-4t8-1 10-2 3-2 2 0-3-1-4 1z"/>
<path fill="#080b12" fill-opacity=".44" d="M1440 733q-14 2-14 2t2 1 5 2 3 5 1 3 3-5 3-5 5 0 6 4 6 0 3-2 3 0 6 1 3 3-2 4q-1 3-2 5t-2 4q-2 1-3 2t-6 10-5 9 5-4 7-8 4-7 2-3q1-1 6-8t4-8-5-2-6-2-5 0-4-1q-2 0-5-1t-18 1zM1498 749q0 1 0 2t-2 4-3 4-1 3 1 3-2 1-3 1 0 2q2 2 3 2t7-7 7-7q0-1-3-5t-4-3zM1506 766q-3 4-2 3t4-1q2-2 3-2t1-1-1-2-2 0-3 3z"/>
<path fill="#080b12" fill-opacity=".3" d="M1280 797q-2 5 6 8t11 2-5-8-8-6q-1-1-4 4z"/>
<path fill="#080b12" fill-opacity=".44" d="M1395 777q0 16 0 18t0 5 2 11 2 6-1-8-1-13-1-21-1-14 0 16zM1388 773q4 14 4 12t-3-13-3-12-1-1 3 14z"/>
<path fill="#080b12" fill-opacity=".3" d="M1475 791q-11 10-12 10t0 1 13-9 12-11-1-1-12 10zM1419 739q0 2-1 9t-1 22 1-3 2-24q0-5-1-4zM1502 844q-4 1-12 3t-15 4-8 3 1 1 2 0 2-1 12-3 18-6 8-3-2 0-6 2z"/>
<path fill="#b7bfe4" fill-opacity=".44" d="M1490 812q-1 1-1 1t0 1 2 0 2-1 0-1-1-1-2 1z"/></g><g fill="none" stroke="#e6e0f8" stroke-linecap="round" stroke-width="1.6"><path stroke-opacity=".8" d="M1413.5 750.5h0m-50 5h0m91 2h0m37 6h0m-49 3h0m-101 2h0m144 2h0m-16 1h0m28 0h0m-141 3h0m52 2h0m77 1h0m-28 1h0m-56 2h0m-12 7h0m56 5h0m12 4h0m-20 10h0m-22 1h0m42 3h0m34 2h0m-8 3h0m-96 2h0m-14 0h0m131 1h0m-236 5h0m12 1h0m220 0h0m-63 1h0m-29 0h0m55 3h0m-14 1h0m-62 2h0m-121 2h0m206 0h0m-192 3h0m212 2h0m-213 5h0m9 0h0m-39 5h0m178 5h0m57 5h0"/>
<path stroke-opacity=".46" d="M1427.5 742.5h0m-70 2h0m-3 0h0m115 7h0m-126 2h0m54 12h0m23 5h0m-110 6h0m178 5h0m-82 5h0m25 5h0m-125 10h0m-26 10h0m11 4h0m115 4h0m-132 1h0m189 0h0m-151 4h0m-19 2h0m164 0h0m-78 0h0m127 12h0m-107 0h0m61 1h0m-153 0h0m175 6h0m-161 4h0m-11 2h0m61 1h0m-20 1h0m26 1h0m57 3h0m58 17h0m-8 1h0m-8 1h0m10 5h0"/></g><path fill="url(#fr)" d="M1291.5 769L1289.5 771L1287.5 771L1287.5 772L1292.5 772L1294.5 773L1297 770.5L1296.5 769L1294.5 770zM1313.5 780L1309 784.5L1307 788.5L1307 792.5L1308 793.5L1306 794.5L1306 798.5L1308 801.5L1308 804.5L1307.5 805L1306.5 804L1303.5 804L1302.5 805L1300.5 805L1296.5 808L1295.5 808L1293 810.5L1292 812.5L1292 821.5L1295 827.5L1293.5 828L1292.5 830L1290.5 829L1289 829.5L1290 830.5L1289.5 831L1287.5 830L1287 835.5L1288.5 837L1291.5 837L1292.5 838L1299.5 838L1300.5 839L1301.5 838L1303.5 838L1304.5 839L1307.5 839L1308.5 840L1316.5 840L1317.5 841L1318.5 841L1319.5 839L1321.5 839L1322.5 842L1324 841.5L1324.5 839L1326.5 839L1327.5 840L1332.5 840L1333.5 841L1338.5 841L1339.5 842L1343.5 842L1344.5 841L1346.5 841L1347.5 842L1348.5 841L1350.5 842L1352.5 841L1353.5 842L1356.5 842L1357.5 843L1358.5 843L1360.5 841L1362.5 842L1365 839.5L1364 835.5L1361.5 835L1360.5 832L1356.5 833L1355.5 834L1355 833.5L1361 825.5L1361 823.5L1362 822.5L1362 815.5L1361 813.5L1356.5 809L1352.5 807L1347 806.5L1349 802.5L1349 800.5L1350 799.5L1350 797.5L1348 794.5L1350 792.5L1350 789.5L1347 783.5L1341.5 781L1339.5 781L1338.5 782L1337.5 781L1334.5 785L1330.5 786L1329.5 785L1325.5 785L1322.5 781L1320.5 781L1319.5 780zM1313.5 846L1311.5 848L1308 848.5L1313.5 849L1315 846.5z"/>
<path fill="#a9b9c4" fill-opacity=".44" d="M1324 786l-1 2-1 2 3 1 7 2 4 0 1-1-2-2-2-3zM1304 805l-2 3 1 1 3 0 2 0 0-2-1-2z"/>
<path fill="#77667f" fill-opacity=".62" d="M1343 782l-3 2-1 3 5 2 1 0 2-2-2-3zM1349 807l-2 2 0 1 1 1 5 1 3 2 3 0-1-2-4-3-1-2zM1360 832l-1 1-2 0-1 2 3 1 5 1 0-1-2-1-1 0 0-2z"/>
<path fill="#e09a2a" fill-opacity=".44" d="M1317 782l-3 3 0 2 1 0 5 0 1-2-1-2-2-1z"/>
<path fill="#77667f" fill-opacity=".44" d="M1314 827l-1 2 3 5 2 3 1 1-1 3 1 0 0-1 1-1 2 0 0 1 1 2 1 0 0-2 1-1 2 0 1 1 4 0 0-3-2-1-8 0-2-1-3-2-1-3-1-1 0-1zM1290 829l0 2-2 0 0 1 4 0 1-1-1-1-1-1z"/>
<path fill="#77667f" fill-opacity=".2" d="M1315 804l-1 2 0 1 5 1 1 2 0 3-3 6 1 5 4 2 7 0 6-1 2-1 1-4-3-6 0-6-1-1-3 1-9-2-5-2z"/>
<path fill="#77667f" fill-opacity=".85" d="M1292 769l-3 3 4 0 1 1 1 0 0-1 1-2z"/>
<path fill="#040908" fill-opacity=".62" d="M1311 784l-3 5 0 2 1 4-2 4 4 5 2 0 1-1 0-1-3-5 1-4-1-4 1-3 0-2z"/>
<path fill="#e09a2a" fill-opacity=".3" d="M1314 787l-1 4 3 2 3 0 2-1 0-2 0-2-2 2-2 0-2 0zM1341 784l-2 2-3 5 1 3 4 0 2 0 2-2 0-2-2-5zM1338 789l2-1 2 0 1 2 0 1-1 0-2 0-2 0 0-1z"/>
<path fill="#a9b9c4" fill-opacity=".44" d="M1328 788l-1 2 1 1 2 0 3 0 0-1-2-2z"/>
<path fill="#77667f" fill-opacity=".62" d="M1317 781l-2 2 0 3 7-1 0-1-2-2-1-1z"/>
<path fill="#040908" fill-opacity=".3" d="M1314 794l-1 1-1 2 3 3 8 3 6 1 1 0 1 1 2-2 4 0 4 2 3 1 4-1 0-2-5-7-5-1-7 1-6 0-5 0zM1310 802l-1 4 0 2-1 2-8 2-5-2-3 3 1 7 1 4 3 4 0 2-2 2-5 2 1 1 2 1 1 2 3 0 2-2 2 2 6 0 2 2 4-1 3 1 1 0 1-2-4-3-5-12 2-1 3-1 1-3 3-5 0-3-6-4-1-2 1-1-1-1zM1302 829l2-1 4 4 0 1 0 1-2 0-3 0z"/>
<path fill="#a9b9c4" fill-opacity=".2" d="M1360 813l-1 2 1 3-1 6 1 1 1 0 1-3 0-6-1-1 0-1zM1341 806l-1 1 0 1 1 0 3 1 2 1 1-3zM1296 827l-1 1-2 1 0 2 2-1 1 0z"/>
<path fill="#77667f" fill-opacity=".85" d="M1325 837l-3 2 1 2 1 0 0-1 1-1z"/>
<path fill="#a9b9c4" fill-opacity=".44" d="M1299 809l-1 1 1 1 2-1 0-1z"/>
<path fill="#040908" fill-opacity=".85" d="M1317 787l-3 2 3 1 1 0 1-1zM1339 789l1 2 3 0-1-1-1-1z"/>
<path fill="#a9b9c4" fill-opacity=".3" d="M1288 832l-1 4 2 1 3 0-2-1-1 0-1-1zM1345 834l0 2 1 0 2 0-1-2zM1305 807l1 2 2 0 1 0 0-2z"/>
<path fill="#77667f" fill-opacity=".85" d="M1364 821l-1 2 1 0 2 0-1-2z"/>
<path fill="#77667f" fill-opacity=".44" d="M1314 846l-2 2-2 1 4 0 1-2z"/>
<path fill="#a9b9c4" fill-opacity=".2" d="M1348 786l-1 2 2 4 0-1zM1314 805l3 2 1 0-2-2z"/>
<path fill="#2f6a56" fill-opacity=".62" d="M1323 788l-2 2 1 2-1 1 1 0 2 0 1-1 2 2 1-2-4-2z"/>
<path fill="#040908" fill-opacity=".3" d="M1338 808l-1 1 0 6 2 2 1 3 1 3-1 2 0 3 4-1 1 0 0-1-2-2 0-2 4-4 0-2-1-1-2 0 0-3 0-2-2 0z"/>
<path fill="#040908" fill-opacity=".2" d="M1315 801l-2 3 1 0 2 0z"/>
<path fill="#040908" fill-opacity=".62" d="M1346 838l0 2 5 0 1 0-1-2z"/>
<path fill="#77667f" fill-opacity=".3" d="M1348 795l-3 2 3 3 1 0 0-2 0-2zM1306 830l-1 1 0 1-2 1 2 1 4-1-3-1zM1360 840l-2 2 0 1 1 0 1-1zM1314 824l-2 2 1 2 1-1zM1327 786l-1 1 1 0 5 0z"/>
<path fill="#a9b9c4" fill-opacity=".2" d="M1323 783l-1 3 1 0 2 0zM1351 808l-2 2 0 2 1 0 1-1 2 0-1-2zM1314 785l-1 2 2 1 1-1 0-2z"/>
<path fill="#77667f" fill-opacity=".44" d="M1317 839l1 2 1 0 0-2-1 0z"/>
<path fill="#040908" fill-opacity=".62" d="M1334 837l-1 1 0 1 2 1 4 0 3 1 2 0 0-1-3-2-1 0-1 1zM1359 837l1 2 1 1 2 0 0-2z"/>
<path fill="#2f6a56" fill-opacity=".44" d="M1304 804l-4 3 0 2 2-1 2 2 1 0-2-2 0-1 2-2 2 0zM1337 791l-1 1-2 0-2 0-1 0-2 1 2 1 5 0 1-1z"/>
<path fill="#e09a2a" fill-opacity=".2" d="M1321 786l-2 2 2 1 1 1 0-2-1-1z"/>
<path fill="#a9b9c4" fill-opacity=".13" d="M1349 819l-2 2 2 1 2 3 0-2zM1347 809l-2 2 1 2 1 2 0-3z"/>
<path fill="#a9b9c4" fill-opacity=".44" d="M1333 788l-1 2 2 1 1 0 0-1z"/><g transform="translate(1316.6 788.4)"><circle r="5.3" fill="#0a120f"/>
<circle r="4.5" fill="#a9691c"/>
<circle r="3.4" cy=".5" fill="#dd9c34"/>
<ellipse rx="2.9" ry="1.3" fill="#080608"/>
<circle cx="-1.6" cy="-1.8" r=".8" fill="#fff2dc"/></g><g transform="translate(1340.6 789.7)"><circle r="5.3" fill="#0a120f"/>
<circle r="4.5" fill="#a9691c"/>
<circle r="3.4" cy=".5" fill="#dd9c34"/>
<ellipse rx="2.9" ry="1.3" fill="#080608"/>
<circle cx="-1.6" cy="-1.8" r=".8" fill="#fff2dc"/></g></g></g>
<g fill="none" stroke="#8d7cc4" stroke-width="1.1"><ellipse class="o o0" style="transform-origin:1176px 640px" cx="1176" cy="640" rx="26" ry="3.9"/><ellipse class="o o1" style="transform-origin:1236px 700px" cx="1236" cy="700" rx="34" ry="6.5"/><ellipse class="o o2" style="transform-origin:1150px 760px" cx="1150" cy="760" rx="42" ry="9.8"/><ellipse class="o o3" style="transform-origin:1222px 846px" cx="1222" cy="846" rx="58" ry="16.9"/><ellipse class="o o2" style="transform-origin:1262px 598px" cx="1262" cy="598" rx="16" ry="1.9"/><ellipse class="o o0" style="transform-origin:1452px 612px" cx="1452" cy="612" rx="18" ry="2.4"/></g></g></g></svg>
<svg y="100%" overflow="visible"><g class="l"><g class="k"><g transform="translate(-262 -945)">
<path fill="url(#fo)" d="M43 422l-2 2 0 6-2 7 1 1 0 3-5 14 1 0 2-1 2 1 0 2-1 6-3 8-4 3 1 1 5 1-2 3-6 5 1 0 6 1 0 2-1 2-5 7-3 7 0 1-1-1-3-3 0-5-1-2 2-1-2-6 0-4-1-2-1 2-1-1-1 0 1-1-1-7-1-1-1 1-1 5 0 3-4 16 3-1 0 1-3 6 1 0 1 0 0 1-8 12 1 1 3 1 4 0-1 4-2 4-4 3 3 0 3 0-2 3-5 3 0 1 4 0 2-1 1 1-2 3-1 1-3 1-2-1-2 1-333 0 0 26 848 0 0-2-5-2-3-2-7 0-3-2 0-2-12-1-2-6-4 3 0 1-5-3 4-1 1 1 2-1 1-2 0-1-3 0-1 0-4-2 1-2 4 1 2 0-1-1 0-3-2 1-1 0-3-2 1-2 3 1 1 0-1-2-3-1-3-8 0-3 3 0 0-1 0-1-4-4 2-1 0-1-3-4 2-1 0-1-3-8 0-2 1-1 0-1-1-7-1-3 0-1-1 1-1 5-1 1-3-3-7-19 0-1 3-1 1-1-5-9 2-1 0-1-3-7 2-1 0-1-3-10 0-1-2 1 1 2-2 7 1 1 0 1-6 18 1 0 3 0 1 2-8 14 2 0 3-2 1 0 0 1-8 10 3 0 3-1 0 1 0 1-11 16 2 1 3 0 3 0 1 0-2 4 1 4-3 3-3 2-2 0 0-1 2-1-2-3-2-5 0-3 2-2-3-6 1-2-1-4-1 0-3 10 0 1 1 2-3 5 2 1-4 5 4 0 0 2-2 7-2 2-1 0-1-1 2-1-2-4 2-1-2-3 1-1-2-4-1-3 0-1 1-1-1-9-1-1-2 8 0 3-1 3 1 1-2 4 1 2-3 6 2 3-1 1 1 1-2 3 1 2-5 4-1-1-2-4 3-1 0-1-2-2-1-2 3-1-3-3 2-1-2-2-1-4 0-1 2-1-2-6 0-2-1-2 1-1-1-4-2 0-1 3 1 2-1 2-2-4-1-3 3-1 0-1-3-4 1-1-2-5 1-3-1-6-1-1-1 2-1 3-1 4 1 2-2 5 2 2-2 5-2 3 0 3 2 2 1 1-2 0-2 0-4-6-4-9 1-2 6 1 1-1-4-3-4-6 2-1 4 0 1 0-3-2-5-6 2-1 3 1 1 0-7-12 2-1 3 0-2-3-4-13 0-2 2-1-3-8 1-3-1-5-1-1-3 9 1 3 0 3-4 12 1 0 2 0 0 1-5 9 2 0 1-1 1 1-3 5-4 5 1 1 3-1 2-2 0 2-5 12-3 3 0 3 3 2 5-2 0 1-2 4-3 4-5 2 4 3 1 0 2-1 2 1-4 4-4 0-2 1 5 3 1 0 2 0 1 1-3 1-5 0-3 1-2-1-1-1 2-1-3-3 2-2-2-2-1-2 0-2 1-2-2-10-1 1-2 7 1 2-1 3 1 1-3 2 0 1 2 2-2 1-4-5 0-1 1-1-2-4 1-1 0-1-2-8 1-3-2-3-1 1 0 3-1 3 1 3-2 3 0 1 2 1-1 5-1 0-2-2 1-2-1-5-1-1-2 5 1 2-3 6 0 1 2 1 0 1-1 3-2 2 0 1 2 1-3 2 0 1 3 1-3 7-2 2 4 2 0 1-4 2 2 1 2 1-1 1-1 0-2-2-6-2 5-1-4-3-2-2 2-1 4-3 0-1-2-4-5-3 2-1-2-4 1-1 0-1-2-6-1-5 2-1-2-4 0-6-1-1-1 2-1 3 1 3 0 1-1 4-1 1-4 1-3 0-7-4 1-1 1-1 1 1 4 0 4-2 2-2-4-2-2 1-2 0-8-18 0-1 2-1 4 0-1-4-6-5 3-2 3 0 1 0-7-8 0-1 2-2 2 0 1 0-3-4-2-5-2-14 0-2 0-2-2 0-1 9-3 8 0 1 2 1-1 3-3 3 0 2 3 2 0 1-3 3-6 14 2 0 3-2 2-1 1 2 1 2-5 11-3 5-2-2 0-2-1-5-1-1-1 0-1 0-2-6 0-3 0-3-1 2-1 6-2 4 1 1 0 2-1 0-8-6 2-2 5-1-7-6 0-1 2-2 3 0-5-7-2-6 0-4 3-2-4-11-1-4 1-2-1-5-2 1-1 9-3 9 0 1 2 0 1-1 0 2-2 5-3 4 2 1 2 1-1 2-5 6 5 2-10 19 0 1 2 0 2 1 5 0 0 2-5 5-6 4 6 2 3 0 0 2-3 2-3 1-5 1 0 1 2 0 2 2 7 2-7 4-3 0-7 12 2 0 2-1 2-2 2 0 2 2 6 2 1 1 0 1-3 5-3 3-3 0-2 2-4 5 1 1-4 0-4-7 5 2 2-1 1-2-3-3-3-3-2-2 0-1 1-1 2 2 1 0-5-6 4 0-4-5 2-1 1 1 0-1-4-9 0-1 3-1-3-5 2-1 0-1-3-3 2-1-2-2-1-3 1-2-1-4 0-2-1 2-1 7-1 5 1 1-3 6-1 0-1-1 1-1-2-6 0-2-1-7-1-1 0 2-2 5 1 2-3 9-1 2 0 1 3 0 0 2-5 5 4 0 0 2-4 5 4 1-2 4-2 6-4 5 6 0-6 5 1 0 4 1-1 1-3 1-2 0 0-1 1-1 0-1-2 0-3-1-6-12 3 0 0-1 0-1 3-2-7-5 2-1 3 1-1-3-3-4 2-1-1-3-3-1-2-1 1-3 5-2-2-5-6-6 3-2-3-5 0-1 2-1 1-1-3-3 0-2 1-1-3-7-1-6 1-2-1-4-1 0-1 2 0 3-2 5 1 2-2 5 1 2-5 12 2 0 2-2 1 1-2 6 0 3-1 3-2 1-3 3 2 0 4-1 0 1-4 5-3 2 5 0-3 5-3 2 2 0 3 0 1 1-4 4 2 1-1 1-2 3-1-7-1-1-1 1-1 13-2-1-2 0-2 0-4-5-3-7 1-3 5 0 3 2 1 0-3-6-7-8 1-2 3 1 2 0-6-7 0-1 4 0-4-6-2-7 1-2 3 2 0-1-5-16 2-2-3-6 1-2-1-7-2 2-2 6 1 2 0 4-4 13 3 2 0 1-4 5 4 3-3 2-4 4 6 2-5 10-3 2 0 2-2 2 2 3-1 4-2 3 0 1 2 1-2 2 0 1 1 1-1 1-1 0-7-1 3-3 4 0 0-1-6-2-1-1 3-2 3-1-5-4-2-6 0-1 6-2-2-3-2-2-3-3 0-2 2 1-3-6 2-1-3-7 2-1 0-3-3-15-1 2-2 8-1 2 1 2-3 4 1 0 2 1 0 1-3 5 3 2-4 10-2-1-2 3-1-1-3-8 0-1 1-1-2-6 1-2-1-6-2 0-2 9 1 2-1 7-1 5-3 5 4 0-2 3-3 2 2 1 2 1 0 1-5 10-2 2 5 4 1 1-1 2-5 0-4-3-2-1-2-1 4-2 3 0-1-2 2-1-4-9-4-3 4-3 0-2-3 0-2-3 3 0 1-1-3-4-2-5 0-6 2-1-3-7 0-2 0-2-1-5-2 1-3 12 2 1 0 1-3 6 2 2-3 5-1-1-1-2 0-1-1 1-1 6-1 3 0 2-1 3 1 1 0 1-2 4-2-1 1-1-2-5 1-3-1-2 0-1-1 1-1 7-4-5-8-4 8-2-6-6-3-3 6-1 1 0 0-1-2-2 0-1 1-1-8-20 2-1 2 1 1 0-5-10 1-2 2 1 0-1-4-10 0-1 2 0 0-1-2-12zM262 487l4-1 4 1-3 5 3 0-1 2-2 3-5-9zM286 489l1 0 0 1-4 5-1 0-2-2zM461 493l2-1 5 3-1 2 2 2-1 2-1 0-1-1-3-4-3-2zM71 496l3-1 1 1 0 1-1 3-1 0zM461 503l1-1 6 4-2 2zM25 507l3-1 6 0 2 1 0 1-1 2-5 5-4-2 2-1 0-1-3-3zM54 507l4 0 2 3-1 5-2 2-1 0-3-4-2-1-2-3zM311 507l3-1 1 1-2 4 2 1-1 2-7 0-6-3 0-1 6-1zM137 512l4-1 0 2-2 1zM461 514l2-1 2 1 0 1 0 1-1 0zM310 519l2-1 0 1 0 2-1 2-2 2-1 2 1 0 4-2-3 4-2 0 0-2-1 0-6-6 2-1 1 1 1-1 2 0zM388 519l2-1 2 1-2 1-1 0-2 0zM25 523l3-1 5 0 0 1-6 3-2-1zM358 526l6-1 3 3 1 1 0 1-1 1-2 0-3 1-2-3-2-2zM437 529l6-1 0 2-1 1-3 1zM127 530l3 0-1 3-1 0-4-1 1-1zM85 531l3-1 4 1 5 4-1 1-3 0zM30 532l2-1 1 2-2 1-2 0-2-1zM54 532l2-1 1 2 0 1-1 1-1 0-2-1 0-1zM155 533l4-1 6 3-1 2-2 0zM86 538l2-1 2 2 3 1 4 3 0 1-1 0-3-2-3 0-2-1-3-2zM156 541l2-1 6 2-2 2 1 1-2 1-5-4zM237 543l2-1 1 0 2 2 3 0 1 2-4 0-2-2-3 0zM410 548l2-1 3 1 1 0 0 1-2 1z"/>
<path fill="url(#fo)" fill-opacity=".45" d="M499 445l-3 8 0 1 1 2 0 3-4 16 3 0 0 2-4 6-3 2 1 1 3-1 1 1-3 4-4 3-1 1 3 1 2 0 2-1 0 1-2 5-6 9 1 1 4 2-1 4 1 2-3 3-4 1-2 2 7 3-2 2-3 1-3 2 2 1 3 0 3 3-1 2-3 0-1-1-1 1 1 2 0 3 3 3-1 1 0 3 1 1 0 2 1 1 1 2 24 0-1-7 0-3-2-8 1-2 2 0-1-4-1-8-5-6 1-2 3-1 2 0-1-3-5-4 0-1 3-1 1-1-5-6 0-1 5-1-1-2-1-2-1-2-4-10 0-1 3-1-4-12 0-1 2-1-2-8 0-2-1-8z"/><g class="d"><g fill="none" stroke="#1c2736"><path d="M462.6 766.2Q441 830.6 452 895" stroke-width="3.5"/>
<path d="M329.1 811.9Q293.3 887.5 318 963" stroke-width="6.6"/>
<path d="M374 669Q350.3 770 364 871" stroke-width="4.1"/>
<path d="M484 713Q466.8 775 474 837" stroke-width="2.7"/></g><g class="w" style="transform-origin:463px 766px"><use href="#l2" fill="#2b3244"/><g clip-path="url(#k2)"><g fill="url(#r)"><ellipse cx="503" cy="739" rx="60" ry="26" opacity=".51"/></g>
<g fill="url(#s)"><circle cx="419" cy="775" r="60" opacity=".19"/>
<circle cx="483" cy="779" r="6" opacity=".46"/>
<ellipse cx="467" cy="771" rx="16" ry="10" opacity=".22"/></g>
<g fill="url(#q)"><ellipse cx="403" cy="735" rx="40" ry="16" opacity=".37"/></g>
<g fill="url(#s)"><ellipse cx="527" cy="723" rx="16" ry="26" opacity=".85"/></g>
<g fill="url(#q)"><ellipse cx="459" cy="791" rx="40" ry="10" opacity=".26"/></g>
<g fill="url(#r)"><ellipse cx="459" cy="759" rx="60" ry="10" opacity=".19"/>
<circle cx="495" cy="775" r="16" opacity=".27"/>
<ellipse cx="507" cy="739" rx="16" ry="10" opacity=".61"/></g>
<g fill="url(#s)"><ellipse cx="527" cy="751" rx="6" ry="16" opacity=".2"/></g>
<g fill="url(#r)"><ellipse cx="519" cy="755" rx="10" ry="16" opacity=".29"/></g>
<g fill="url(#s)"><ellipse cx="515" cy="727" rx="10" ry="6" opacity=".59"/>
<ellipse cx="479" cy="775" rx="10" ry="6" opacity=".13"/></g>
<g fill="url(#r)"><ellipse cx="483" cy="783" rx="6" ry="4" opacity=".36"/>
<ellipse cx="447" cy="771" rx="6" ry="16" opacity=".22"/></g>
</g><path fill="url(#p2)" d="M487 773q-1-1-2-3t-3-3-4-2-5-2-5-2-5 0-5 0q-2 1-4 1t-3 2-1 3 0 3 1 3 3 3 4 2 5 2 5 2 6 0 5 0 4-2q1-1 3-2t1-2 0-3z"/><g fill="none" stroke="#8199b8" stroke-width=".9"><path stroke-opacity=".22" d="M469.2 768l26.8 5.2 31.3 3.2M496.1 772.8l31.8 1.1M468.6 769l24.4 8.8 30.7 4.2M493.5 777.3l34.3 1.7M467.5 769.7l19.9 11.5 24.4 8.2M488.1 780.8l30.6 4.7M465.9 770.1l13.8 13.2 15.8 12M480.3 783.2l20.7 10.4M464.1 770.1l6.1 13.7 5 13.1M471.3 783.8l13.5 13.6M462.1 769.8l-1.6 12.5-3.1 11.2M461.2 782.5l2.5 12.7M460.2 769.2l-9.4 9.8-13.5 7M451.7 779.4l-6.2 9.8M458.5 768.3l-16.1 5.9-19.6 1.7M443.2 774.7l-13.7 6.1M456 764.8l-25.5-8.5-32.4-21.2M430.5 756.8l-31.9-18.7M456.3 763.7l-24.3-12.3-28.8-19.6M431.7 751.8l-30.2-18.1M457.2 762.8l-20.9-15.4-22.6-20.8M435.8 747.7l-26.4-18.3M458.5 762.3l-15.4-17.8-15-26M442.3 744.8l-21-23.2M460.2 762l-8.3-18.8-4.9-29.2M450.8 743.2l-13.3-28M464.1 762.6l7.3-16.5 13.5-22.8M470.3 745.7l5-25.6M467.5 764.5l20.4-8.9 32.2-17.9M487.3 755.1l28.4-22.3M468.6 765.6l24.7-3.7 33.3-4.8M492.8 761.1l30-12.2M469.2 766.8l26.8 1 31.1 .9M495.9 767.4l30.2-2.2"/>
<path stroke-opacity=".13" d="M457.2 767.2l-21.3 1.1-24.2-5.8M436.5 768.9l-20.3 .2M456.3 766l-24.5-3.9-29.2-15.2M432.1 762.7l-27.3-10M462.2 762.2l-.8-18.5 2.9-26.3M460.7 743.6l-2.4-27.2M465.9 763.4l14.5-13.2 22.7-22.1M479.6 749.7l16.8-25"/></g><g fill="none" stroke="#a79fc6" stroke-width="1.1"><path stroke-opacity=".3" d="M527.7 771.7l-.5-3.1-.5-3.8M459.4 716l-6.7-1.3-6.7-.7-6.7 .4-6.5 1.6M527.8 778.2l.3-1.8-.1-2.1-.3-2.6"/>
<path stroke-opacity=".52" d="M526.7 764.8l-.6-4.7-.7-5.4-1.1-6.3-1.9-6.6-3.4-6.2-5.3-4.6-6.6-3-7-2-7.1-1.6-7-1.6-6.7-1.6-6.7-1.8-6.6-1.7-6.6-1.7"/>
<path stroke-opacity=".13999999999999999" d="M432.8 716l-6 2.5-5.4 3-4.8 3-4.3 2.7-3.8 2.2-3.4 1.7-2.8 1.3-2.3 .9-1.5 1.1-.5 1.8 .8 3.3 2.1 5 2.9 5.9 3.4 6 3.6 5.6 3.9 5.3 4.1 4.7 4.4 4.3 4.7 3.8 5.2 3.4 5.6 3 6.2 2.7 6.6 2.5 7 2.2 7.1 1.8 6.8 1.2 6.7 .5 6.6-.2 6.4-.9 6.4-1.6 6.3-2.2 6.1-2.6 5.5-2.9 4.7-2.7 3.5-2.4 2.2-2 1-1.7"/></g><g clip-path="url(#k2)"><path fill="#080b12" fill-opacity=".3" d="M470 761q-2 0-3 0t2 3 9 5 9 5 3-1-2-5q-2-3-7-5t-7-2-4 0z"/>
<path fill="#b7bfe4" fill-opacity=".44" d="M482 777q0 1-1 2t1 1 2-1 1-1q0-1-1-1t-2 0z"/>
<path fill="#080b12" fill-opacity=".3" d="M456 758q-2 1-4 1t-3 0-2 2 0 3 1 2 4 0 6-2 6-1 4-2 0-2-3 0-5 0q-1-2-4-1zM500 779q4 1 5 1t4 0q2 1 4 0t4 0 2 0 0-1-1-1-2 0-3-1q-2 0-9 0t-4 2z"/>
<path fill="#080b12" fill-opacity=".3" d="M525 755q0 2-1 2t-2 0 0 1 2 0 1 0 1 4 1-1-1-5 0-2-1 1zM474 723q-1 3-2 9t0 7 1-2 1-4 1-2q1 1 2 0t2-2 0-1 0-1 2-2 0-2-1-1-1 0-2-1-1-1-2 3zM496 773q0 1 5 1t7 1q1 0 3 0t4-1-8-1-11 0z"/></g><g fill="none" stroke="#e6e0f8" stroke-linecap="round" stroke-width="1.6"><path stroke-opacity=".8" d="M447.5 724.5h0m1 7h0m43 9h0m19 8h0m-58 0h0m54 3h0m14 24h0m-37 3h0"/>
<path stroke-opacity=".46" d="M431.5 720.5h0m15 0h0m7 2h0m12 6h0m-20 9h0m3 1h0m-7 4h0m26 5h0m39 8h0m-40 0h0m15 2h0m40 4h0m-31 4h0m-7 8h0m-4 0h0m12 15h0"/>
<path stroke-opacity=".24" d="M438.5 719.5h0m3 1h0m21 2h0m-32 0h0m1 2h0m26 0h0m-33 6h0m37 3h0m50 7h0m-38 0h0m34 4h0m-33 3h0m-37 2h0m-6 2h0m24 2h0m6 2h0m20 11h0m-36 1h0m61 13h0m-36 4h0m-11 1h0m12 1h0m36 2h0"/></g></g><g class="w" style="transform-origin:329px 812px"><use href="#l3" fill="#272d3e"/><g clip-path="url(#k3)"><g fill="url(#q)"><circle cx="239" cy="823" r="90" opacity=".49"/></g>
<g fill="url(#r)"><circle cx="359" cy="733" r="90" opacity=".68"/></g>
<g fill="url(#s)"><ellipse cx="341" cy="835" rx="60" ry="39" opacity=".23"/></g>
<g fill="url(#r)"><ellipse cx="425" cy="811" rx="60" ry="39" opacity=".58"/></g>
<g fill="url(#s)"><ellipse cx="371" cy="835" rx="10" ry="15" opacity=".55"/>
<ellipse cx="209" cy="739" rx="90" ry="60" opacity=".13"/></g>
<g fill="url(#q)"><ellipse cx="257" cy="871" rx="90" ry="39" opacity=".44"/></g>
<g fill="url(#r)"><circle cx="281" cy="811" r="39" opacity=".27"/>
<ellipse cx="335" cy="847" rx="60" ry="15" opacity=".31"/></g>
<g fill="url(#s)"><ellipse cx="329" cy="817" rx="39" ry="15" opacity=".16"/>
<circle cx="371" cy="841" r="6" opacity=".64"/>
<circle cx="437" cy="727" r="39" opacity=".69"/></g>
<g fill="url(#r)"><ellipse cx="383" cy="817" rx="24" ry="39" opacity=".29"/>
<ellipse cx="311" cy="727" rx="39" ry="24" opacity=".48"/></g>
<g fill="url(#s)"><circle cx="377" cy="835" r="6" opacity=".34"/>
<ellipse cx="413" cy="703" rx="39" ry="24" opacity=".7"/></g>
<g fill="url(#q)"><ellipse cx="383" cy="871" rx="90" ry="24" opacity=".12"/></g>
<g fill="url(#s)"><ellipse cx="449" cy="745" rx="24" ry="39" opacity=".95"/></g>
<g fill="url(#q)"><circle cx="275" cy="841" r="24" opacity=".21"/></g>
<g fill="url(#r)"><circle cx="383" cy="721" r="15" opacity=".8"/>
<ellipse cx="365" cy="853" rx="15" ry="10" opacity=".4"/></g>
<g fill="url(#s)"><ellipse cx="365" cy="817" rx="15" ry="10" opacity=".13"/></g>
</g><path fill="url(#p3)" d="M381 822q-1-3-3-6t-7-7q-4-2-9-5t-10-3q-6-2-11-2t-12 0q-6 1-10 2t-9 4-6 6q-3 3-3 6t0 7 3 7 6 7 9 5q5 3 11 4t11 2 12-1q5-1 10-2t9-5q4-2 6-5t3-7 0-7z"/>
<path fill="#e4dcf6" fill-opacity=".8" d="M374.5 834.1L372.5 835.1L371 836.5L368.8 839.5L368.1 841.5L369.5 842L371.5 841.7L373.5 840.9L376 838.5L376.8 836.5L376.6 835.5L375.5 834.4z"/><g fill="none" stroke="#8199b8" stroke-width="1.2"><path stroke-opacity=".22" d="M316.8 811.8l-48.5-4-56.4-10.6M268 806.7l-58.7-17M317.9 814.2l-43.7 5.7-49.3-3.1M273.2 818.4l-57.2-12.2M320 816.5l-35.1 14.7-36.5 10.2M283.4 829.9l-47-1.3M322.9 818.3l-23.7 22.3-22.3 22.2M298 839.9l-30.6 15.9M326.4 819.5l-9.4 27.6-3.6 30.2M314.8 846.6l-19.2 26.1M330.1 820.1l5.1 29.3 12 30.4M333.8 849.4l1.1 31.9M333.7 819.8l20 27.9 35.4 24.4M351.8 848.1l21.7 28.3M322.9 804l-25-35.1-32-43.2M299.4 768.4l-20.7-46.8M320 805.2l-36.5-29.6-47.3-42.1M284.5 775l-39.5-46.7M317.9 807.1l-44.9-22-60.4-32M274 783.9l-52.9-42.2M316.8 809.3l-48.8-13.4-59.8-19.7M268.2 795l-58.4-25.9"/>
<path stroke-opacity=".13" d="M337 818.9l32.7 23.5 47.6 17.2M368.2 843.1l36.4 21.7M339.5 817.3l42.7 17 54.1 7.8M381.1 835.3l45.8 15.1M341.1 815.3l48.9 8.7 60-3M389.5 825.1l56 5.3M341.7 812.9l50.7-.4 63.3-13.2M392.4 813.6l63.6-6.2M341.1 810.4l48.2-9.8 56.6-19.5M389.8 801.7l60.9-13.2M339.5 808l41.5-19.1 46.2-28.5M381.9 789.9l53.4-20.5M337 806l31.1-27.8 36.3-46.4M369.6 779.2l46.3-36.2M333.7 804.4l18.1-34.5 21.1-66.3M353.9 770.7l36.1-57.9M330.1 803.6l3.9-38 2.8-60.7M335.4 765.8l13-60.5M326.4 803.4l-11.5-38.1-18.5-48.2M317.2 765.2l-2.1-51.7"/></g><g fill="none" stroke="#a79fc6" stroke-width="1.1"><path stroke-opacity=".3" d="M456.8 803.1l-.9-7-2.9-6.3M319.9 710.4l-12.6 3.7-12.1 3.4-11.8 3-11.5 2.6M448 826.8l4.4-8 3.1-8.1 1.3-7.6"/>
<path stroke-opacity=".52" d="M453 789.8l-4.6-6.1-5.5-6.3-6.2-7-6.7-8-7.1-9-7.6-10.2-8.2-11.2-9.3-11.4-10.8-10.2-12.4-6.7-13.8-2-14.1 1.5-13.7 3.3-13.1 3.9"/>
<path stroke-opacity=".13999999999999999" d="M271.9 723.1l-11.4 2.3-11.3 2.4-10.8 2.9-9.8 4.3-8.1 6.2-5.9 8.1-3.7 9.1-2.1 9.1-.9 8.4 .2 7.7 1 6.9 1.9 6.4 3 6.1 4.3 6.3 5.8 7 7.4 8.2 9 9 9.9 9.3 10.5 8.9 10.9 7.9 11 6.8 11.4 5.6 11.8 4.3 12.3 3 13 1.5 13.9 0 14.4-1.5 14.4-2.8 13.1-3.7 11.3-4 9.5-4.3 8.3-4.8 7.4-5.4 6.8-6 6.4-6.6 5.9-7.2 5.3-7.7"/></g><g clip-path="url(#k3)"><path fill="#080b12" fill-opacity=".44" d="M382 829q0 1-2 4t-4 7q-4 3-5 4t-1 2 6 0q5 0 6-1t1-3q1-3 3-6t1-4-3-2-2-1zM311 801q-3 2-5 3t-2 3q-1 1 0 1t6-1 10-2q4-2 5-3t2-1-4-1-7-1-5 2zM343 793q-1 1-1 2t1 2 2 1 0 1-3 1-4 0-1 1 5 1 7 0 4-1 2 2 5 4 9 5 7 7 3 4 2 3q1 0 2-1t1-3-2-4-2-4-3-4-3-4 0-3-4-2-6-2-2 1q-1 1-2 1t-3-2-6-3-5-2-3-1zM403 733q-1 1-2 3t2 4q2 1 4 1t2-1-1-3-1-3-2-2-2 1z"/>
<path fill="#080b12" fill-opacity=".3" d="M246 732q1 3 5 8t10 10 12 13 9 10 3 2-2-3q-3-4-9-11t-9-10-3-6-8-9-7-6-1 0 0 2zM292 815q-1 2 0 3t1 2-2 2-1 1 1 2q1 1 1 2t0 2 2 3 5 2 3 3 1 3 6 2q4 1 5 1t3 2 9 3 8 2 4 1 3 1 6 0 10 0 6 0 4-2q4-2 4-3t3-2q2 0 2-1t1-1q0-1-3-1t-3 1-3 3-8 1-8 0q-1 2-7 1t-8-3-3 0-7-1-8-3-7-3-7-4-5-5q-2-5-2-9t-2-5-2-1-2 1zM288 779q1 2 12 10t12 10q1 0 1 0t0-1-4-5-6-6-5-5q-4-4-7-4t-3 1z"/>
<path fill="#080b12" fill-opacity=".3" d="M450 814q1 0 1 1t1 1q0 1-1 1t-2 0 0-1 1-2z"/>
<path fill="#080b12" fill-opacity=".2" d="M346 854q2 0 2 0t1 2 0 1-2 0q-2 0-3-1t-1-1 3-1z"/>
<path fill="#080b12" fill-opacity=".44" d="M352 702q-8 2-21 5t-11 4 6-1 5-2 2 0 1-1 0 1 1 0q0 0 0 0t1 2-1 3q0 1 0 2t1 4 1-4q1-9 4-9t5-1 2-1 4 0q2-1 6-1t6 0 3 3 4 3 3-2 0-2 0-1-7-2-15 0zM271 733q0 1 0 1t6 8 7 7-1-2-6-8-6-6z"/></g><g fill="none" stroke="#e6e0f8" stroke-linecap="round" stroke-width="1.6"><path stroke-opacity=".8" d="M372.5 710.5h0m-40 1h0m38 10h0m9 13h0m-145 22h0m85 8h0m-97 1h0m18 2h0m70 4h0m58 5h0m-84 2h0m-69 5h0m181 3h0m5 3h0m-36 1h0m-102 4h0m-38 9h0m26 1h0m28 1h0m-27 8h0m135 2h0m-83 1h0m42 7h0m-41 3h0m67 12h0m-98 11h0m31 9h0m6 11h0"/>
<path stroke-opacity=".46" d="M359.5 729.5h0m-77 1h0m-12 2h0m96 1h0m-81 4h0m-58 1h0m66 1h0m47 2h0m-11 5h0m67 1h0m-48 0h0m-67 1h0m97 2h0m-73 3h0m-78 2h0m66 6h0m-44 2h0m2 6h0m69 0h0m97 0h0m-179 6h0m64 5h0m27 2h0m49 6h0m72 2h0m-128 6h0m22 2h0m-105 4h0m89 3h0m-59 2h0m23 12h0m116 5h0m-138 3h0m51 1h0m-40 2h0m23 2h0m122 18h0m-99 1h0m-4 1h0m-39 0h0m26 0h0m60 17h0"/></g></g><path fill="url(#f2)" d="M363.5 613L363 615.5L361 619.5L359 621.5L358 624.5L356.5 626L354 626.5L353 632.5L352 633.5L352 643.5L353 644.5L354 653.5L356 657.5L359 660.5L359 661.5L361 662.5L363 669.5L366.5 673L368.5 674L373.5 674L374.5 675L377.5 675L378.5 674L383.5 673L387.5 668L394.5 666L395 664.5L400 660.5L400 659.5L404 654.5L404 652.5L406 649.5L406 647.5L408 645.5L408 642.5L410 640.5L411 635.5L406 635.5L405.5 622L402.5 622L395.5 626L393.5 626L393 623.5L390 618.5L389 614.5L385.5 614L375.5 623L374.5 623L370 618.5L370 617.5L367 614.5L366.5 613z"/>
<path fill="#e9b4e0" fill-opacity=".2" d="M356 632l-2 2-1 4 0 2 2 7 0 7 2 2 3 2 1 3 5 6 3 2 3 0 4-2-1-3-3-4-14-13 0-2 5-5 0-2-4-4z"/>
<path fill="#1f0b24" fill-opacity=".62" d="M390 643l-7 6-1 2 0 7 6 8 1 0 2-3 5-6 3-3 1-1-1-2-2 0-6 4-3 1 0-1 1-4 4-5-1-3zM385 636l-2 2-4 5 0 2 2 2 1 0 1-2 3-5 0-2z"/>
<path fill="#1f0b24" fill-opacity=".44" d="M363 618l-3 3 0 2 5 4 5 7 4 2 2 0 1-1 0-2-4-2-9-12zM355 626l-1 4 5 1-2-4zM364 669l-1 1 4 3 1 0 1 1 1 0z"/>
<path fill="#e9b4e0" fill-opacity=".13" d="M400 642l-3 6 5 3 1 0 1-2 1-5-1-1z"/>
<path fill="#c8287f" fill-opacity=".2" d="M387 615l-1 1-3 5 1 3-1 7 1 2 3 4 1 4 4 0 2 1 0-2-1-6 2-3-1-1-2-2-3-10-1-2z"/>
<path fill="#e9b4e0" fill-opacity=".2" d="M356 637l-2 2 0 2 1 2 2 0 1-1 0-2 0-2z"/>
<path fill="#1f0b24" fill-opacity=".44" d="M353 640l-1 4 1 1 1 1 0-2zM399 624l-3 2-3 1 2 1 1 0 4-3z"/>
<path fill="#1f0b24" fill-opacity=".3" d="M408 636l-1 5 0 3-1 3 2-1 0-3 2-2 0-2 0-1z"/>
<path fill="#1f0b24" fill-opacity=".2" d="M364 613l-1 3-2 4-2 4 2 1 5 5 1 4 6 4 1 6 0 3 2 3 0 3 1 3 4 7 0 1-2 5 2 0 3-1 1 2 0 1 1 0 0-1 2-2 7-2 0-1 2-2 1 0 2-2 0-2-3 3-8 4-3 0-3-4-2-5 0-6 1-2 0-1-2-1-1 0-1-2 1-4 3-4 1 1 0 4 1 0 2-3 0-3-4 0-2-5 1-4-1-4 2-4-1-1-5 5-1 0-5-4 0-1-3-3 0-2zM373 627l1-1 1 1 2 2-2 0z"/>
<path fill="#1f0b24" fill-opacity=".13" d="M368 657l-1 1 2 5-2 3 2 2 2 1 4-2 0-2-1-3z"/>
<path fill="#c8287f" fill-opacity=".2" d="M406 622l-2 2 2 5z"/>
<path fill="#e9b4e0" fill-opacity=".13" d="M359 626l-1 2 1 0 3 3 1 1 2 2 0-2 0-1-5-5zM356 651l-1 1 0 2 3 4 1 0-1-2zM399 628l-1 2-1 6 2 0 0-6zM369 636l0 2 0 2 1 0 1 1 1-2-1-2zM394 648l-2 3 1 0 2-1 0-1 0-1z"/>
<path fill="#1f0b24" fill-opacity=".44" d="M353 633l0 11 0-1 1-1 0-1 0-1-1-2 0-2 0-2zM391 641l-2 2 2 1-6 7 0 2 2 1 1-4 5-4 1 1-1-3zM385 670l-4 3 3 0 2-2 0-1zM362 662l-1 2 1 1 0 3 1 0 0-4zM357 656l-1 2 3 2 1 0-1-1zM404 653l-2 4 1 0 0-1 1-1z"/>
<path fill="#1f0b24" fill-opacity=".2" d="M364 652l-1 1 2 1 4 4 1 0-5-6zM386 669l-5 4 3 0 2-2z"/>
<path fill="#e9b4e0" fill-opacity=".08" d="M388 639l-1 2-1 3 1 0 2-2 1-3z"/>
<path fill="#1f0b24" fill-opacity=".44" d="M378 673l-3 1-1 1 4 0 1-1 2 0 0-1zM392 621l-1 2 2 3 0-2-1-1z"/>
<path fill="#e9b4e0" fill-opacity=".13" d="M383 669l-2 2 2 0 2-1 0-1z"/>
<path fill="#1f0b24" fill-opacity=".3" d="M360 630l-1 2 4 2 0-1zM387 644l-3 3 2 0 2-2 0-1zM382 650l-1 8 1 0 0-3 1-1-1-1zM407 636l-1 1 0 4 1 1 0-5z"/>
<path fill="#1f0b24" fill-opacity=".62" d="M400 651l-6 5 1 0 4-2 1 0 0-1z"/>
<path fill="#1f0b24" fill-opacity=".2" d="M376 664l-1 1 0 1-5 2-2 0-1 1 2 0 1 1 1 0 1-1 3-1 1-1z"/>
<path fill="#c8287f" fill-opacity=".13" d="M363 640l-5 5 0 2 6 5 1 0 4 4 6 6-1-4 0-1-1 1-2-2-2-1 1-2 2 0 1-1-2-3 0-1-2-2-1-1-1 1-1 1 2 1 1 4-2 1 0-2-3 0 1-2 0-1-2 0 1-3-2 0-1 0 3-3z"/>
<path fill="url(#f3)" d="M485.5 679L482 682.5L482 683.5L477.5 688L476 688.5L476 692.5L474 695.5L474 701.5L475 702.5L475 705.5L476 706.5L476 711.5L479.5 716L482.5 716L483.5 717L486.5 717L487.5 716L491.5 715L493 712.5L493 710.5L499 705.5L499 703.5L500 702.5L500 691.5L498 688.5L497 682.5L495.5 681L494.5 681L491.5 683L489.5 683L489 681.5L486.5 679z"/>
<path fill="#1f0b24" fill-opacity=".62" d="M491 693l-2 8 2 7 2 0 0-7 2-4-1-2z"/>
<path fill="#1f0b24" fill-opacity=".44" d="M484 681l-4 5 0 1 2 4 3 1 2-1 0-2-3-6z"/>
<path fill="#e9b4e0" fill-opacity=".13" d="M478 695l-2 2-1 3 4 7 1 3 1 1 1-1 0-2-2-3zM498 698l-1 1-1 2 1 2 1-1 0-2z"/>
<path fill="#c8287f" fill-opacity=".13" d="M494 684l-4 3 0 2 0 1 4 2 4 4-1-8-2-3z"/>
<path fill="#1f0b24" fill-opacity=".44" d="M494 701l-2 2 2 2 0-1z"/>
<path fill="#1f0b24" fill-opacity=".62" d="M477 706l0 6 0-4z"/>
<path fill="#e9b4e0" fill-opacity=".13" d="M479 688l-2 2 0 2-1 3-1 2 1 0 1-2 1-3 2-2 0-2z"/>
<path fill="#1f0b24" fill-opacity=".44" d="M500 691l-1 1 0 4 0 7 1 0z"/>
<path fill="#1f0b24" fill-opacity=".44" d="M494 705l-1 3-2 1 3 1 1-1-1-1zM494 694l-2 4 1 1 2-2 1 0z"/>
<path fill="#e9b4e0" fill-opacity=".13" d="M492 710l-3 3 0 1 2 0 1-1zM499 694l-3 4 1 1 1-1 0 1 0 2 1 1 1-6zM498 702l-2 2 1 2 1-3z"/></g>
<g fill="none" stroke="#7a69b4" stroke-width="1.1"><ellipse class="o o1" style="transform-origin:300px 612px" cx="300" cy="612" rx="18" ry="2.4"/><ellipse class="o o3" style="transform-origin:420px 640px" cx="420" cy="640" rx="24" ry="3.6"/><ellipse class="o o0" style="transform-origin:520px 720px" cx="520" cy="720" rx="36" ry="7.4"/><ellipse class="o o2" style="transform-origin:566px 830px" cx="566" cy="830" rx="56" ry="15.7"/></g></g></g></g></svg>
<g transform="skewX(-4.3)"><g class="r"><rect y="-440" width="112%" height="170%" fill="url(#rf)"/></g><g class="n"><rect y="-660" width="112%" height="190%" fill="url(#rn)"/></g></g><rect class="p" width="100%" height="100%" fill="#0a0713" fill-opacity=".42"/></svg>`
