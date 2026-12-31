// Snowfall as it looks at rest: a winter night behind a window that freezes over. Drawn after the live scene in snow.ts: what
// lies far off is as wide as the window, the cabin stands beside the app's side panel, and the tall fir with the lantern and the
// snowman at the right edge, all in the live scene's own measure. The rules in FIT keep it so in every window.
const FIT = `
.z,.h{display:none}.v,.q{opacity:0}.r{transform:translate(960px,945px)}.l{transform:translate(0,945px)}.t{transform:translate(960px,0)}.i{transform:translate(262px)}
@media (max-width:1440px){.u{transform:translate(0,-9px)}.y{transform:matrix(1,0,0,.981,0,11)}}
@media (max-width:1420px){.u{transform:translate(0,-20px)}.y{transform:matrix(1,0,0,.961,0,23)}}
@media (max-width:1400px){.u{transform:translate(0,-33px)}.y{transform:matrix(1,0,0,.935,0,38)}}
@media (max-width:1380px){.u{transform:translate(0,-48px)}.y{transform:matrix(1,0,0,.906,0,55)}}
@media (max-width:1360px){.u{transform:translate(0,-64px)}.y{transform:matrix(1,0,0,.875,0,73)}}
@media (max-width:1340px){.u{transform:translate(0,-80px)}.y{transform:matrix(1,0,0,.844,0,91)}}
@media (max-width:1320px){.u{transform:translate(0,-95px)}.y{transform:matrix(1,0,0,.815,0,108)}}
@media (max-width:1300px){.u{transform:translate(0,-108px)}.y{transform:matrix(1,0,0,.789,0,123)}}
@media (max-width:1280px){.u{transform:translate(0,-119px)}.y{transform:matrix(1,0,0,.768,0,135)}}
@media (max-width:1260px){.u{transform:translate(0,-125px)}.y{transform:matrix(1,0,0,.755,0,143)}}
@media (max-width:1240px){.u{transform:translate(0,-128px)}.y{transform:matrix(1,0,0,.75,0,145)}}
@media (min-width:1236px) and (max-height:700px){.y{transform:matrix(1,0,0,.8,0,116)}}
@media (max-width:1235px) and (max-height:736px){.y{transform:matrix(1,0,0,.62,0,221)}}
@media (max-width:1235px) and (max-height:670px){.y{transform:matrix(1,0,0,.5,0,291)}}
@media (max-width:1235px) and (max-height:610px){.y{transform:matrix(1,0,0,.4,0,349)}}
@media (max-aspect-ratio:6/5){.y{transform:matrix(1,0,0,.92,0,46)}}
@media (max-aspect-ratio:21/20){.y{transform:matrix(1,0,0,1.05,0,-29)}}
@media (max-aspect-ratio:4/5){.y{transform:matrix(1,0,0,1.25,0,-145)}}
@media (max-width:700px){.y{transform:matrix(1,0,0,.95,0,29)}}
@media (min-width:1235px) and (min-height:1000px) and (max-aspect-ratio:7/5){.u{transform:translate(0,-3.4vh)}}
@media (min-width:1235px) and (min-height:1000px) and (max-aspect-ratio:13/10){.u{transform:translate(0,-7vh)}}
@media (min-width:1235px) and (min-height:1000px) and (max-aspect-ratio:6/5){.u{transform:translate(0,-10vh)}}
@media (min-width:1235px) and (min-height:1000px) and (max-aspect-ratio:11/10){.u{transform:translate(0,-10.5vh)}}
@media (min-height:1212px) and (max-aspect-ratio:7/10){.u{transform:translate(0,-9vh)}.y{transform:matrix(1,0,0,1.5,0,-290)}}
@media (min-height:1212px) and (max-aspect-ratio:3/5){.u{transform:translate(0,-12.2vh)}.y{transform:matrix(1,0,0,1.85,0,-494)}}
@media (min-height:1212px) and (max-aspect-ratio:53/100){.u{transform:translate(0,-14.5vh)}.y{transform:matrix(1,0,0,2.1,0,-639)}}
@media (max-width:1340px){.o{transform:translate(151px,46px)}}
@media (max-aspect-ratio:27/20){.a{transform:matrix(1,0,0,.98,0,19)}.r{transform:translate(960px,945px)scale(.98)}.l{transform:translate(0,945px)scale(.98)}.t{transform:translate(960px,0)scale(.98)}}
@media (max-aspect-ratio:127/100){.a{transform:matrix(1,0,0,.942,0,55)}.r{transform:translate(960px,945px)scale(.942)}.l{transform:translate(0,945px)scale(.942)}.t{transform:translate(960px,0)scale(.942)}}
@media (max-aspect-ratio:57/50){.a{transform:matrix(1,0,0,.897,0,97)}.r{transform:translate(960px,945px)scale(.897)}.l{transform:translate(0,945px)scale(.897)}.t{transform:translate(960px,0)scale(.897)}}
@media (max-aspect-ratio:26/25){.a{transform:matrix(1,0,0,.859,0,133)}.r{transform:translate(960px,945px)scale(.873)}.l{transform:translate(0,945px)scale(.873)}.t{transform:translate(960px,0)scale(.873)}}
@media (max-aspect-ratio:24/25){.a{transform:matrix(1,0,0,.824,0,166)}.r{transform:translate(960px,945px)scale(.91)}.l{transform:translate(0,945px)scale(.91)}.t{transform:translate(960px,0)scale(.91)}}
@media (max-aspect-ratio:22/25){.a{transform:matrix(1,0,0,.787,0,201)}.r{transform:translate(960px,945px)scale(.95)}.l{transform:translate(0,945px)scale(.95)}.t{transform:translate(960px,0)scale(.95)}}
@media (max-aspect-ratio:4/5){.a{transform:matrix(1,0,0,.745,0,241)}.r{transform:translate(960px,945px)scale(.99)}.l{transform:translate(0,945px)scale(.99)}.t{transform:translate(960px,0)scale(.99)}}
@media (max-aspect-ratio:18/25){.a{transform:matrix(1,0,0,.68,0,302)}.r{transform:translate(960px,945px)scale(1)}.l{transform:translate(0,945px)scale(1)}.t{transform:translate(960px,0)scale(1)}}
@media (max-aspect-ratio:33/50){.a{transform:matrix(1,0,0,.62,0,359)}}
@media (max-aspect-ratio:3/5){.a{transform:matrix(1,0,0,.556,0,420)}}
@media (max-aspect-ratio:53/100){.a{transform:matrix(1,0,0,.49,0,482)}}
@media (max-aspect-ratio:47/100){.a{transform:matrix(1,0,0,.44,0,529)}}
@media (min-width:1530px) and (min-height:955px){.i{transform:translate(16.8vw)}}
@media (max-width:1150px){.i{transform:translate(24px)}}
@media (max-width:1210px){.f{transform:scale(.94)}}
@media (max-width:1130px){.f{transform:scale(.87)}}
@media (max-width:1040px){.f{transform:scale(.8)}}
@media (max-width:950px){.f{transform:scale(.72)}}
@media (max-width:860px){.f{transform:scale(.66)}}
@media (max-width:749px),(max-height:736px){.n{display:none}.z{display:inline}}
@media (max-width:700px){.w{display:none}.h{display:inline}}
@media (max-width:1340px){.v{opacity:.35}}
@media (max-width:1340px) and (min-height:1000px){.v{opacity:.9}}
@media (max-width:1100px){.v{opacity:.8}}
@media (max-width:700px){.v{opacity:1}}
@media (max-width:1560px) and (min-height:1000px){.q{opacity:.6}}
@media (max-width:1340px) and (max-height:999px){.q{opacity:.5}}
@media (max-width:1100px){.q{opacity:.6}}
@media (max-width:700px){.q{opacity:.35}}`

const PICTURE = `<defs><linearGradient id="V" x1=".55" x2="1"><stop stop-color="#070d1a" stop-opacity="0"/><stop offset=".6" stop-color="#070d1a" stop-opacity=".5"/><stop offset=".78" stop-color="#070d1a" stop-opacity=".5"/><stop offset="1" stop-color="#070d1a" stop-opacity=".1"/></linearGradient>
<linearGradient id="n" gradientUnits="userSpaceOnUse" x2="0" y2="612"><stop offset="0" stop-color="#0e1020"/><stop offset=".1" stop-color="#131024"/><stop offset=".25" stop-color="#180f29"/><stop offset=".42" stop-color="#121c31"/><stop offset=".62" stop-color="#113639"/><stop offset=".78" stop-color="#111827"/><stop offset="1" stop-color="#172537"/></linearGradient>
<radialGradient id="a0s"><stop offset="0" stop-color="#0c0d1d"/><stop offset=".25" stop-color="#0c0d1d" stop-opacity=".74"/><stop offset=".5" stop-color="#0c0d1d" stop-opacity=".36"/><stop offset=".75" stop-color="#0c0d1d" stop-opacity=".09"/><stop offset="1" stop-color="#0c0d1d" stop-opacity="0"/></radialGradient>
<radialGradient id="a0r" fy=".91"><stop offset="0" stop-color="#0c0d1d"/><stop offset=".25" stop-color="#0c0d1d" stop-opacity=".74"/><stop offset=".5" stop-color="#0c0d1d" stop-opacity=".36"/><stop offset=".75" stop-color="#0c0d1d" stop-opacity=".09"/><stop offset="1" stop-color="#0c0d1d" stop-opacity="0"/></radialGradient>
<radialGradient id="a1s"><stop offset="0" stop-color="#3ddefc"/><stop offset=".25" stop-color="#3ddefc" stop-opacity=".74"/><stop offset=".5" stop-color="#3ddefc" stop-opacity=".36"/><stop offset=".75" stop-color="#3ddefc" stop-opacity=".09"/><stop offset="1" stop-color="#3ddefc" stop-opacity="0"/></radialGradient>
<radialGradient id="a1r" fy=".91"><stop offset="0" stop-color="#3ddefc"/><stop offset=".25" stop-color="#3ddefc" stop-opacity=".74"/><stop offset=".5" stop-color="#3ddefc" stop-opacity=".36"/><stop offset=".75" stop-color="#3ddefc" stop-opacity=".09"/><stop offset="1" stop-color="#3ddefc" stop-opacity="0"/></radialGradient>
<radialGradient id="a2s"><stop offset="0" stop-color="#1c8b98"/><stop offset=".25" stop-color="#1c8b98" stop-opacity=".74"/><stop offset=".5" stop-color="#1c8b98" stop-opacity=".36"/><stop offset=".75" stop-color="#1c8b98" stop-opacity=".09"/><stop offset="1" stop-color="#1c8b98" stop-opacity="0"/></radialGradient>
<radialGradient id="a2r" fy=".91"><stop offset="0" stop-color="#1c8b98"/><stop offset=".25" stop-color="#1c8b98" stop-opacity=".74"/><stop offset=".5" stop-color="#1c8b98" stop-opacity=".36"/><stop offset=".75" stop-color="#1c8b98" stop-opacity=".09"/><stop offset="1" stop-color="#1c8b98" stop-opacity="0"/></radialGradient>
<radialGradient id="a3r" fy=".91"><stop offset="0" stop-color="#32f1a5"/><stop offset=".25" stop-color="#32f1a5" stop-opacity=".74"/><stop offset=".5" stop-color="#32f1a5" stop-opacity=".36"/><stop offset=".75" stop-color="#32f1a5" stop-opacity=".09"/><stop offset="1" stop-color="#32f1a5" stop-opacity="0"/></radialGradient>
<radialGradient id="a4s"><stop offset="0" stop-color="#7c83ff"/><stop offset=".25" stop-color="#7c83ff" stop-opacity=".74"/><stop offset=".5" stop-color="#7c83ff" stop-opacity=".36"/><stop offset=".75" stop-color="#7c83ff" stop-opacity=".09"/><stop offset="1" stop-color="#7c83ff" stop-opacity="0"/></radialGradient>
<radialGradient id="a4r" fy=".91"><stop offset="0" stop-color="#7c83ff"/><stop offset=".25" stop-color="#7c83ff" stop-opacity=".74"/><stop offset=".5" stop-color="#7c83ff" stop-opacity=".36"/><stop offset=".75" stop-color="#7c83ff" stop-opacity=".09"/><stop offset="1" stop-color="#7c83ff" stop-opacity="0"/></radialGradient>
<radialGradient id="a5s"><stop offset="0" stop-color="#163545"/><stop offset=".25" stop-color="#163545" stop-opacity=".74"/><stop offset=".5" stop-color="#163545" stop-opacity=".36"/><stop offset=".75" stop-color="#163545" stop-opacity=".09"/><stop offset="1" stop-color="#163545" stop-opacity="0"/></radialGradient>
<radialGradient id="a5r" fy=".91"><stop offset="0" stop-color="#163545"/><stop offset=".25" stop-color="#163545" stop-opacity=".74"/><stop offset=".5" stop-color="#163545" stop-opacity=".36"/><stop offset=".75" stop-color="#163545" stop-opacity=".09"/><stop offset="1" stop-color="#163545" stop-opacity="0"/></radialGradient>
<radialGradient id="a6r" fy=".91"><stop offset="0" stop-color="#2fd3ea"/><stop offset=".25" stop-color="#2fd3ea" stop-opacity=".74"/><stop offset=".5" stop-color="#2fd3ea" stop-opacity=".36"/><stop offset=".75" stop-color="#2fd3ea" stop-opacity=".09"/><stop offset="1" stop-color="#2fd3ea" stop-opacity="0"/></radialGradient>
<linearGradient id="l" gradientUnits="userSpaceOnUse" y1="390" y2="611" x2="0"><stop stop-color="#1c2c3f"/><stop offset=".14" stop-color="#1a2a3b"/><stop offset=".27" stop-color="#1e2c3e"/><stop offset=".41" stop-color="#1d2b3c"/><stop offset=".49" stop-color="#1d2a3c"/><stop offset=".54" stop-color="#1b2838"/><stop offset=".63" stop-color="#182331"/><stop offset=".75" stop-color="#192332"/><stop offset=".84" stop-color="#1b2737"/><stop offset=".94" stop-color="#1f2c3d"/><stop offset="1" stop-color="#202c3e"/></linearGradient>
<linearGradient id="p" gradientUnits="userSpaceOnUse" y1="624" y2="740" x2="0"><stop stop-color="#0d1620"/><stop offset=".1" stop-color="#101b29"/><stop offset=".31" stop-color="#111e2d"/><stop offset=".57" stop-color="#122533"/><stop offset=".78" stop-color="#132a37"/><stop offset="1" stop-color="#15313c"/></linearGradient>
<linearGradient id="s" gradientUnits="userSpaceOnUse" y1="752" y2="938" x2="0"><stop stop-color="#1e2c3e"/><stop offset=".12" stop-color="#1e2c3f"/><stop offset=".26" stop-color="#1e2b3f"/><stop offset=".42" stop-color="#212e41"/><stop offset=".63" stop-color="#222f42"/><stop offset=".82" stop-color="#202e41"/><stop offset="1" stop-color="#202e41"/></linearGradient>
<radialGradient id="b0s"><stop offset="0" stop-color="#0f1725"/><stop offset=".25" stop-color="#0f1725" stop-opacity=".74"/><stop offset=".5" stop-color="#0f1725" stop-opacity=".36"/><stop offset=".75" stop-color="#0f1725" stop-opacity=".09"/><stop offset="1" stop-color="#0f1725" stop-opacity="0"/></radialGradient>
<radialGradient id="b1s"><stop offset="0" stop-color="#679ace"/><stop offset=".25" stop-color="#679ace" stop-opacity=".74"/><stop offset=".5" stop-color="#679ace" stop-opacity=".36"/><stop offset=".75" stop-color="#679ace" stop-opacity=".09"/><stop offset="1" stop-color="#679ace" stop-opacity="0"/></radialGradient>
<radialGradient id="b2s"><stop offset="0" stop-color="#3a5477"/><stop offset=".25" stop-color="#3a5477" stop-opacity=".74"/><stop offset=".5" stop-color="#3a5477" stop-opacity=".36"/><stop offset=".75" stop-color="#3a5477" stop-opacity=".09"/><stop offset="1" stop-color="#3a5477" stop-opacity="0"/></radialGradient>
<radialGradient id="b3s"><stop offset="0" stop-color="#52c2da"/><stop offset=".25" stop-color="#52c2da" stop-opacity=".74"/><stop offset=".5" stop-color="#52c2da" stop-opacity=".36"/><stop offset=".75" stop-color="#52c2da" stop-opacity=".09"/><stop offset="1" stop-color="#52c2da" stop-opacity="0"/></radialGradient>
<radialGradient id="b4s"><stop offset="0" stop-color="#71b4f5"/><stop offset=".25" stop-color="#71b4f5" stop-opacity=".74"/><stop offset=".5" stop-color="#71b4f5" stop-opacity=".36"/><stop offset=".75" stop-color="#71b4f5" stop-opacity=".09"/><stop offset="1" stop-color="#71b4f5" stop-opacity="0"/></radialGradient>
<radialGradient id="b5s"><stop offset="0" stop-color="#04000a"/><stop offset=".25" stop-color="#04000a" stop-opacity=".74"/><stop offset=".5" stop-color="#04000a" stop-opacity=".36"/><stop offset=".75" stop-color="#04000a" stop-opacity=".09"/><stop offset="1" stop-color="#04000a" stop-opacity="0"/></radialGradient>
<radialGradient id="b6s"><stop offset="0" stop-color="#174a4d"/><stop offset=".25" stop-color="#174a4d" stop-opacity=".74"/><stop offset=".5" stop-color="#174a4d" stop-opacity=".36"/><stop offset=".75" stop-color="#174a4d" stop-opacity=".09"/><stop offset="1" stop-color="#174a4d" stop-opacity="0"/></radialGradient>
<radialGradient id="b7s"><stop offset="0" stop-color="#21a58f"/><stop offset=".25" stop-color="#21a58f" stop-opacity=".74"/><stop offset=".5" stop-color="#21a58f" stop-opacity=".36"/><stop offset=".75" stop-color="#21a58f" stop-opacity=".09"/><stop offset="1" stop-color="#21a58f" stop-opacity="0"/></radialGradient>
<radialGradient id="b8s"><stop offset="0" stop-color="#101926"/><stop offset=".25" stop-color="#101926" stop-opacity=".74"/><stop offset=".5" stop-color="#101926" stop-opacity=".36"/><stop offset=".75" stop-color="#101926" stop-opacity=".09"/><stop offset="1" stop-color="#101926" stop-opacity="0"/></radialGradient>
<radialGradient id="b9s"><stop offset="0" stop-color="#7bbcff"/><stop offset=".25" stop-color="#7bbcff" stop-opacity=".74"/><stop offset=".5" stop-color="#7bbcff" stop-opacity=".36"/><stop offset=".75" stop-color="#7bbcff" stop-opacity=".09"/><stop offset="1" stop-color="#7bbcff" stop-opacity="0"/></radialGradient>
<linearGradient id="u" x2="0" y2="1"><stop stop-color="#202e41"/><stop offset="1" stop-color="#101a2c"/></linearGradient>
<pattern id="t" patternUnits="userSpaceOnUse" x="266" y="757" width="372" height="188" patternTransform="translate(0 -33) skewY(7)"><g fill="none" stroke-linecap="round" stroke-width="2.9"><path stroke="#0a1626" stroke-opacity=".17" d="M25 2h13m267-1h11m-294 3h9m91 0h7m12 0h7m126 0h19m-290 3h7m14 0h17m10 0h23m176 0h33m-294 2h50m13 1h21m63 0h9m108-1h27m81 1h50m-421 3h24m38-1h13m71 1h13m213 0h24m-382 2h14m13 0h54m55 0h12m127 0h7m-285 3h15m32 0h32m29 1h11m127-1h13m19 0h8m-286 3h13m94 0h8m-12 3h17m34 1h7m-128 2h7m62 0h21m106 0h20m11 0h8m35 0h24m-252 2h27m9 0h15m26 0h8m66 1h42m10 0h13m17 0h20m-278 3h9m31-1h37m99 0h10m21 0h39m19 0h21m-255 3h14m9 1h41m144-1h45m-251 3h9m14-1h44m21 1h39m81 0h23m12 0h10m-252 2h12m47 1h9m23 0h37m-233 3h24m73 0h9m57 0h11m43 0h9m146-1h24m-232 4h9m45-1h33m-152 4h12m56-1h10m48 1h24m-151 2h10m60-1h22m37 2h9m-144 2h11m234-1h10m27 1h15m-363 2h12m55 1h10m127-1h8m97 0h12m29 1h9m-361 2h27m170 0h14m36 1h7m57 0h12m-327 2h30m17 0h16m138 0h12m17 1h27m23-1h13m79 0h30m-347 2h15m10 1h17m23 0h21m58 1h21m9-1h28m25-1h7m-287 4h12m43 1h7m17-1h14m23-1h23m69 1h51m-284 2h67m38 1h13m32-1h13m55 1h11m34 0h20m37 0h8m44 0h67m-440 3h71m63 0h32m50-1h12m44 1h13m87-1h71m-443 3h33m9 0h48m54 0h23m51 0h18m36 0h58m42 0h33m-364 3h48m56-1h41m9 1h8m23 0h18m28-1h46m53 2h12m-344 1h72m38 1h36m11 0h11m23 0h59m15 0h16m-261 3h59m48 0h15m14-1h20m17 1h27m20-1h10m81 1h9m-334 3h21m16 0h42m70-1h22m15 0h30m21 1h10m76-1h9m-337 3h22m30 1h39m66 0h20m15-1h12m34 0h14m92 0h7m-347 3h15m22-1h60m58 0h19m10 1h23m13 0h40m29 0h7m-234 3h44m51 0h45m14-1h50m21 0h22m-253 4h17m13-1h34m53 0h21m21 1h38m33 0h30m-291 3h15m18 0h14m19 0h28m61-1h12m23 0h24m42 0h21m-298 3h34m19 1h10m46 0h7m108-1h9m48 0h26m-337 3h11m14 1h11m10-1h16m19 0h7m78 0h15m133 1h26m32-2h11m-387 4h13m118 0h10m25 0h19m138 0h27m22-1h13m-386 4h12m83-1h10m31 1h7m20 0h26m144 0h20m19 0h12m-224 3h17m25-1h7m58 0h8m57 0h19m-317 4h12m113-1h19m85 0h30m41 0h7m-304 4h7m112-1h24m56 1h7m30-1h26m-262 3h9m52-1h13m44 1h23m52 0h12m45-1h9m-261 3h7m120 0h21m9 1h15m22 0h11m-147 3h14m54-1h76m-148 3h19m67 0h60m23 1h9m54 0h11m-256 1h35m67 1h21m26-1h11m92 1h24m-305 3h14m18-1h13m37 2h11m35 0h9m40-1h13m54 1h64m-307 2h19m14 0h18m32-1h7m31 0h11m47 1h10m54 0h13m9-1h11m16 1h27m-315 3h14m14 0h21m65-1h13m50 0h13m-193 4h15m24-1h14m37 0h10m15 0h16m48 1h18m-203 3h10m39-1h16m20 0h23m9 0h21m50 0h20m102 0h12m-328 3h11m17 0h12m17-1h13m22 1h57m157 0h11m-320 2h11m19 1h11m50 0h28m15-1h16m132 1h8m11-1h15m-342 3h10m43 1h10m59-1h19m20 1h14m131-1h35m31 1h10m-381 3h13m98 0h22m162-1h25m52 0h13m-387 3h18m92-1h16m158 1h18m70 1h18m-390 3h29m79-1h13m108 1h15m40 0h18m70-1h29m-405 3h32m198 0h13m129 0h32m-406 3h25m-12-1h12m205 0h13m22 1h9m98-1h25m-397 3h21m54 1h9m143 0h11m96 0h19m19-1h21m-353 3h9m119 0h17m42-1h12m94 2h21m-319 2h15m27-1h7m30 1h26m85 0h11m20 0h12m21 0h8m35-1h18m-320 4h20m25 0h11m28 0h65m44-1h12m50 0h21m24 0h15m16 1h7m-383 2h25m23 1h17m69 0h61m44 0h10m45-1h15m30 0h18m15 0h25"/>
<path stroke="#0a1626" stroke-opacity=".28" d="M29 1h7m85 1h4m-101 2h4m95 0h4m-61 3h6m180-1h11m-258 4h5m127 0h7m-138 2h5m127 1h10m-142 2h5m34 0h16m80 1h8m-145 2h10m52 0h5m39 1h8m-8 3h4m-2 5h6m119-1h9m-128 4h8m134 0h4m21 0h6m30-1h6m-233 3h4m20 0h9m159 0h8m27 0h4m-239 3h8m24 0h14m191 0h5m-242 3h5m17-1h11m24 1h6m-3 2h6m48 1h10m-66 2h9m45 0h7m-127 3h4m63 0h7m47 0h6m20 0h4m-82 3h9m51 0h9m-65 3h6m159 5h10m-10 3h8m-270 3h8m21 3h4m45 1h7m-9 1h10m-135 3h22m102 0h10m-136 3h25m100 1h13m-121 2h27m78 0h18m113 0h6m14 0h4m9 1h9m-277 2h35m70 1h24m106-1h7m11 0h6m-238 3h5m98-1h13m17 0h6m-9 4h16m-112 2h17m79 0h19m-122 3h5m14 0h13m73 1h18m-106 1h29m62 0h16m-108 3h9m10 1h20m61 0h15m111-1h13m-244 4h11m19 0h29m169 0h10m-272 2h12m21 0h12m41 0h5m173 0h10m-295 3h4m17 0h11m22 0h4m225 0h12m-324 3h8m20 0h5m283 0h11m45-1h8m-384 4h10m362 0h10m-11 3h8m-344 10h5m248 0h4m-120 6h6m7 1h13m-101 2h6m71 0h22m27 0h8m-7 2h7m-179 4h4m23 0h9m86 0h4m155 1h7m-261 1h7m81 1h5m56 0h4m83-1h5m-155 4h7m55 0h7m-94 3h4m19 0h8m57-1h13m-200 3h4m89 0h6m19 0h8m65 1h15m-209 2h5m-10 2h8m22 0h7m67 1h11m-140 3h6m115-1h15m169 0h7m60 1h6m-379 2h11m106 0h13m242 1h11m-383 2h13m100 0h8m251-1h13m-386 4h25m347 1h25m-402 2h13m218-1h10m131 1h13m-157 3h10m-11 2h6m-195 4h4m184 0h5m-112 1h6m-6 4h27m-18 3h19m10 0h10m56 0h6"/>
<path stroke="#8fb0e0" stroke-opacity=".06" d="M41 2h76m13 0h9m14 0h15m15 0h57m10-1h13m57 1h27m12-1h11m-326 3h21m11 0h43m33 1h75m10-1h12m73 0h26m-268 3h55m14 0h9m9 0h67m54 0h19m10 0h30m-252 3h37m19 0h10m13-1h9m28 1h37m40-1h41m-211 4h11m24-1h8m23 1h11m17 0h53m23 0h16m-182 3h14m23 0h8m16 0h13m29 0h19m15-1h11m22 0h27m30 0h9m-338 3h15m90 0h12m20 0h12m10 0h17m11 0h24m72 1h9m-294 2h27m13 0h7m20 0h18m17 0h41m16 1h52m63-2h15m-316 4h10m11 0h13m24-1h17m14 1h20m27 0h23m16 0h38m13 0h9m50 0h35m52 1h10m-386 2h39m35-1h7m62 1h18m39 0h13m159 0h39m-389 3h13m24 0h8m77-1h18m51 1h21m-215 2h13m13 1h15m88-1h19m-152 4h16m11-1h11m112 1h33m69 0h8m-276 2h54m23 0h15m80 0h8m88 0h11m93 0h54m-406 3h14m38 0h16m46-1h8m30 1h12m47 0h8m56-1h9m-275 3h31m74 0h20m18 1h24m87-1h27m-286 3h34m43 1h8m30 0h15m20-1h16m62 1h18m12-1h51m-310 3h42m51 1h17m12 0h12m18-1h15m62-1h79m-294 5h36m44-1h19m12 1h9m49-1h11m38 0h9m14-1h52m-293 3h46m35 1h99m16 0h26m19 0h49m-274 2h31m38 0h73m45 0h24m12 0h49m20 0h14m-260 3h8m17 1h47m19-1h21m66 1h48m24 0h19m-321 3h10m62-1h20m19 0h13m20 0h20m100 0h7m35 0h19m-342 3h33m52 0h14m30 0h25m11-1h14m100 1h7m31-1h17m-317 4h20m46 0h14m31 0h19m12-1h19m138 1h16m-301 3h7m13-1h7m70 0h44m76 1h28m35 0h11m-269 3h13m66-1h32m29 0h7m48 1h10m33-1h29m-259 3h28m130 0h7m71 1h27m-262 1h39m67 1h13m40 0h7m70 0h19m-227 2h15m66 2h14m103-2h31m-229 4h21m67 0h11m65 0h9m23 0h39m-337 2h10m90 0h63m29 0h7m70 0h10m19 1h36m-335 3h9m29 0h14m57-1h56m106 1h9m29-1h11m10 1h7m-345 1h21m22 0h12m78 1h43m118 0h14m26 0h11m27 1h21m-397 2h27m18 1h16m90-1h31m119 0h11m60-1h27m-404 3h16m29 1h18m97 0h33m39 0h14m126 0h16m-390 2h39m9 0h10m22 1h8m24-1h9m41 0h50m20 0h15m45 0h11m69 0h39m-385 4h10m41-1h12m21 1h11m39 0h23m13-1h50m30 0h41m54 0h15m-310 3h12m15 0h20m30 1h17m25-1h62m18 1h44m42-1h17m-333 3h40m19 0h25m24-1h12m29 0h37m14 1h15m27 0h38m37 0h13m-354 3h24m9-1h30m30 1h18m19 0h11m59-1h9m10 1h19m26 0h47m-311 2h15m19 1h46m12-1h20m16 0h8m64 1h8m11-1h20m24 1h38m-305 2h12m27 0h76m13 0h8m37 0h14m17 1h8m27-1h8m53 0h19m14 0h10m-354 3h32m-19 0h19m16 0h45m19 0h13m11 0h8m39 0h17m22 0h7m80 0h14m18 0h15m16 0h32m-379 2h8m15 1h14m10 0h11m32-1h33m152 1h22m19 0h40m-362 2h11m15 0h17m15 0h7m32 1h31m127 0h12m50 0h24m11 0h7m-379 2h26m15 1h23m47 0h46m115 0h23m52-1h12m13 0h26m-390 4h17m15-1h18m56 0h14m9 0h20m86 1h9m35-1h11m82 0h17m-386 4h25m103-1h34m111 0h13m17 0h11m58 1h25m-406 3h36m106-2h24m22 2h25m159 0h36m-407 2h38m110-1h14m27 0h27m36 0h7m113 0h38m-411 3h37m68 0h14m34 1h8m31 0h21m40-1h16m31 1h7m65 0h37m-409 3h39m151-1h22m40 0h23m21 0h10m66 0h39m-387 3h14m151 0h32m36 0h18m-264 4h17m86 0h7m67-1h38m25 0h25m-89 3h44m15-1h30m19 1h12m48-1h17m-274 4h11m43-1h10m23 0h50m10 0h31m23 1h8m45-1h20m-274 3h12m39 0h15m23 1h48m11-1h29m75 0h23m-323 4h8m37-1h14m36 0h57m10-1h20m25 2h16m70-1h30m-334 2h17m15 2h7m14 0h15m23 0h98m28-2h13m65 1h37m-334 2h40m15 2h12m22 0h99m27-1h8m22-1h13m45 1h24m-335 3h44m19-1h10m15 0h60m9 1h35m32-1h7m22 0h17m42 1h14m-326 3h10m10 0h21m20 0h12m14-1h49m21 0h25m98 1h13m-301 2h14m18 0h16m19 0h14m27 1h7m9-1h18m25-1h24m60 1h14m20 0h17m-303 3h10m26-1h13m22 1h12m48 0h9m28-1h24m59 1h12m27 1h16m-312 2h8m34 0h13m23 0h15m83 0h24m28-1h7m59 1h8m-304 3h10m31-1h24m15 0h17m83 0h21m84 1h21"/>
<path stroke="#8fb0e0" stroke-opacity=".08" d="M42 1h15m97 1h6m162-1h5m7 1h10m-235 2h8m210-1h17m-237 5h14m30 0h6m164-2h22m-190 4h6m61-1h11m82 1h8m-187 19h7m-134 6h5m19 0h5m-19 9h11m-14 2h9m113 4h5m-117 3h5m82-1h9m-11 2h10m-69 3h18m42 1h21m144-1h8m-170 3h16m171 0h5m-270 2h7m107 1h5m28 0h8m-166 3h10m112 0h13m-114 2h7m51 0h5m38 1h14m-9 2h12m-13 3h6m-57 7h5m86 1h9m-3 3h5m-93 4h19m2 3h19m-150 1h9m32 0h9m84 0h22m216 1h9m-386 3h7m37-1h14m96 1h12m206 0h7m-339 2h11m181 0h5m132 0h8m-222 4h7m31 0h7m24-1h10m50 1h5m78-1h10m-358 4h6m45 0h8m113 0h9m22-1h10m55 0h19m58 1h7m-264 3h5m81-1h10m86 0h17m-11 2h7m-255 3h7m60 1h7m160-1h18m-250 3h5m56 0h11m93 0h5m-159 3h12m40 0h8m-6 4h6m-72 1h6m82 1h5m164 0h5m-265 3h8m65-1h22m-24 3h19m-123 5h5m-7 4h7m138-1h8m-12 3h8m35 7h7m-10 2h13m-16 3h15m44 6h7m-105 2h11m-14 4h18m-12 1h22m-43 3h8m12 1h25m-113 3h7m57 0h12m12 0h13m-136 3h8m22 0h8m63-1h5m18 1h8m32-1h12m-179 3h6m25 1h6m86-1h9m31 1h13m-182 2h7m165 0h10m-145 2h8m-53 3h7m38 0h13"/></g>
</pattern>
<pattern id="w" patternUnits="userSpaceOnUse" x="268" y="498" width="372" height="84"><g fill="none" stroke-linecap="round" stroke-width="1.6"><path stroke="#0a111c" stroke-opacity=".45" d="M1 7v6m1 12v10m-1 15v5m0 9v3m0 7v8m1-76v7m0 17v8m0 12v5m2-27v10m0 12v6m3-47v4m0 20v2m-1 15v7m3-49v5m-2 15v7m1 15v8m2-50v4m-1 13v11m0 14v3m2-45v5m0 9v3m0 9v2m0 14v4m2-46v7m0 19v3m-1 13v4m3-47v4m-1 23v3m1 14v2m0 25v5m2-69v3m0 17v3m0 40v3m1-74v3m1 4v8m-1 15v5m0 29v13m1-77v3m1 9v3m0 16v7m0 25v14m2-78v15m0 49v14m2-77v6m0 4v2m-1 51v5m0 4v5m2-76v4m1 57v2m-1 9v4m1-4v4m3-76v5m0 4v5m-1 9v2m3-25v6m-1 6v2m0 9v3m3-4v6m1-29v11m1 12v6m2-26v4m0 16v5m1-5v5m1-26v7m0 14v8m1 23v3m1-55v5m1 17v8m0 23v3m1-56v8m-1 14v9m1 9v2m0 23v2m1-51v15m0 9v2m0 23v3m3-68v2m-1 18v11m0 8v7m1 20v3m2-69v2m-1 39v5m1 20v3m0-69v2m0 39v3m0 22v3m3-42v6m-1 33v2m2-2v3m0 4v2m1-81v3m1 11v2m0 59v6m1-78v4m0 7v2m0 32v2m1 24v7m1-78v3m1 8v2m-1 32v2m0 5v4m0 14v8m2-71v8m1 31v2m-1 4v6m1 12v8m0-71v10m1 29v2m0 4v7m-1 11v6m2-68v5m1 32v14m-1 15v2m3-30v4m0 4v5m0 17v2m1-73v3m0 20v6m0 11v4m0 6v3m3-53v4m-1 8v7m1 4v6m-1 11v4m2-32v17m0 10v5m2-31v3m-1 4v9m0 10v6m0 6v4m2-56v4m1 15v12m-1 9v6m0 8v4m1 7v4m1-65v3m0 12v3m-1 4v6m1 9v4m0 10v3m1 8v8m0-70v2m0 22v3m1 22v4m0 10v7m1-76v8m1 46v3m-1 12v7m3-70v14m-1 15v3m0 16v3m1 14v5m2-71v15m0 15v2m-1 16v5m0 14v4m1-71v8m0 21v2m0 17v5m1 14v4m2-72v10m-1 21v3m0 14v7m1 15v2m1-72v10m1 4v6m0 11v3m-1 13v11m2-58v7m1 8v5m-1 10v4m1 15v10m0-59v4m1 14v2m-1 10v4m1 15v11m0 5v2m2-67v4m-1 14v3m1 9v4m0 15v16m0-63v2m1 14v3m0 23v14m1-57v4m2 12v4m-1 8v6m-1 9v13m3-56v4m0 12v4m0 8v6m-1 9v6m3-20v5m0-4v3m3-37v9m0 12v2m0 11v2m0 17v2m2-57v11m0 12v2m2-18v4m-1 26v5m2-35v4m1 25v2m1-14v2m-1 10v2m1 26v2m0 4v2m2-66v5m0 13v3m0 9v2m1-32v5m1 13v3m0 40v2m1-63v6m0 52v13m2-70v6m0 13v3m-1 20v2m2 13v13m1-69v5m0 12v10m-1 30v3m1 5v4m1-68v4m0 10v12m1 19v23m2-67v6m-1 6v13m0 19v3m1 6v7m0-65v11m2 6v13m-2 19v3m1 6v7m2-65v10m-1 8v8m0 23v5m1 4v6m1-61v6m1 10v4m-1 21v6m0 8v3m2-59v6m0 10v4m1 21v4m0-45v5m0 12v2m1 22v4m1-42v2m1 34v5m1-42v3m0 34v3m1-41v4m1 34v3m2-3v3m1-41v5m0 35v2m3-43v11m1-14v15m0 19v5m0 4v2m1 8v4m-1 5v2m1-53v5m1 17v6m0 4v4m0 5v21m1-63v6m0 17v5m1 6v3m-1 4v22m2-70v13m0 16v7m0 5v5m0 5v14m3-66v14m0 11v42m2-68v2m-1 7v6m0 14v16m0 5v19m1-60v7m1 16v2m-1 5v2m1 13v4m0 5v4m1-58v8m0 22v2m1 8v5m-1 4v2m2-53v9m0 23v2m2-34v3m0 5v2m0 17v7m2-31v8m0 16v7m2-31v7m-1 19v6m1-35v10m1 16v9m2-39v3m0 27v6m0 12v2m2-2v3m0 13v4m1-64v6m1 11v6m0 21v4m-1 12v5m3-69v3m-1 5v6m0 7v6m-1 20v5m1 12v5m1-63v4m1 12v4m0 6v4m0 11v4m-1 15v3m2-81v2m0 14v5m0 23v4m1 10v5m0 16v2m1-81v4m0 12v5m0 12v6m0 19v6m0 15v2m2-80v4m0 28v6m0 19v5m1 16v2m0-48v6m1 20v4m2-27v2m-1 22v3m1 6v4m2-56v4m-1 13v5m0 30v6m2-57v3m1 13v2m-2 33v6m3-57v3m0 46v7m1-4v4m2-3v6m2-5v5m3-57v3m-1 49v6m1-55v2m0 15v3m0 18v4m0 6v7m2-56v9m0 9v3m1 18v5m0 6v6m0-57v10m0 8v10m2 11v4m-1 9v5m2-56v9m0 9v4m0 15v6m0 8v5m1-56v10m0 28v9m1 4v2m1-53v10m1 8v3m-2 20v3m2 4v8m0-56v5m1 14v2m0 20v3m0 6v3m2-54v6m1-6v4m1 4v5m-1 5v4m3-26v6m0 7v5m-2 43v3m3-60v5m0 6v2m0 45v2m1-61v6m1 6v11m2-35v2m-1 10v12m0 35v2m2-61v2m0 14v5m1 37v3m2-45v5m-2 43v3m3-50v4m-1 40v2m1 5v2m2-53v4m-1 47v4m2-55v4m0 48v3m4-54v4m3 27v2m1-24v2m1 20v2m0 4v3m1-47v5m1 29v6m1-39v4m0 10v4m0 15v10m3-44v2m0 17v3m-1 15v8m1-26v3m0 13v10m1 7v6m2-55v4m0 28v6m0 11v6m1-54v2m1 8v2m-1 23v4m0 10v9m2-63v11m0 43v9m3-57v7m-1 42v8m2-57v7m1-2v4m2-3v3m3-7v2m0-6v14m2 43v2m3-32v4m-1 22v6m2-59v11m-1 15v5m1 19v9m2-59v11m0 16v13m0 14v3m2-56v10m0 15v9m-1 16v4m3-54v4m0 4v2m-1 17v4m0 4v2m0 12v4m2-53v3m-1 5v4m1 14v5m0 18v9m1-50v5m0 37v8m3-8v6m2-70v2m-1 11v4m2 7v2m3 37v3m2-43v10m0 29v10m2-10v4m3-43v2m0 28v9m2-45v2m1 36v4m-1 6v3m2-51v2m2-2v8m2-8v8m1-8v7m0 38v2m2-48v3m0 48v5m1-52v3m2-4v6m-1 14v2m2 22v7m2-51v9m-1 10v3m2-26v12m0 9v6m1-27v5m0 4v3m0 10v4m2-23v2m1 4v3m2-13v2m-1 8v5m1 8v6m0-15v2m2 36v2m2-6v3m1-17v5m4-14v2m0 23v2m2-30v2m0 25v3m2-17v5m-1 13v3m2-20v4m0 8v8m3-57v12m-1 14v5m2-31v2m0 4v6m0 28v2m1-42v12m1 25v5m3-42v13m1-11v3m0 36v2m1-20v3m1 14v2m1-39v5m0 14v2m-1 16v2m3-39v2m4-6v2m-1 42v4m3-11v11m1-11v9m2-64v4m-1 52v3m2-27v5m1 18v4m-1 10v3m1 4v2m0-78v7m0 23v10m1 15v7m0 5v5m1-70v5m1 24v3m-1 21v7m2-61v7m0 23v2m0 21v6m1-59v7m1 23v2m1 22v4m1-58v6m0 14v4m0 32v2m2-59v3m-1 19v5m3-27v4m-1 19v5m0 36v2m2-43v6m0 45v2m2-77v4m0 20v6m1 45v2m0-78v6m0 19v6m1 44v5m2-55v6m-1 44v5m2-56v8m1 16v3m-1 20v9"/>
<path stroke="#54698c" stroke-opacity=".2" d="M2 43v3m1-3v1m1 33v2m2-8v1m1 5v2m0-63v6m2 55v1m1-62v4m1-2v1m7 10v3m2-2v2m2-9v6m1-6v1m0 4v1m3-7v2m-1 37v2m2-51v1m0 12v2m-1 32v2m1 11v1m2-48v1m2 53v2m2-57v1m-1 53v3m2-57v1m0 18v1m0 37v2m3-59v1m-1 18v1m-1 34v5m3-59v1m-1 17v2m1 6v1m-1 27v2m2-56v2m1 16v1m-1 7v1m2-27v3m4 16v1m0-1v1m3-23v4m0 18v1m2-22v1m0 6v1m0 13v1m1 23v1m0-24v2m1 13v3m-1 5v1m3-24v2m0 6v2m3-27v11m0 29v1m2-45v21m1-13v9m0 4v1m2-15v2m0 5v2m1 28v2m1-31v2m0 4v2m0 21v2m1-30v8m0 20v10m2-34v4m0 21v9m1-33v2m3-28v1m0 24v3m2-3v3m6 2v1m1 20v3m2-42v3m-1 16v2m0 16v5m2-40v6m-1 11v3m2 15v1m1-45v15m-1 12v2m3-21v8m-1 11v2m2-17v4m-1 10v4m2-18v3m1 11v3m1-3v1m3-1v1m0 29v1m1-7v1m-1 4v3m3-11v10m1-56v1m0 38v10m1 4v2m1-55v2m0 10v2m0 13v1m1 10v9m0 4v2m0 5v1m2-50v4m0 11v4m-1 11v9m0 9v1m2-35v1m-1 17v3m0 13v1m3-16v5m2-4v3m-1 5v1m1 4v1m1-28v1m1 14v1m0 11v1m0-28v1m3-31v1m-1 54v2m3-59v3m-1 37v4m1-41v3m1 34v4m2-42v4m4-3v2m4 22v1m5 13v2m3-23v5m-1 16v2m3-25v1m0 5v1m-1 15v4m1 11v7m1-55v5m-1 6v11m2 10v5m0 4v1m-1 6v7m1-40v1m0 4v2m1 11v4m1-22v3m1 13v2m2-2v2m3-30v3m1-5v4m2-4v1m1-1v1m4-17v3m0 65v2m2-27v1m0 17v9m1-71v3m1 15v1m1 6v2m-1 17v2m0 10v15m1-71v2m1 22v5m1 15v2m-1 9v15m1-70v2m1 23v5m-1 13v6m0 12v5m2-67v3m-1 22v6m1 13v5m0 7v1m1 4v9m1-70v2m1 23v5m0 15v4m0 9v4m0 4v3m1-45v4m0 17v3m2-48v1m-1 25v1m1 17v4m2-48v1m0 43v3m2-47v1m0-1v6m2-6v3m2-3v2m1 60v1m1-63v1m0 60v4m1-65v5m1 57v5m2-35v2m-1 10v1m3-43v3m2-3v3m-1 37v2m0 4v1m2-47v4m-1 26v1m1 7v9m2 18v2m2-65v3m0 12v1m-1 36v1m2-53v4m0 33v2m0 6v1m0 6v4m2-21v4m0 16v1m1-56v5m1 19v1m0 11v8m1-45v4m2-4v3m2-3v1m1-1v1m0 39v5m4-44v3m-1 64v1m2-68v1m1 33v1m-1 8v1m2-44v2m2-2v2m1-2v5m0 23v2m2-30v5m1 58v2m1-65v1m1 31v2m-1 27v7m2-68v1m1 31v2m-1 31v3m2-69v2m0 51v1m0 14v1m1-70v5m1 25v2m0 18v6m1-56v6m3-5v4m-1 33v3m1-40v1m2 26v2m0 8v1m0 7v1m-1 7v1m0 10v2m1-66v2m0 24v8m3-33v1m0 28v4m0-33v1m1 54v1m2-56v1m0 55v5m1-61v2m0 32v1m0 23v2m3-60v1m0 58v1m0-60v2m1 33v2m3-37v3m0 63v2m6-68v2m2-2v3m0 40v1m1-44v1m1 24v3m2-28v1m1 0v3m-1 24v3m3 1v1m-1 4v1m4-20v4m0 7v4m0 19v3m3-55v3m2 48v5m2-52v1m4 21v1m5 36v5m2-5v4m2-67v4m3-4v3m4 0v1m1-1v2m0 23v1m1-26v1m3 0v1m-1 28v1m1 4v4m-1 13v2m4-28v3m4-30v3m1-4v5m4-5v1m2-2v3m1-2v4m2-3v2m5 14v4m3 9v2m-1 30v1m3-62v2m8-2v4m0-4v2m3 27v1m6 11v1m0-41v2m8-1v1m9 61v2m1-11v2m1 6v3m1-11v1m0 6v3m2-67v1m0 62v3m3-6v2m7-64v2m2-2v2m0 28v3"/></g>
</pattern>
<g id="k"><path opacity=".6" d="M242 470l-2 0-2 2-1 4-6 2-7 5-16 1-4 1-3 3-8 0-4 6-16 5M489 433l-3 0-4-5-7-2-12 0-1 1-5-1M305 411l6 6 7 0 1 1 0 7 4 2M219 502l0 5 13 1M1330 478l5 4 8 2M1488 480l12 7M1126 487l-5 7-13 0-1-1-15 1M1185 446l4 1 14-1 5 7 1 5 6 4 2-1M503 417l5 4 0 5 6-1 8 5-4 6M1121 481l-2 1 0 4-3 2-20-6M442 399l-4-1-2 2 1 6-11 0M1266 483l10 2 5-1 3 1 3 4 8 1 1 2-1 3-11-1M1403 461l-4-3-3 2 0 5-1 1-7 0M212 474l-12 7M1433 483l10 6 4 1M457 423l-2 4-7-1-1-2M1439 472l2 0 8 8 0 3-4-1M466 476l10-1 8 2M492 479l7 1M893 475l-17 1-2 2-3 0M419 461l-9 3-7-1 0 3-2 1M443 412l2-4 0-3 3-4 1-8 2-2M447 477l11-1 2 3M428 459l9 1M1273 471l-15 1M1357 481l5 1 4-1M1429 464l2-1 2 2 13 2M263 467l-7 1M1367 479l0 3 2 0 3 4 5 0 1 4M1486 493l1 3 2 0 2-2 6 1 0-2M376 382l0 4 5-1M1167 475l10 0 7 4 5 5 4 2 8-1 3 2 0 2 16 1 2 2 10-2 7 0 3 3 3 0 2 2 4 1M1241 478l-5 1-8 5-7 0-2-2M1248 433l7 0 1 1 11-1M605 433l-8 0-7-2-3 3 0 5-2 1M1237 465l6-1 5 5 3 1M988 494l-8 0-3 2-6 0M1134 483l15 1 3 3 5 2M180 490l-8 0-4 5-1 4-6 1M448 420l0 2-2 2-6-1-2 5M311 472l-1 3-5 1M228 492l9 2M1499 500l2 2 5 0-1 4 2 2M450 386l1 4 6-1 1 2 4 1M298 491l-7 0-1 2M1039 477l2 0 5 5 2 4 5 4M1410 480l4 3 5-1 4 1M651 507l5 0 2-2 7 0 1 3M1139 501l-1-2-2 0-4-3-3 0-4 1-5 5M710 506l9 2 13-2M1392 473l4 3 6 0M710 475l4 0 2 2 3 0 5 5 3 0 4 5-1 4-2-1-16 1-5-2-7 0-4-4M823 489l0 6-5 1-3 2-1-1-5 0-1 1-1-1-5 0M790 508l7 0M1204 479l7 3M1336 474l7 3 1 2M1369 455l2 0 4 4 2-2 2 1M398 423l0 5-2 2M363 486l-6 2-7 0-2-2-3 0-3 2-5 0-1 1-4-1-2 2M490 441l-6 0-4-2-9 0-3 4M302 413l-2 6M896 495l-5-1-1 1-5 0-5 3-5 0-5 5 0 5M241 508l2 0 0-5 3 0M371 454l4-4 1 0-2 2M25 504l3 3 4 1M541 508l5 0M1242 432l-2 0-4 3-4-1M1208 495l0 2-3 3 0 6M1450 503l8 1M442 447l0 3-3 2M770 490l4 0 3 2 9 2M691 487l-2 0-3 4 4 4-1 5 3 1 3 6M1040 501l-6 1-2 2-6 0M1009 479l6 0M361 466l-4-1-2 2-5 1M487 395l0 3-4 5 0 2-3 1 0 5-3 0-13 8M535 427l3 3 2 0 3-3 3 0 8 4M474 394l2 1 1 3M1363 495l4-1 8 2M541 460l-7 3M919 503l1 5M466 401l-4 6 1 5M172 484l-4 3-4 1M522 502l6 0M965 492l-3 0-4 3-2-1-4 1M409 506l-1 1 1 1 3 0M445 392l-5 0-1 2M421 468l-4 0-5 2M649 458l0 3 4 4 5 1M958 482l1-1 2 3 3-2 3 0M553 438l-7 1M248 483l-6 6M547 458l19 4 4 2M185 479l-4 2-4 0M905 491l-3 0-2 4 0 4 5 5-1 3M252 478l-3 0-2 2M620 445l6 0 2 3M467 450l-5 0M623 467l12 3 1 4M1280 493l-6-1-4 3-3-1-5 0-1 1M934 481l-2 0-2 3M525 417l-4 1-4 4M891 504l-3 3-3 1M610 451l8 2 6-1 8 2 3 3 4-1 2 2 0 2 2 1M498 423l9 0M998 504l1-1 5 1M991 483l-5 3-8 2M364 481l3 0 3 2-2 3M1303 453l2 0 3 4M949 483l3 2 0 3-2 1M964 504l1 3 3 1M1168 466l-2 2-4-1M559 485l1 1 17 1 2 2M494 405l-1 5-2 1M566 501l11 1 4 3 6 2 4-1M1017 497l1 1 5-1M704 480l3 0 4 4 5 0 1 1M38 507l1 1 6 0M537 416l0 2 5 6M338 405l-5 1 0 2M225 487l1-1 5 0 5 4 2-1M590 456l12 7M1248 490l-5-5-3 0-2 4M1251 483l9 1M650 446l0 4 4 3 3 0M679 488l3 1 5-1M1213 507l2 1 13-1M981 476l-3 2-6 0M548 500l10 2M626 434l3 4 4 2M525 440l10 0M932 493l5 1M695 498l5 3M914 484l8 1M1201 497l-5-1-3 2M258 489l-5-1M533 483l4-1 2 1M1255 502l3 2 5-2M495 419l-5 1M1106 500l1 2 5 0 2-2M1134 475l-3 0-1 2M1014 486l-2 0-2 2-2-1M768 498l-5 1M1228 458l6 0M1276 507l-2 1-9-1-1 1M693 476l6 1M572 443l4 1 4 3M1237 505l8 0M614 470l9 3M455 437l6 0M608 460l5 2 10 0M785 487l5 0M1177 503l2 3 5 0M543 483l12 1M496 416l-2-6M817 479l4 4M193 502l-2 0-1 3M727 497l-1 5M781 503l0 5M383 483l5 2M1199 464l5 1M1021 482l2-1 3 2M369 498l-3 0-3 3M911 504l-1 3 4 1M1065 502l3-1 0 2M1214 433l4 4 2 0M743 495l3 1 1 2M857 499l1 1 4-1M1041 506l-4-4M672 505l2 0 1 3M368 463l2 1 3-1M1077 493l1 3-3 2M632 495l-6 1M608 499l-5 1M560 445l1 1 5 0M600 504l5 2M1226 498l-5 1"/>
<path d="M425 390l-1 28-7 1-3 2M407 487l-12 2-2 2-3 0M452 460l-3 7-4 3-1 4-6 8-2 1-6-1-16 4M376 409l5 0 7 2 1-1 5 0 3 1 3 3M1283 448l0 4 7 5 5 0 1 1 17 0 7-2 5 1M366 440l-8 2-2 2-5 1-7 5-3 0-4 11-3 3-6 1-2 2 0 4-7 5-2 0-1 4-2 2-4 0-5 3-12 0-4 2M1298 459l1 3 10 11M421 371l0 6-2 8-5 4-1 4M1402 454l2 0 9 7 2 0M1249 452l10-1 7-3 10 0 3-4-3-3-5-1-20 6-2 0-4-4-4 0-5 2-3 3-10-1-4-2-10 0-4 3M382 490l-4 2-14-1-2 2-6 1-3 2-5 0-4 2-8 1M347 435l2-1 12 1 4-3-1-4-5 0-2-2-10 1-3 4-4 1-7 9-4-1M1348 462l-1 4 14 0 2-1M1300 462l7 7M353 459l-7 0-5 6 1 6-3 3-2 0-16 16-9 5M1393 493l9 3 6 0 5 3 5 1 7-1 7 4 15 3M1375 502l-2 1-3-1-11 1M296 475l6-1 10-10 2 0 4-5 0-2 6-6-4 3M388 388l2-1 11 0 2 1 5-3 8-9 4 1M1294 469l3 2 4 0 4 3 5 0 5 4 0 6-1 1-4 0-2-2-4-1-3-3M363 448l-12 4M671 477l0 2-3 4-7 0-15-5M312 465l-7 7M1408 483l-13-2-7-4-6-1-4-4-8 1-1-7M394 468l-1-1-11 1-8 2-3 2-7-1M323 498l0 4 2 1-1 5M463 494l-4 4-5 0-3 2-9 1M326 453l-2-4 5-4 1-3M334 450l-1 5-5 4M352 416l0 3-4 2-10-1M1377 451l10 2 6-4 3 0 0 4M293 461l3 1 5-4 3-6M357 385l1-4-3-1-4 0-3 3 0 8-1 1 1 5-2 2-11-1-2 2-5 0-9 7-9 2M1327 458l2 7 4 2 7 1M1333 508l-15-1-2-2-2 0-11-10-6-1M405 393l-5 5 0 3-4 1M474 450l6-1 6 3 12 1 5 2 2 5M393 419l-4-3-2 0-7 6-1 3-5 3-1 3-3 0 0-3 3-3 0-2 3-2 4 0M1328 481l-2 0-3-4-7 0M355 409l7 1-1 4 5 6M418 508l13-1 1-1 13 0 2-2 0-2M1284 499l3 2 13-1 4 3 2 0M1409 450l9 1 2 2 3 0 1 2 2 0 5 4M308 432l-5 9-3 3-5 1M358 473l-2 0-2 2-3 0-10 6M404 421l4 0 1 4-5 2-2 2 0 2M335 464l1 3-2 2-7 2M347 414l2-5-1-3-5 1M323 410l18-2 1-3-2-1-3 4M288 442l4-1 1-3 4-3 1-5 5-6 0-2 3-3 4 0 0-1M1425 488l4 3 2 0 0 3 12 0 3 3M1079 486l3 6 3 2 0 5 2 5 5 4M305 498l0 2-4 4-13 0-1 1-5 0-4 3-4-1M276 476l-4 0-7 5-5 0-8 7-2 0-3 4M373 411l-1 1-9 0M310 424l8 1M476 508l9 0 1-1 12 1M287 446l4 0 1 4 2 2 10-1 2-4M1280 474l7 6 3 1 2-1 1 1 9 0M1450 483l2 0 2 2 3-1 6 4 3 0M354 401l11-3 1-4M319 440l-5 0 0-3 2-6 4-4M317 446l-6 5-2 7M276 452l2 1 5-1 2 2 0 4-2 2 0 4-2 3-10 1M267 472l-9 2M357 427l-2 6M275 489l-15 6M3 504l1-1 5 0 1 4M416 437l-4 1 0 4-7 2-2 2-11 0-6 4-5 1-3 0-3-3 0-3 9-8 2 0 2 2 0 2-5 2M220 489l-6 5-5 1M385 395l-2 2-4 0-3-3-4 0-1-2M409 399l2 2 0 10-2 3-1 1-8 0-2 2-2 0M468 469l-4-1-15 1M1279 437l2-1 9 12 3 0 2-2M247 501l0 3 2 2 3 0 2-2 6-2 2 0 1 3 6 0 2-3M425 467l1-1 13 1M341 381l-4-1-2 2-3 0-12 14 2 2 0 2M1467 485l0 4 6 6 5 0 1-1M1417 466l4 0 2 2 3 0 1 3 3 3 5 2M1455 499l9 1M1335 498l10 1M289 475l0 3-2 2-11 3-4 4M498 430l0 4 4 0 2-4M332 421l-5 0 0 2M457 374l0 7M318 505l-2 2-2-1-5 1M1315 466l7 4M335 390l2 0-2 7M1357 461l1-1 2 1 4 4 5 0 0-2M461 445l-1 10M379 398l-3 5-5 0-3-2-6 2-1 1 0 5M1023 475l3 3 4 1 0 4 2 2 5 1 1 4 5 5 0 2 4 6 1 5M343 445l-2 1 0 3M371 385l-2 8-6 1-2-2 1-4M341 455l4 1 1 2M1094 499l0 4 5 4 5 1M269 456l-5 4-4-1-4 3-6 1M872 484l-5 1-4-5-4 0-4 4 0 4-3 3-15 1-4 4-3 0 1-4-2 0M1143 474l2 0 4 3 10 1 7 9 0 3 4 4 5 0 4 3M592 440l4 2 10 0 7-2M1293 449l7 6 0 2M1169 454l-1 2-3 1-11-3-10 4-12 1M303 425l1 1 5-1M1276 502l-3 0-1 2M401 401l5 4 4 0M305 462l-4 4-2 0M328 410l-4 4-1-1-7 1-1 2M396 437l-3 0-1-5 4-1 3-3 3 0M431 489l-5 5-2 5 3 2 5 0M1174 457l1-1 8 7 5 1M948 496l-3 5-1 6 9 1 1-5M400 422l-2 0-2 2-3 0-2 2-4-1 0 3-3 3M938 507l-13 1M1246 449l-4-1-3 3-3 0-3 2-12-1-2-2-5 0-2 2-4 0M1279 464l1 1-1 1 0 8-1 1-6 0-3 2-9 0-1 1-7-1-2 1-6-5-9 0-5 2-7-5M1148 462l11-1 4 3 5 1 4-3 6 0M371 378l-5 4M1471 504l2 0 3 3 5 0 1 1M451 483l-1-1-10 0M1173 449l3-1 6 4 1-1 10 1 6-2 1 1M903 482l-1 1-10 0-8 2M1246 456l4 3 4 0 5-2M1165 501l2 1 0 4M336 426l-3 7M287 468l-5 5-2-2-3 0 0-2M429 415l-1 3-3 0M390 401l0-4 2-2 0-2 3-2 0-3M1409 443l3 0 2 2M438 405l6 0M1406 465l2 3 6 0 0 5-1 1 1 2M458 398l-5 5 1 3M910 487l4 1 3 3 6 0 5-2M766 504l-4-1-1 5-4-1-8 1-2-1M1211 470l1 3 7 0 2 3M358 457l4-1 3 1M990 506l-9 1M466 508l4-1 3 1M1286 474l5 1M1378 506l3 0 3 2M234 503l2 0 1 4M361 393l-1 1 1 4M462 488l-3 2-3 0M1163 465l-2 2-6 0-1 1 0 3 3 3 1 3M1056 502l0 2 3 4M1014 493l-3-3 1-3"/></g>
<g id="b0"><g fill-opacity="1"><path fill="currentColor" stroke="#0a1422" stroke-opacity=".5" stroke-width="2.6" d="M127 72q-16 3-21 3t-10 3-15 6-12 5-23 12-24 15q-3 7-11 11t-6 6q0 2 4 4t3 6-1 6 3 2 8-6 9-6 9-4 6-4 4 1 4 1 9-7 23-14 17-7q0 1-3 10t-2 13 1 4 4-1q3-2 9-12t7-11 1 2 2 1q1 0 8-6t5-1-1 8 5-1 10-9q5-6 22-10t19-6 2-4 0-5-3-4-24-2-38 1z"/>
<path d="M126 73q-15 3-20 3t-43 17-39 21-3 6-9 7-7 5q0 2 3 2t4 1q3 2 1 8t0 7q1 0 5-6t12-12 10-10 4-6 6-1 1 6-2 8 2 2 13-14 18-16 5 2-1 6 2 0 11-11 4 8-5 21 3 1 13-22 13-19q1 0-3 9t-3 12q0 1 8-9t10-10-2 10-2 12 10-13q9-14 11-13t4-4 5-2q3 1 3 3t1 0 3-2 5 1 4 1q3 0 5-3t1-6q-2-1-24-2t-37 2z"/></g>
<g fill="#a3c2fa"><path d="M96 79q-4 3-10 5t-6 3-4 1-6 2-24 12-21 13-3 6q-2 2-9 6t-1 3 3 8 9-3 14-16 8-7 8-5 4 0-4 10q-4 10-4 11t8-9 17-19 13-9 6-1q4-2 6-7t1-6-5 2zM104 110q-5 17-3 14t6-15 3-14-6 15z"/></g>
</g>
<g id="b1"><g fill-opacity="1"><path fill="currentColor" stroke="#0a1422" stroke-opacity=".5" stroke-width="2.6" d="M129 69q-19 5-24 6t-12 6-22 13-16 12-21 19q-20 17-20 19t-2 6-2 6 3 4 9-2 6 3q1 5 3 5t6-3q4-5 10-16t11-13 6-2q3-1 5-2t3 4 4 5 10-10 13-13 8-3q0 1 0 13t1 16 3 3q1 0 3-2t4 2q0 3 2 6t6 1 7-12 5-19 4-6 3 2q3-2 7-13t17-17q13-4 16-7t2-6-3-6-13-2-13-1q-4-2-7-2t-22 6z"/>
<path d="M128 70q-19 5-23 5t-26 14-24 17-6 8-20 16-17 19-1 9 9-5q7-5 8 2t2 8 9-10 7-16 6-12 9-6 0 6 1 5 6-4 3 3q1 6 3 7t9-13 18-25 8-10-3 0 6-4 6 1-4 6-5 7-2 22 1 20 5 0 4 2 3 7 6-3 3-7 2-7q2-4 3-11t1-8 2-11q3-9 3-13t2-9 4-5 2 1-3 16-3 19q1 5 5-2t5-17 4-16 5-7 5 3 9 3q5 0 7-3t0-4-12-1-14-1-6-2q-4 0-22 6z"/></g>
<g fill="#a3c2fa"><path d="M124 72q-12 4-8 5t7 1q2-1 1-2t-1-2 2 1 4 0 4-1 3 2 2 0q2-3 0-2t-1-3q-1-2-13 1zM81 88q-19 12-20 14t0 2-1 2q-2 0-22 17-19 18-21 18t-1 1-2 8 1 1 6-7 4-1q1 1 3-1t1 8 1 11q1 0 6-15t17-23q10-10 9-2t0 7q2 0 6-12t8-12 0 9-3 15 1 6 4-6 6-14 3-10 3-1 2 2q1-1 5-7t0-3q-3 2-3 1t6-9 6-9-3-1-22 11zM127 90q-4 3-5 9t-1 10-2 9-1 17 4 10 5-10 2-14 2-17q3-12 2-15t-6 1zM110 101q-3 7-3 22t1 16 4-4 5-17 1-13 0-5-2-6q-4 0-6 7z"/></g>
</g>
<g id="b2"><g fill-opacity="1"><path fill="currentColor" stroke="#0a1422" stroke-opacity=".5" stroke-width="2.6" d="M146 53q-4 2-8 1t-19 3-29 11-29 16-15 10 0 5q1 3-8 10t-12 10-3 10-5 10-5 7 1 4 7 1 7 6 4 6 5-7q3-6 5-7t6-7 10-11 6-4 1 4 2 5q1 0 3-1t5-11 9-15 7-3 4 1 4-6 6 8q3 13 6 15t4-1 3-13q0-10 3-9t3 0 3-7q1-7 3 0t3 6q2 1 3 0t4-12 12-18 10-9-1-5-3-3-4-1-8 1z"/>
<path d="M147 54q-6 2-10 1t-19 3-41 19q-28 14-30 17t0 5-9 10q-9 6-12 10t-2 7 0 7-6 7-5 6 1 3 7-2q5-3 6 5t3 9 3-1 3-6 5-7 6-10 9-15 8 3q1 9 4 8t5-12 9-19 7-3 2 5 3 0q2-1 3-6t1-6q-1-3-3-4t4-8 8-3-1 10-3 11 3 15 5 8q2 0 4-4t0-19 2-24 6-8 4-2 4-1-1 11q-2 11 0 17t3 8q1 0 3-3t2-18 2-18 9-2 8-2-1-3q-3-1-9 1zM121 79q-4 3-3 11t1 9 4-1q2-2 3-11t-1-10-4 2z"/></g>
<g fill="#a3c2fa"><path d="M77 78q-29 15-29 17t2 2 3 0-2 1q-1 1-2 2t-9 9q-10 6-13 10t-3 6 2 0 2-1-2 7-7 9-5 6 6-1 8 6q1 8 3 9 1 0 2-4t2-10q0-8 1-8t0 4 3 4q3-1 5-9t8-13q5-6 5-8t1-2 3-2q0-3 2-4t3-5 3-2 3 4q0 3 1 3t4-5q1-4 0-5t-2 1-2 1 1-4 3-4q0-3 3-2t5-1 5-6 4-3 3-1q2-4 1-6t1-4 4-1 4-2 1-4q-2 0-31 16zM131 78q-2 7 0 13t3 6 2-11q0-9-1-12-2-2-4 4zM119 85q-1 4 0 9t3 3q1-1 1-5t0-8-2-4-2 5zM106 90q-3 5 0 18t5 12 3-5-1-16-2-13-5 4zM66 115q-2 7-1 13t3 4 4-8-2-11-4 2z"/></g>
</g>
<g id="b3"><g fill-opacity="1"><path fill="currentColor" stroke="#0a1422" stroke-opacity=".5" stroke-width="2.6" d="M119 35q-2 2-6 2t-10 3-27 15-36 26q-17 13-18 15t1 5 3 4q3 0 8-2t6 0 0 3-1 5q0 2-2 5t-3 7q0 5-6 13t-5 10q1 4 2 4t6-1 8 6 6 7q1 1 3 0t4-6 5-7 4-4 3-3 4-3 3-14 4-18 6-3 4 1q2-1 3 2t4 4 5-3 10 10q7 13 10 14t4 1 2-4 0-8-1-11 2-10q3-4 1-25t2-25 4-6-2-6-5-3q-4-1-5 0z"/>
<path d="M119 36q-2 1-6 1t-10 3-26 15-37 26-17 16 1 4 3 0 6-4 7-4 5-3 0 0-3 4-1 6q2 3 0 6t-2 5-2 5-3 7q1 4-6 12t-5 11 6-2q6-5 9 5t5 12q1 0 4-2t4-7 4-5 4-4 6-6q3-3 4-17t4-22 4-4 2 7 4 2 5 3q4 4 6 2t2-16-3-17-4-1 1-6 5-4q2 2 2 13t1 18q1 9 9 22t11 12 4-4-2-7-1-7 1-13 0-7 2 4 3 0-1-11q-1-10-1-18t-1-13-4-6-2 8-1 3q-1-5-4-6t-2-5q3-3 4-3t4-3q1-3 4-1t4 2 2-3-2-3q-4-2-6 0z"/></g>
<g fill="#a3c2fa"><path d="M81 54q-24 14-41 27t-16 17 10-5 15-10q7-2-1 6t-6 11 0 6-2 5-3 5-2 8-6 11-6 9 5-2 7-6 3 5q0 4 2 11t5 6 4-7 5-6 4-3 4-5 4-16 2-16 0-4-2-4q1-4 3-4t2-4 5-10 6-10q-1-3 5-7t9 0 2 14 1 19 8 21q8 13 10 11t3-3-2-5-1-7 2-9-3-22-4-17-1-6-2-3q-3 0-3 8t-2 6-2-1q-2 0-2-3t-1-5-3-6q0-4 3-4t6-4 1-5-25 13zM85 85q0 6-3 10t-2 6 3-1 4 3 5 4 3-5-1-13q-2-9-4-8t-2 0q-2-1-3 4zM53 125q1 3-2 8t-5 2 1-8 6-2z"/>
<path d="M77 58q-4 3-4 4t-2 4-4 6-13 15q-11 10-5 5t8-4q0 2-3 4t-5 5 0 3 2 0-4 6q-5 5-5 6t2-1 3-1-6 5-6 11 6 1 8-11 5-6q4-1 5-2t1-4-1-8q1-4 5-7t9-12 6-15q1-4 3-5t0-1-5 2zM100 89q1 14 8 26t9 10-3-8-1-7 3-4q-1-5-4-8t-5-8-4-6-3-5 0 10zM87 92q-1 4 1 9t2 5q2 0 2-5t-3-10q-2-4-2 1zM59 118q-1 3-3 3t1 7q1 8 4 6t1-10q0-8-1-8t-2 2zM39 142q-1 2 2 9t4 2-2-9-4-2z"/></g>
</g>
<g id="b4"><g fill-opacity="1"><path fill="currentColor" stroke="#0a1422" stroke-opacity=".5" stroke-width="2.6" d="M95 26q-6 4-9 8t-20 18-22 20-4 11q0 4 3 4t4 4 6 4 1 5q-2 6-1 8t3 2-4 11-6 14 2 4 5 0 1 2 0 4q0 2 6 0t11 4 7 4 3-5 2-3 4-2q1-2 0-13t0-12 8 5 8 5 2-4q0-1-2-9t-1-7q2 0 2-3t-1-9q-3-6-1-6t3-2 3 0 5 1q2 1 3-2t2-2 7 5 9 7q4 1 5-3t-3-14-15-26-10-21-2-7-5-2-9 2z"/>
<path d="M95 27q-6 3-8 6t-15 13-23 22-10 14 3 3q1 0 5-2t2 0-2 6 2 3q1 1 3 0t4 0-1 7-3 7 5-1-3 15-7 18 3 0 4-5q4-4 4-3t-2 8 2 5 11 4 9 4 2-5 3-5 2-14 1-12 7 5 8 4 0-10q-3-7 0-10t0-9-1-8 4-3q0-2 3 1t6 1 4-2 8 5 10 2 0-12-17-29q-13-19-11-21t-2-4-10 2zM102 36q2 1 2 4t0 5-3 2q-1-1-2 3t2 6 3 6-1 2-3 2q0 3 2 9t-3-4-4-12 0-6 2-6 4-7 1-4z"/></g>
<g fill="#a3c2fa"><path d="M96 27q-6 3-8 6t-15 14-24 22q-9 11-9 12t2 2 4-4q4-3 5-1t-1 5-1 6 6-3 3 0q-2 4-1 6t-2 8-2 6 5-4 5-3-8 19-7 18 6-5 5-3-2 10 1 3q4-3 5-3t7 7 7 6 1-5 4-6 3-10-3-10-1-7-3-4q-4-1-3-4t4-3 3-2 1-5q2-1 4 10t7 16 6 2q2-2-6-21t-11-19-2-4 3-5 1-2 2-7 3-10 0-4q2-1 4-10t4-9 3-2 2-3q3-1 0-2t-7 2zM105 42q0 7 3 13t1 4-3 2 4 12 13 14 11 3-1-12-16-26-12-10zM104 75q2 8 5 10t3 0q2-2-2-8t-6-8 0 6z"/>
<path d="M86 42q-2 2-4 1t-4 1-3 3-1 1q2 0 2 1t-12 14-11 15-1 6 7-6 9-7-6 11-4 10 1 5 2-2 4-3-2 12-5 13q-2 1-3 4t2 0 5-3q0 1 2-1t3-2 0 4-2 2q-3 0-4 2t0 5-1 6 2 2 2-4q-1-1 2-6t6-4 0-5 0-16 1-12 0-4 3-8q0-4 3-9t2-7 2-5 3-5-1-2-2 0 3-3 3-5-3 1zM117 67q1 2-1 4t-2 3 1 4 5 3q2 0 4 3t4 6 5 0q2-2 0-6t-4-6-4-7-5-7q-3 0-3 3zM89 107q1 6 5 11t5 3-1-4-2-2q-2 0-3-3t-1-4q0-3-2-5t-1 4zM75 129q-1 6 2 9t4 1q3-1 1-8t-4-7-3 5zM68 136q-2 1-1 2 0 2 4 7t3-1-3-8-3 0z"/></g>
</g>
<g id="b5"><g fill-opacity="1"><path fill="currentColor" stroke="#0a1422" stroke-opacity=".5" stroke-width="2.6" d="M96 22q-2 1-4 5t-10 11-21 23-13 20 2 4q3 2-1 7t-3 9 4 3 13-3 9 1q0 6 4 6 3 1 4 4t-3 13-5 12 2 3q1 2-2 8t-1 8 5 2 10-6 12 0 9 7q2-1 3-2t1-5 2-5 4-3 5-3 4-4-5-12q-4-10-4-11t7 0q6 2 7 0t0-5 7-2 8-2-1-7-7-14-5-13 0-6-13-17q-11-15-12-19t-5-6-7-1z"/>
<path d="M82 37q-14 15-25 28t-10 14 2 4q1 1 4-2t-2 7-4 12 4 0 6 0q1 1 6-3t8-1 2 6q-1 5 2 4t5 3-3 15-3 14-1 9-2 9 4 1 8-9 13 1 8 8q2 1 4-2t1-8 0-3q2 1 4-2t4-3 5-3-1-11-6-9 0-6q2-3 1-9t1 2 4 9 5-1 2-5 2-7 5 2 4 4 4-4-7-17-7-16 2-4-7-12-13-15-6-10-4-5-19 15z"/></g>
<g fill="#a3c2fa"><path d="M97 23q-2 1-4 5t-10 10-22 23-12 19 2-1q2-2 5-2t-3 10-6 12 4-1 6-1 7-2 7-1 2 7 1 4 3-2q0-2 2-1t2 7q2 6-4 16t-5 12 2 0q2 0 2 2t-2 8-3 7q1 2 9-8t11-4q2 4 7 9t8 3-1-10-7-10-7-1q-3 0 0-2t4-5 3-2 3-1 0-4q0-4-3-5t-2-4 2-2 11 15q8 15 11 12t-1-10-6-9 0-5 1-9-5-14-3-12-3-7-3-5 2-2 0-2-1-7 0-10q-1-4 0-12t0-8-4 0zM106 36q-1 2 10 16t12 14 2-2-7-11q-7-10-11-15-5-4-6-2zM106 49q0 1 8 13t16 27 9 12q3-3 3-5t-14-22-17-23-5-2zM109 65q-2 2 0 6t1 6 3 11 5 15 3 8 4-1 2-4q-1-3 1-7t-7-20-12-14zM105 128q-1 4 2 10t5 3-3-10-4-3z"/>
<path d="M76 47q-22 24-19 23t10-10 7-8-12 24q-14 23-10 19t8-12 7-9 3-1-6 10-6 11 10-10q10-13 11-12t-4 11-3 9q1 1 5-4t1 3 0 5 3 6q0 7 1 7t5-7 4-10-2-5 1-6q3-6 2-15t3-26-19 7zM101 86q-1 1 0 5t-2 6q-5 1-10 7t-6 10-5 12-1 4 4-2-4 14 5-2 10-24 5-10 7 5 6 1 2-9-6-12-5-5z"/></g>
</g>
<g id="f0"><g fill-opacity="1"><path fill="currentColor" stroke="#0a1422" stroke-opacity=".5" stroke-width="5" d="M95 13q-3 6 0 9t6 1 0-9-6-1zM90 30q-2 3 1 7t9 1-2-7q-6-3-8-1zM102 43q-6 2-9 0t-4-1-3 8-1 10-4 8-5 13q1 6-6 16t-4 15-3 8-8 7q-4 4-7 17t-7 18-3 11 9 6 9 4 11 6 12 4 6 2q3-2 6 1t13 2 13-5 8-2 8-2q4-2 6-6t11-4 7-4q0-3 3-6t-1-12-9-13-3-8 0-10q-1-4-11-16t-8-20-3-13-6-12-4-8-8-2q-7-1-10 3t-3 5-1 1 0-4 0-6 4-3 9 0 5 1q2-2 2-5t-3-5-8 1z"/>
<path d="M81 68q-6 8-6 10t4-2 5-3-3 3-3 6 3 1q4-2 15-4t4-4-5-5-2-4q-2-1-4-3t-8 5zM109 63q-4 0-5 4t5 2 6-4q-2-3-6-2zM108 80q-2 1-2 3t-10 1-14 2q-5 1-11 11t-6 13q1 4 12-4t6-10-3-2q1-2 18-5t17-5-2-3-5-1zM106 89q-6 3-4 6t-3 4-6 4q-1 1 13-3t15-8q2-2 1-4t-1 1q-2 2-6 0t-9 0zM112 108q0 2-13 1t-19 4-7 3q1-2 0-3t-4 2q-1 3-6 6t-9 7-6 16-6 17-3 10 4 6q4 0 14-10t12-7-4 7-6 7 4 0 6-1 10-2 9-2 8 1q5-1 9 0t10 0-2-6-6-6-4-2q-6 1-7 3t0 2 1 1-13 1q-11-1 6-7t16-9q0-1 1-2t-5 0-7 0 2-2-2-2-2-2 12-3 14 0 8-2q4-3 8 0t3-9-5-10-7 9-4 4q-3-4-7-4t-7 3-11 2-15 3-10 6-11 3-3-6 5-1 12-4 28-12q16-4 16-6t-2-5q-4-1-5 1zM83 149q-7 4-8 3t1-4q3-2 9-2t-2 3zM141 145q-2 1-3 7t-7 0q-4-6-13-3t-4 6q3 4 9 3t6 5-2 6 0 3 4 1 6 0 5-1 0-7 3-2 2-1 2-2 2-6q0-7-4-8t-6-1zM85 177q-9 3-11 7t2 2 8 1q2 1 18-2 15-4 9-7t-11-4-15 3z"/></g>
<g fill="#a3c2fa"><path d="M85 67q-2 2 0 5t-2 7 4 0 5-4-1-4-1-5-5 1zM89 86q-8 1-12 6t8-1 4-5zM77 99q-5 3-6 2t-3 2-1 5 8-5 2-4zM72 121q-4 3-5 6t1 3 0 3 7-5 5-9-8 2zM59 125q-5 4-7 8t4-1 8-8 1-3-6 4zM91 132q-1 2-6 5t-11 5-8 1-3 3-7 9q-7 7-7 3t5-9 0-5-9 14q-6 14-2 15t11-6 9-13 19-13 17-9-4-2-4 2zM83 152q-9 4-10 6t11-3 10-7-11 4z"/></g>
</g>
<path id="h0" d="M99 16h2l5 40 15 36 16 40 20 38 12 24H31l12-24 20-38 16-40 15-36z"/><g id="F0"><use href="#h0" fill="#0c1624" transform="translate(-80-208)scale(.795 1.094)"/>
<use href="#b0" transform="translate(-87-61)scale(.472)"/>
<use href="#b2" transform="translate(51-36)scale(-.333 .333)"/>
<use href="#b3" transform="translate(-40-34)scale(.328)"/>
<use href="#b4" transform="translate(34-36)scale(-.334 .334)"/>
<use href="#b0" transform="translate(-51-70)scale(.279)"/>
<use href="#b0" transform="translate(75-74)scale(-.409 .409)"/>
<use href="#b4" transform="translate(-42-61)scale(.406)"/>
<use href="#b2" transform="translate(49-59)scale(-.32 .32)"/>
<use href="#b0" transform="translate(-50-85)scale(.274)"/>
<use href="#b2" transform="translate(54-82)scale(-.351 .351)"/>
<use href="#b3" transform="translate(-38-75)scale(.308)"/>
<use href="#b5" transform="translate(36-75)scale(-.362 .362)"/>
<use href="#b1" transform="translate(-42-99)scale(.233)"/>
<use href="#b0" transform="translate(49-111)scale(-.267 .267)"/>
<use href="#b3" transform="translate(-37-104)scale(.3)"/>
<use href="#b2" transform="translate(44-97)scale(-.283 .283)"/>
<use href="#b1" transform="translate(-41-124)scale(.227)"/>
<use href="#b0" transform="translate(52-129)scale(-.28 .28)"/>
<use href="#b2" transform="translate(-46-120)scale(.3)"/>
<use href="#b5" transform="translate(21-108)scale(-.208 .208)"/>
<use href="#b0" transform="translate(-34-140)scale(.184)"/>
<use href="#b1" transform="translate(28-137)scale(-.159 .159)"/>
<use href="#b2" transform="translate(-31-140)scale(.203)"/>
<use href="#b4" transform="translate(16-126)scale(-.159 .159)"/>
<use href="#b1" transform="translate(-30-163)scale(.168)"/>
<use href="#b0" transform="translate(26-157)scale(-.139 .139)"/>
<use href="#b3" transform="translate(-23-154)scale(.19)"/>
<use href="#b2" transform="translate(25-153)scale(-.164 .164)"/>
<use href="#b2" transform="translate(-21-177)scale(.137)"/>
<use href="#b4" transform="translate(14-166)scale(-.137 .137)"/>
<use href="#b0" transform="translate(-12-193)scale(.063)"/>
<use href="#b0" transform="translate(9-193)scale(-.051 .051)"/>
<use href="#b4" transform="translate(-7-187)scale(.064)"/>
<use href="#b2" transform="translate(9-188)scale(-.059 .059)"/></g>
<g id="F1"><use href="#h0" fill="#0c1624" transform="translate(-58-152)scale(.582 .8)"/>
<use href="#b0" transform="translate(-52-38)scale(.284)"/>
<use href="#b4" transform="translate(-27-23)scale(.26)"/>
<use href="#b3" transform="translate(42-27)scale(-.345 .345)"/>
<use href="#b0" transform="translate(-44-54)scale(.239)"/>
<use href="#b0" transform="translate(38-53)scale(-.207 .207)"/>
<use href="#b4" transform="translate(-21-35)scale(.199)"/>
<use href="#b3" transform="translate(37-45)scale(-.304 .304)"/>
<use href="#b0" transform="translate(-43-69)scale(.231)"/>
<use href="#b1" transform="translate(34-66)scale(-.189 .189)"/>
<use href="#b3" transform="translate(-33-60)scale(.265)"/>
<use href="#b5" transform="translate(26-59)scale(-.26 .26)"/>
<use href="#b0" transform="translate(-45-81)scale(.242)"/>
<use href="#b0" transform="translate(29-73)scale(-.16 .16)"/>
<use href="#b5" transform="translate(-25-67)scale(.251)"/>
<use href="#b3" transform="translate(27-69)scale(-.217 .217)"/>
<use href="#b0" transform="translate(-33-89)scale(.181)"/>
<use href="#b2" transform="translate(33-92)scale(-.214 .214)"/>
<use href="#b3" transform="translate(-18-80)scale(.142)"/>
<use href="#b4" transform="translate(15-79)scale(-.15 .15)"/>
<use href="#b2" transform="translate(-19-102)scale(.125)"/>
<use href="#b0" transform="translate(27-106)scale(-.147 .147)"/>
<use href="#b4" transform="translate(-14-94)scale(.134)"/>
<use href="#b4" transform="translate(16-93)scale(-.157 .157)"/>
<use href="#b0" transform="translate(-20-114)scale(.11)"/>
<use href="#b0" transform="translate(27-117)scale(-.147 .147)"/>
<use href="#b4" transform="translate(-14-110)scale(.134)"/>
<use href="#b3" transform="translate(18-113)scale(-.146 .146)"/>
<use href="#b0" transform="translate(-18-129)scale(.097)"/>
<use href="#b2" transform="translate(16-125)scale(-.104 .104)"/>
<use href="#b3" transform="translate(-13-123)scale(.109)"/>
<use href="#b5" transform="translate(12-122)scale(-.118 .118)"/>
<use href="#b1" transform="translate(-11-139)scale(.063)"/>
<use href="#b0" transform="translate(11-137)scale(-.059 .059)"/>
<use href="#b4" transform="translate(-7-135)scale(.067)"/>
<use href="#b3" transform="translate(7-135)scale(-.06 .06)"/></g>
<linearGradient id="H" x2="0" y2="1"><stop stop-color="#3d465c"/><stop offset=".3" stop-color="#2c3c55"/><stop offset="1" stop-color="#26364e"/></linearGradient>
<linearGradient id="R" x2="1" y2=".25"><stop stop-color="#2a384a"/><stop offset=".25" stop-color="#435875"/><stop offset=".5" stop-color="#5c799f"/><stop offset=".85" stop-color="#5a769c"/><stop offset="1" stop-color="#4d6789"/></linearGradient>
<radialGradient id="G"><stop stop-color="#f2ad5a"/><stop offset="1" stop-color="#a9713f"/></radialGradient>
<radialGradient id="B" cx=".44" cy=".36" r=".68" fx=".24" fy=".2"><stop stop-color="#5a78a3"/><stop offset=".42" stop-color="#4a6286"/><stop offset=".66" stop-color="#33455f"/><stop offset=".86" stop-color="#182231"/><stop offset="1" stop-color="#0b1119"/></radialGradient>
<radialGradient id="W" cx=".85" cy=".2" r=".5"><stop stop-color="#c98a62" stop-opacity=".3"/><stop offset="1" stop-color="#c98a62" stop-opacity="0"/></radialGradient>
<radialGradient id="L" cy=".38" r=".62"><stop stop-color="#fff0b8"/><stop offset=".25" stop-color="#eebd5c"/><stop offset=".7" stop-color="#94743a"/><stop offset="1" stop-color="#5a4524"/></radialGradient>
<linearGradient id="K" x2="1" y2=".3"><stop stop-color="#0d1220"/><stop offset=".55" stop-color="#1d2740"/><stop offset="1" stop-color="#121828"/></linearGradient>
<linearGradient id="C" x2="0" y2="1"><stop stop-color="#a85a1f"/><stop offset="1" stop-color="#5a2d0f"/></linearGradient>
<radialGradient id="S"><stop stop-color="#050a12" stop-opacity=".8"/><stop offset=".5" stop-color="#050a12" stop-opacity=".4"/><stop offset="1" stop-color="#050a12" stop-opacity="0"/></radialGradient>
<radialGradient id="O"><stop stop-color="#ff9d4d"/><stop offset=".3" stop-color="#f08a3e" stop-opacity=".6"/><stop offset=".65" stop-color="#c8692a" stop-opacity=".2"/><stop offset="1" stop-color="#c8692a" stop-opacity="0"/></radialGradient>
<radialGradient id="Z"><stop stop-color="#a7bbdc"/><stop offset="1" stop-color="#a7bbdc" stop-opacity="0"/></radialGradient>
<radialGradient id="c0s"><stop offset="0" stop-color="#172537"/><stop offset=".25" stop-color="#172537" stop-opacity=".74"/><stop offset=".5" stop-color="#172537" stop-opacity=".36"/><stop offset=".75" stop-color="#172537" stop-opacity=".09"/><stop offset="1" stop-color="#172537" stop-opacity="0"/></radialGradient>
<radialGradient id="c1s"><stop offset="0" stop-color="#776c7a"/><stop offset=".25" stop-color="#776c7a" stop-opacity=".74"/><stop offset=".5" stop-color="#776c7a" stop-opacity=".36"/><stop offset=".75" stop-color="#776c7a" stop-opacity=".09"/><stop offset="1" stop-color="#776c7a" stop-opacity="0"/></radialGradient>
<radialGradient id="c2s"><stop offset="0" stop-color="#314763"/><stop offset=".25" stop-color="#314763" stop-opacity=".74"/><stop offset=".5" stop-color="#314763" stop-opacity=".36"/><stop offset=".75" stop-color="#314763" stop-opacity=".09"/><stop offset="1" stop-color="#314763" stop-opacity="0"/></radialGradient>
<radialGradient id="c3s"><stop offset="0" stop-color="#9bbfff"/><stop offset=".25" stop-color="#9bbfff" stop-opacity=".74"/><stop offset=".5" stop-color="#9bbfff" stop-opacity=".36"/><stop offset=".75" stop-color="#9bbfff" stop-opacity=".09"/><stop offset="1" stop-color="#9bbfff" stop-opacity="0"/></radialGradient>
<radialGradient id="c4s"><stop offset="0" stop-color="#0f1a2b"/><stop offset=".25" stop-color="#0f1a2b" stop-opacity=".74"/><stop offset=".5" stop-color="#0f1a2b" stop-opacity=".36"/><stop offset=".75" stop-color="#0f1a2b" stop-opacity=".09"/><stop offset="1" stop-color="#0f1a2b" stop-opacity="0"/></radialGradient>
<radialGradient id="d0s"><stop offset="0" stop-color="#1c293c"/><stop offset=".25" stop-color="#1c293c" stop-opacity=".74"/><stop offset=".5" stop-color="#1c293c" stop-opacity=".36"/><stop offset=".75" stop-color="#1c293c" stop-opacity=".09"/><stop offset="1" stop-color="#1c293c" stop-opacity="0"/></radialGradient>
<radialGradient id="d1s"><stop offset="0" stop-color="#575764"/><stop offset=".25" stop-color="#575764" stop-opacity=".74"/><stop offset=".5" stop-color="#575764" stop-opacity=".36"/><stop offset=".75" stop-color="#575764" stop-opacity=".09"/><stop offset="1" stop-color="#575764" stop-opacity="0"/></radialGradient>
<radialGradient id="d2s"><stop offset="0" stop-color="#324763"/><stop offset=".25" stop-color="#324763" stop-opacity=".74"/><stop offset=".5" stop-color="#324763" stop-opacity=".36"/><stop offset=".75" stop-color="#324763" stop-opacity=".09"/><stop offset="1" stop-color="#324763" stop-opacity="0"/></radialGradient>
<radialGradient id="d3s"><stop offset="0" stop-color="#030300"/><stop offset=".25" stop-color="#030300" stop-opacity=".74"/><stop offset=".5" stop-color="#030300" stop-opacity=".36"/><stop offset=".75" stop-color="#030300" stop-opacity=".09"/><stop offset="1" stop-color="#030300" stop-opacity="0"/></radialGradient>
<radialGradient id="d4s"><stop offset="0" stop-color="#101c2b"/><stop offset=".25" stop-color="#101c2b" stop-opacity=".74"/><stop offset=".5" stop-color="#101c2b" stop-opacity=".36"/><stop offset=".75" stop-color="#101c2b" stop-opacity=".09"/><stop offset="1" stop-color="#101c2b" stop-opacity="0"/></radialGradient>
<radialGradient id="d5s"><stop offset="0" stop-color="#324662"/><stop offset=".25" stop-color="#324662" stop-opacity=".74"/><stop offset=".5" stop-color="#324662" stop-opacity=".36"/><stop offset=".75" stop-color="#324662" stop-opacity=".09"/><stop offset="1" stop-color="#324662" stop-opacity="0"/></radialGradient>
<path id="i" d="M13 41l-9 20m32-20l-11 13m79-44l-20 17-19-1-16 14-8 16m69-36l-16 13-21 16-14 8m110-60l-18 19-17 9-15 16-19 5-15 10-8 1m73-26l-14 13-16 12-16 0-9 12m106-33l-21 9-20 2-20 10-10 13-11 11m103-31l-26 1-20 4-16 5-13 13-11 20m112-41l-15 8-15 6-24-1-16 15-15 13-14 6m93-16l-16 10-18 1-17 4-23 14m110-13l-24-5-19 8-17 6-14 5-16 8m73-6l-21 3-19 7-19 9m126-24l-19 15-20 1-22 2-17 9-16 8-15 4m129-15l-24 1-19 5-23 1-20 2-17 11-13 5m82-4l-20-2-20 5-17 5-16 4m100-3l-24 15-24 5-19 2-18 1m77 2l-30 6-23 0-14 4m135 8l-23 0-23 11-22-13-27 0-18 0-14 3m94 20l-21 1-24-8-23 2-20-1m105 20l-27 0-28 3-21 0-20 3m61 6l-30-1-23 6m94 17l-32-4-29-8-24 3m53 34l-23-18-23-8m72 44l-24-5-18-7-19-11m55 44l-25-9-23 2m36 17l-29 4m23 9l-18-2m-338-294l-2-5m40 48l-6-8-5-29-9-17m44 76l-6-20-9-14-1-22-6-20m36 78l-6-33-7-16-7-27m36 118l1-15-3-18-3-26-6-24-6-32m28 121l2-20-1-18-4-25-3-25-2-18m19 106l-1-31 1-18 3-22-1-13-2-18m17 132l1-26-2-17 1-14-2-29-1-21-2-15m19 127l1-36-3-15-3-25 3-22 1-19m12 92l-1-21 4-12 6-26-3-20m1 132l6-17 8-19-2-32-2-11 1-24 4-23m7 97l5-20 3-28 1-15 2-20m4 78l4-15 2-21 2-14 5-12m-11 85l5-14 5-12 6-19 5-15 6-13m-24 103l11-23 4-13 7-15 8-33 5-9m-30 106l11-20 7-13 7-11 9-25 8-18m-37 104l11-25 7-12 10-18 10-24 10-11m-37 82l13-12 11-15 7-30 11-23m-38 92l10-11 16-21 10-20 11-22m-24 73l11-18 9-18 9-14m-30 79l9-10 8-19 10-27 13-11m-30 80l10-11 8-26 9-24 11-13m-18 68l13-25 15-28m-13 58l11-12 13-26m-20 61l12-8 14-17m-12 30l19-13m-4 18l8-9m-338-225l1-6m24 24l-5-11m16 45l7-20 1-20m14 48l2-22-3-19m20 78l-7-26 4-32 3-9m20 64l-3-31-2-31m23 48l-9-18 1-22m39 81l-7-16-6-34-9-24m33 62l-5-33-9-35m33 69l-3-17-7-29m23 50l3-16-1-11-2-17m22 71l0-28-6-29-5-17m25 58l-2-21-7-26m19 51l-3-17 0-17m23 34l-7-15-4-25m22 52l-5-24-1-28m23 43l-6-12-4-20m24 27l-7-19m21 7l-4-8m-270-119l-16 19m44-10l-28 13m73-39l-17 31-19 10-17 7m60-42l-15 29-11 14-12 10m39-27l-15 20-12 8m52-29l-10 19-10 4-14 18m50-21l-19 6-15 18m51-15l-19 6-14 4m78-24l-13 10-15 5-16 11-13 19m53-28l-15 14-17 24m63-47l-13 9-18 18-17 15m63-40l-11 22-18 21-18 8m41-19l-15 17-9 20m43-37l-11 8-18 20m30-20l-18 22m39-16l-21 33m32-30l-15 33m26-15l-12 13m-328 39l2-15m14 37l-3-27m38 89l-3-16-7-25-4-31m38 85l-3-15-3-19-7-21-6-28m52 105l-20-21-3-15 4-31-5-26m32 70l-9-23-3-15-3-18m48 105l-13-28-8-18-2-16 1-17-1-19m42 98l-17-35-7-20 0-21-1-15m44 81l-16-25-7-29-3-12-1-14m45 90l-8-29-8-18-7-23-9-19m39 49l-6-21-11-28m33 55l-6-21-6-41m21 41l-8-38m30 38l-9-17-5-15m24 18l-7-16m22 9l-5-4m-264-83l-15 3m54 5l-21 4-19 2m75-4l-30 6-27 9m124-45l-16 3-20 19-23 10-21 10-19 10m85-31l-24 19-21 3-20 14m113-58l-15 15-15 9-24 24-22 7-13 24m112-93l-19 26-13 11-11 13-15 20-20 18-16 11m77-63l-15 19-10 14-11 20-18 18m58-61l-9 14-6 17-11 20-14 11m60-62l-15 15-10 17-8 16-9 15m33-31l-9 13-6 18m35-23l-12 12-8 4m32-28l-8 20-5 12m25-20l-10 25m26-13l-10 14m22-5l-5 11m-264 30l3-1m15 55l0-24-3-21m11 100l11-39-3-26-2-20m13 74l5-26-1-18 1-16m7 68l6-26-1-14 1-14m6 75l4-31 3-18 3-16m4 54l3-29 4-22m10 79l-2-24 5-42m7 56l0-29 8-18m6 39l4-27m10 28l1-14m-133-118l-6 4m43 2l-12 7-9 6m39-4l-16 4-12 10m71-14l-24-1-11 21-15 13m50-1l-23-1-18 12m73-10l-19 6-22 3-20 7m52-4l-15 10-20 2m37 2l-26 9m36 5l-22 3m22 8l-11 5m24 5l-11 8m-125 2l-5 3m53-11l-21 13-16 15m91-41l-21 28-16 10-20 4-20 0m108-28l-23 17-19 5-18 10-17 4-13 17m94-34l-23 10-16 6-13 5-13 4-16 16m112-23l-30 3-21 1-18 5-14 6-16 10m118-3l-29-4-26 9-19-7-17 5-18 16m81-9l-21 8-16 6-14 7-16 3m104-10l-20 1-21 7-21 4-18 0-14 8m70-2l-21 0-16 10-21 3m62 5l-15-5-18 8-16 10m72 13l-22-7-18 4-21-4m34 15l-18 5m51 13l-21-4-19 2m36 13l-19-1m-189-166l2-8m13 50l0-12 2-19m6 100l5-32 2-24 0-15 2-28m4 90l5-36 3-11 3-15m2 63l2-31 7-7 3-21m-4 101l0-21 1-15 4-30 6-10 8-22m-7 113l2-17-1-22 5-16 5-20 6-20m-5 93l5-26-2-4 10-27 7-22m-5 80l-2-13 3-20 7-16 7-18m-2 83l4-13 0-19 1-29 5-13m7 52l1-25 4-14m9 42l2-17 2-16m13 45l2-13 3-11m8 27l1-17m12 34l5-22m-197-61l1-12m2 31l14-8m-6 53l8-24 10-10m-3 73l8-20 1-33 2-16m14 52l3-28-3-19m14 49l7-16-2-23m17 44l-1-31m12 32l3-17m-64-74l-22 4m65-1l-18 2-19 4-17 14m51-5l-21-1-19 14m64-1l-13-4-23 4-16 6m45 4l-13 10-11-4m32 1l-19 8m31 18l-11 2m-93 15l-8 2m38 7l-22 6m69-9l-18 5-27 11m90-26l-16 2-16 17-19 9-22 4m-55-17l-2-9m18 35l-1-21m43-702l11-8m-23 46l12-17 14-14m-27 58l10-19 11-5 15-10m-51 91l18-24 15-22 9-30 12-1m-23 63l14-12 10-17 9-26m-37 91l11-14 15-14 12-17 10-23m-46 90l15-18 13-12 12-18 13-23m-30 72l12-16 11-17 12-35m-40 104l15-27 12-13 10-19 10-15m-41 104l11-22 13-20 14-18 11-21m-46 121l8-18 12-28 16-15 11-21 7-30m-27 90l10-17 13-8 10-19 7-25m-34 120l10-40 10-20 11-10 15-19m-31 84l6-18 13-26 9-13 12-15m-27 96l5-29 8-17 10-18 14-22m-33 113l7-14 7-22 7-22 4-22 12-25m-8 71l0-18 6-19 10-16m-15 121l8-18 6-22-2-34 4-11 7-17m-9 113l6-14 7-16 1-41 0-11 4-13m1 96l6-19 0-25 2-31 4-13m3 101l5-33 1-20 0-24 1-19m13 68l1-31 3-15m11 72l3-13-5-27 4-23m15 43l-4-19m15 28l-2-18m14 19l1-12m-228-387l-8-4m28 29l-25-15m74 37l-25-3-23-10-17-4m89 38l-24-14-21 3-21-9-19 3m115 37l-20-4-21 1-22-9-21-10-22-9m72 42l-23-7-21-10-19-6m122 46l-24-6-24-4-23-5-22-5-22-9m116 45l-21-5-24 1-22-12-23-6-19-13m117 48l-19-5-24 4-26-2-23-13-19-4m115 27l-19 0-18 2-27 3-24-8-21-4m93 18l-18-2-22 2-20 1-19-5m115 23l-19-1-21-3-19 6-22 1-26-16m116 23l-22 6-17 4-19-7-22 11-24-1m74 16l-12-4-15-8-16 5-21 7m88-2l-19 12-17-7-20-8-22 16m66 12l-18 3-18-7-25 0m110 2l-19 1-15 8-16 4-17 6-16-2-19-1m72 6l-22 8-21 3-21 3m112-28l-24 8-20 19-19 6-19-2-20 15m72-20l-20 21-19 1-19 7m81-21l-20 11-16 16-18-1-18-1m63-1l-15 11-14 6-15 9m49-7l-19 10-17 6m42 7l-19 2-16 8m28 0l-14 14m23 6l-6 2m-103-385l-10-4m45 27l-21-8-18 0m91 35l-20-7-22-10-20-1-21-6m110 49l-19 1-22-10-23-19-17-3-17-1m120 69l-23-23-19 10-28-13-23-15-18-8m119 68l-19-16-18-1-17-7-22-6-20-14-16-1m110 62l-15-6-19-12-16-5-20-13-19-5-18-11m95 79l-20-22-18-18-19-8-15-2-14 1m85 64l-18-11-19-4-16-29-17-8-14 3m68 49l-21 0-15-8-14-9-16-17m56 60l-15-12-13-10-13-10-13-7m44 61l-18-8-14-27-14-12m50 67l-14-12-14-12-14-16-12-4m49 57l-17 0-10-10-12-15-12-11m28 47l-11-6-11-17-13-1m17 29l-11-8-11-10m11 26l-15-11m17 38l-20-21m5 29l-8-8m-36-325l7-3m-18 49l9-18 12-19m-33 81l13-17 10-20 11-11 10-12m-40 78l16-18 11-18 15-12 12-12m-32 57l15-9 13-11 11-18m-37 61l18-12 15-16 11-11m-47 60l17-4 17-9 8-19 9-19m-47 61l22-7 17-8 14-22m-71 79l15-16 17-21 15-8 15 3 12-14m-88 76l21-10 18-19 17-14 18-17 16-4m-58 57l15-13 14 1 16-8 15-16m-46 34l15 2 15 1 14-21m-46 35l16 2 13-1 13-18m-72 52l19-9 21-10 15 1 15-9m-67 40l22-11 23-8 17-2m-55 33l16 5 16-13 17-8m-26 29l21-17m-27 29l24-9m-12 17l9-3m82-330l-8-8m35 33l-28 2m82 10l-22 2-27 1-25-7m76 22l-27 5-34-8m88 36l-26-22-25 7-25-6m91 38l-31-14-24-8-24 8m77 24l-22-6-22-9-20 10m72 10l-24 11-20-3-20 2m78 31l-27-5-25-14-23-2m67 31l-20-1-19-1-21-8m56 21l-25-1-24-7m64 28l-24 1-31-16m64 34l-26-14-23 10m51 20l-24-13-21 1m21 22l-16-6m28 27l-23 0m15 17l-10-2m-145-228l5-16 8-18m-3 36l14-23m-11 81l4-28 8-19 14-15m-25 84l11-17 6-27 5-22 12-7m-10 48l9-20 14-2m-20 56l13-10 10-16 10-11m-39 81l11-23 10-18 13-18 12-4m-33 70l10-33 13-21 15-2m-36 73l11-6 8-33 10-10 12-10m-33 78l16-24 11-27 16-5m-35 67l16-30 12-18 16-7m-17 49l15-23 14-4m-29 48l20-19 18-15m-8 26l13-8m-13 40l17-16m12-273l-8 0m38 18l-22 3m66 10l-22-6-17 5-17 4m88 2l-17 9-15 12-22-4-21-15m60 21l-23 3-26-7m88 12l-25 2-24-1-24 9m77 6l-24-1-18 14-21-10m62 4l-19 4-14 13-14 0m59 6l-27-2-24 10m44 1l-25 12m24 11l-16 2m13 11l-6-1m-138-150l3-5m4 44l9-27m1 51l3-17 9-19m2 57l2-36 7-16m1 80l8-18 5-42m1 54l4-13 10-21m-9 53l7-13 9-12 8-15m-7 56l8-25 11-14m-2 46l5-17 9-16m5 26l8-14m1 35l7-25m44-131l-14 0m46 15l-16 6-20-7m54 20l-24 2-24-10m117 62l-20-11-20-12-16 2-20-3-22-4m74 38l-21-9-24-7-23 8m66 52l-23-13-29-17m55 48l-15-5-16-11-18-10m59 57l-17-23-18-8-20-7m27 20l-25-10m32 57l-20-18-18-17m12 43l-16-14m12 32l-13-10m-64-226l9-10m-12 37l10-16 9-10m-22 55l14-20 16-19m-46 75l11-14 13-10 16-16 17-10m-75 100l14-19 13-11 15-17 10-13 12-12 18-23m-63 89l12-10 14-16 13-15 14-2 17-8m-60 54l15-13 18-14 16-5 19-13m-62 70l16-22 17-15 17-8 19-15m-52 48l19-2 22-14 18-8m-63 45l20-12 26-10 20-6m-50 32l24 6 25-20m-47 40l22-2 21-27m-31 39l27-7m-10 16l9 5"/><linearGradient id="I" gradientUnits="userSpaceOnUse" x1="700" y1="60" x2="160" y2="480"><stop stop-color="#42546f"/><stop offset=".5" stop-color="#546d99"/><stop offset="1" stop-color="#76a0d2"/></linearGradient>
<radialGradient id="J"><stop stop-color="#5f71a2" stop-opacity=".36"/><stop offset=".45" stop-color="#50628f" stop-opacity=".18"/><stop offset="1" stop-color="#465884" stop-opacity="0"/></radialGradient>
<radialGradient id="m"><stop stop-color="#b4c8ea" stop-opacity=".5"/><stop offset=".45" stop-color="#a9bfe4" stop-opacity=".32"/><stop offset="1" stop-color="#9fb6de" stop-opacity="0"/></radialGradient>
<pattern id="j0" patternUnits="userSpaceOnUse" width="620" height="700" patternTransform="skewX(-7.165)"><g stroke="#a3b6d6" stroke-linecap="round"><path stroke-width="1.6" stroke-opacity=".42" d="M309 23h0m124 15h0m131 0h0m-469 17h0m297 46h0m-73 15h0m-58 19h0m-82 12h0m202 16h0m166 2h0m-41 4h0m-67 7h0m-403 15h0m436 2h0m-206 13h0m-171 2h0m424 25h0m-288 2h0m225 0h0m-92 10h0m219 33h0m-36 1h0m-401 4h0m-98 2h0m426 9h0m-248 3h0m336 23h0m-138 8h0m-76 28h0m-272 3h0m317 2h0m-187 11h0m246 1h0m129 17h0m-273 0h0m-178 5h0m269 9h0m-116 11h0m-65 20h0m206 10h0m111 0h0m-185 31h0m222 6h0m-259 0h0m-232 0h0m151 14h0m202 4h0m-280 9h0m50 17h0m-172 13h0m540 26h0m-503 8h0m479 30h0m-156 8h0m60 3h0m41 0h0m-261 12h0m-219 4h0m552 6h0m-480 9h0m327 2h0m-295 31h0"/>
<path stroke-width="2.3" stroke-opacity=".42" d="M466 18h0m129 0h0m-476 76h0m-96 1h0m276 36h0m-261 30h0m142 4h0m289 89h0m-223 38h0m163 8h0m-258 19h0m197 36h0m63 10h0m-226 14h0m287 42h0m92 56h0m-438 29h0m-79 35h0m371 1h0m-323 106h0m383 14h0m-103 0h0"/></g>
</pattern>
<pattern id="j1" patternUnits="userSpaceOnUse" width="760" height="820" patternTransform="skewX(-9.009)"><g stroke="#b4c6e4" stroke-linecap="round"><path stroke-width="3" stroke-opacity=".42" d="M130 64h0m184 11h0m293 10h0m-220 15h0m-87 54h0m148 36h0m-291 5h0m507 27h0m-350 36h0m-49 76h0m257 22h0m-99 38h0m-90 5h0m330 63h0m-160 7h0m-343 25h0m97 66h0m174 32h0m160 34h0m140 31h0m-399 44h0m-71 23h0m293 1h0m-376 33h0m549 42h0m-85 10h0"/>
<path stroke-width="4.2" stroke-opacity=".38" d="M476 13h0m-174 5h0m365 77h0m-536 79h0m486 311h0m103 89h0m-468 12h0m275 150h0m-293 19h0"/></g>
</pattern>
<pattern id="j2" patternUnits="userSpaceOnUse" width="1580" height="900" patternTransform="skewX(-11.921)"><g fill="url(#m)"><circle cx="286" cy="174" r="8.94"/>
<circle cx="550" cy="209" r="9.66"/>
<circle cx="814" cy="72" r="6.22"/>
<circle cx="1126" cy="100" r="8.90"/>
<circle cx="1345" cy="100" r="9.1"/>
<circle cx="206" cy="521" r="7.19"/>
<circle cx="582" cy="347" r="9.45"/>
<circle cx="767" cy="516" r="9.29"/>
<circle cx="1173" cy="359" r="10.5"/>
<circle cx="1406" cy="523" r="8.12"/>
<circle cx="264" cy="801" r="9.63"/>
<circle cx="582" cy="817" r="6.95"/>
<circle cx="844" cy="656" r="6.62"/>
<circle cx="1209" cy="839" r="6.28"/>
<circle cx="1302" cy="681" r="10.7"/></g>
</pattern>
<g id="gA"><g class="y"><path fill="url(#n)" d="M0-1500H1512V626H0z"/><g fill="url(#a0s)"><ellipse transform="skewY(50)" opacity=".95" cx="1394" cy="-1480" rx="63" ry="459"/>
<ellipse transform="skewY(-5)" opacity=".65" cx="541" cy="434" rx="414" ry="58"/>
<ellipse transform="skewY(9)" opacity=".82" cx="1291" cy="190" rx="490" ry="80"/>
<ellipse transform="skewY(-15)" opacity=".95" cx="1330" cy="674" rx="89" ry="21"/>
<ellipse opacity=".89" cx="213" cy="439" rx="511" ry="56"/>
<ellipse transform="skewY(50)" opacity=".77" cx="238" cy="-198" rx="77" ry="763"/>
<ellipse transform="skewY(-50)" opacity=".95" cx="797" cy="999" rx="63" ry="775"/>
<ellipse transform="skewY(0)" opacity=".95" cx="64" cy="92" rx="186" ry="246"/>
<ellipse transform="skewY(4)" opacity=".74" cx="704" cy="353" rx="184" ry="56"/>
<ellipse opacity=".95" cx="413" cy="377" rx="148" ry="39"/>
<ellipse transform="skewY(2)" opacity=".71" cx="1094" cy="392" rx="405" ry="63"/>
<ellipse transform="skewY(-14)" opacity=".95" cx="844" cy="644" rx="42" ry="58"/>
<ellipse transform="skewY(17)" opacity=".95" cx="740" cy="-190" rx="117" ry="385"/>
<ellipse transform="skewY(23)" opacity=".95" cx="369" cy="-154" rx="382" ry="168"/>
<ellipse transform="skewY(10)" opacity=".95" cx="1486" cy="126" rx="99" ry="33"/>
<ellipse transform="skewY(-6)" opacity=".38" cx="955" cy="475" rx="62" ry="132"/>
<ellipse transform="skewY(50)" opacity=".95" cx="898" cy="-1234" rx="34" ry="771"/>
<ellipse transform="skewY(-2)" opacity=".42" cx="394" cy="160" rx="317" ry="171"/></g>
<g fill="url(#a0r)"><ellipse transform="skewY(-40)" opacity=".83" cx="58" cy="-61" rx="128" ry="578"/>
<ellipse transform="skewY(-9)" opacity=".64" cx="1066" cy="-130" rx="102" ry="757"/>
<ellipse transform="skewY(-8)" opacity=".95" cx="182" cy="274" rx="150" ry="202"/>
<ellipse transform="skewY(50)" opacity=".59" cx="134" cy="-9" rx="24" ry="136"/></g>
<g fill="url(#a1s)"><ellipse transform="skewY(8)" opacity=".05" cx="310" cy="248" rx="817" ry="587"/></g>
<g fill="url(#a1r)"><ellipse opacity=".29" cx="280" cy="319" rx="31" ry="91"/></g>
<g fill="url(#a2s)"><ellipse transform="skewY(-6)" opacity=".47" cx="1318" cy="431" rx="118" ry="129"/>
<ellipse opacity=".11" cx="1023" cy="282" rx="337" ry="179"/>
<ellipse transform="skewY(-26)" opacity=".89" cx="1662" cy="1086" rx="237" ry="89"/>
<ellipse transform="skewY(4)" opacity=".11" cx="1531" cy="426" rx="816" ry="176"/></g>
<g fill="url(#a2r)"><ellipse transform="skewY(8)" opacity=".13" cx="1144" cy="187" rx="57" ry="71"/>
<ellipse transform="skewY(-5)" opacity=".1" cx="347" cy="337" rx="134" ry="76"/>
<ellipse transform="skewY(21)" opacity=".31" cx="445" cy="198" rx="42" ry="87"/></g>
<g fill="url(#a3r)"><ellipse transform="skewY(10)" opacity=".14" cx="1336" cy="96" rx="153" ry="45"/>
<ellipse transform="skewY(-9)" opacity=".58" cx="2239" cy="493" rx="1243" ry="43"/>
<ellipse opacity=".15" cx="201" cy="382" rx="193" ry="51"/>
<ellipse transform="skewY(9)" opacity=".06" cx="1147" cy="190" rx="137" ry="57"/></g>
<g fill="url(#a4s)"><ellipse transform="skewY(50)" opacity=".09" cx="280" cy="-79" rx="31" ry="209"/>
<ellipse transform="skewY(-7)" opacity=".05" cx="600" cy="256" rx="65" ry="244"/>
<ellipse transform="skewY(12)" opacity=".03" cx="685" cy="39" rx="72" ry="137"/></g>
<g fill="url(#a4r)"><ellipse transform="skewY(-5)" opacity=".12" cx="1329" cy="138" rx="103" ry="303"/></g>
<g fill="url(#a5s)"><ellipse transform="skewY(-17)" opacity=".51" cx="1300" cy="625" rx="103" ry="130"/>
<ellipse transform="skewY(7)" opacity=".2" cx="999" cy="14" rx="559" ry="240"/>
<ellipse transform="skewY(20)" opacity=".74" cx="793" cy="157" rx="145" ry="93"/>
<ellipse transform="skewY(-17)" opacity=".95" cx="1328" cy="735" rx="73" ry="34"/>
<ellipse transform="skewY(30)" opacity=".67" cx="201" cy="217" rx="147" ry="157"/>
<ellipse opacity=".29" cx="954" cy="316" rx="250" ry="33"/>
<ellipse transform="skewY(9)" opacity=".95" cx="237" cy="393" rx="45" ry="22"/>
<ellipse transform="skewY(49)" opacity=".49" cx="86" cy="202" rx="57" ry="153"/>
<ellipse opacity=".62" cx="1464" cy="407" rx="23" ry="42"/>
<ellipse transform="skewY(10)" opacity=".41" cx="131" cy="348" rx="190" ry="46"/>
<ellipse transform="skewY(50)" opacity=".37" cx="442" cy="-31" rx="27" ry="443"/></g>
<g fill="url(#a5r)"><ellipse transform="skewY(-30)" opacity=".16" cx="1492" cy="562" rx="167" ry="467"/>
<ellipse opacity=".43" cx="799" cy="257" rx="90" ry="158"/>
<ellipse opacity=".55" cx="692" cy="259" rx="44" ry="87"/>
<ellipse transform="skewY(-50)" opacity=".47" cx="1230" cy="1603" rx="61" ry="321"/>
<ellipse transform="skewY(36)" opacity=".51" cx="1411" cy="-712" rx="26" ry="92"/>
<ellipse transform="skewY(-38)" opacity=".95" cx="1777" cy="1486" rx="556" ry="85"/>
<ellipse transform="skewY(-14)" opacity=".2" cx="508" cy="226" rx="63" ry="246"/>
<ellipse transform="skewY(50)" opacity=".27" cx="1394" cy="-1480" rx="23" ry="243"/></g>
<g fill="url(#a6r)"><ellipse transform="skewY(-50)" opacity=".11" cx="1335" cy="1735" rx="52" ry="246"/>
<ellipse transform="skewY(-21)" opacity=".23" cx="1472" cy="706" rx="135" ry="150"/>
<ellipse transform="skewY(-42)" opacity=".06" cx="620" cy="767" rx="112" ry="273"/>
<ellipse transform="skewY(18)" opacity=".04" cx="862" cy="-110" rx="34" ry="208"/>
<ellipse transform="skewY(50)" opacity=".12" cx="-36" cy="178" rx="94" ry="224"/>
<ellipse transform="skewY(50)" opacity=".12" cx="389" cy="141" rx="30" ry="931"/></g>
</g>
<path fill="url(#l)" d="M0 495l2 8 3-7 2 2 1-3 1 2 2-10 2 16 2-6 3 6 1-1 2-10 1 0 1 9 1 0 1-10 2 10 2-9 1 2 1-2 1 8 2 1 2-4 1 4 1 0 1-4 1 0 1 5 1-1 1 1 3-12 2 16 1 0 2-10 3 6 1-6 3 9 4-7 2 2 1 5 2-3 1 3 2-9 3 12 3-5 1 2 2-14 2 17 2-10 2 9 2-6 1 4 2-3 2 3 2-3 3 9 2-10 1 2 1-2 1 4 1-4 2 8 2-12 1 6 1-2 2 7 1-8 1 1 1 10 1-10 1 7 1 1 1-9 2 8 1-2 1 2 2-8 6-2 5-5 3-1 1 2 4-1 5-4 3 0 6-5 2 0 5-3 8 0 6-3 2 1 3-3 1 1 3-5 3 2 4-1 3-12 1 0 3 5 8 4 3 0 6-4 2 0 2 4 4 0 3-2 6 0 3-7 8-1 3-4 1 0 1 3 4 0 4-4 5-1 6-5 2 1 2-1 4 2 3-1 2-2 1-6 3-3 2-5 7-8 3-17 7-7 2 7 2-4 4-4 1-3 7-7 7-10 9-4 7 0 1-1 2 0 2 2 3-1 6 1 1 3 9-5 4 0 1 1 3-2 2 1 4-10 1 11 2 5 3-1 3-3 6 1 4 3 2-2 2 0 6-6 5-9 2 1 4 3 2 18 4 3 2-1 4 1 2-9 7 6 3-1 1-1 2-14 5 1 3-5 3 10 5 5 5 8 4 1 3-3 4 3 2 0 2-6 2-2 3 7 1 12 1 2 2-1 4 7 7-1 2 2 5 0 5 3 2 0 3-4 2 3 12 1 5 6 8 1 3 3 4 1 1 2 6 2 9 6 2-1 3 1 7-2 4-5 1-4 5 2 3-1 14 1 7 4 8 1 15 7 3 5 6-1 6 4 6 0 1 5 2 2 2 0 18 10 10 2 4 4 8 1 9 3 4 3 5 0 6 4 5 0 2 7 9 9 2-10 7-4 5 3 9-1 11 4 4-6 1 1 1-1 4 1 6 0 1-1 3 2 8 0 2-2 2-6 9 4 8 0 2-4 1 0 3 4 2 0 6-3 5 0 1 1 4-3 4 0 1-1 2 0 2 3 8-1 4-4 4 0 6 2 12-1 2 2 7-1 2 6 15-1 12-7 1 1 11 0 1 1 14 1 1 1 3 0 1-2 5 2 4 0 3-4 3 0 5 3 6-1 1 1 9 1 1 2 4-2 4 1 10-5 3 4 3 1 12-2 5 4 8 1 3 8 7 1 2-3 3-1 2-5 13 0 6-4 3 1 8-2 5 2 8-1 8-6 2-9 3-3 3 0 8-3 5 1 2-2 3 0 3-3 3-1 4 0 6 3 7-5 4-7 2 2 2 0 2 3 4-2 5 1 9-3 1 1 1-5 2-2 5-1 3-4 4 0 3 3 4-3 3-1 4 1 5-4 7-1 8 5 5-1 3 2 1-1 4 1 2-4 2 3 5 2 3-13 3 6 2 2 1-1 1 1 3 9 1 1 5 0 1-1 2 1 3 3 3 7 8 1 2-2 3 3 11-1 3 8 4-2 3 0 3 3 3 1 6-1 4-2 3 2 4-3 9 0 5-3 2 0 2-2 3-11 1 1 4-1 3 7 2-2 2 1 3-3 9-1 5-2 4 2 3 0 2 2 8 3 4 4 3 1 3 3 2 0 4 6 4 2 2 3 8 5 3 4 4 2 8-1 3 2 5-1 3 2 10-1 3 1 5 5 7 3 3 3 5 0 0 143-1512 0z"/>
<path fill="url(#p)" d="M0 616H1512V770H0z"/><g fill="#232e3e" fill-opacity=".34"><path d="M328 627q-109 2-123 5t-13 5-50 6-42 5 43-3q35-3 54-3t25 1-39 7-34 5q10 1 53-4t46-6-3-1-5-2 25-5q25-5 53-5t18 3-35 6q-27 4-30 6t-27 7-51 9-29 5 2 1 28-3q23-4 32-4t82-9 109-9 37 0-3-3 5-4q11-2 12-2t-2-2 2-4 3-3q-4-1-19-1t-124 2zM741 628q-18 2-11 3t9 3 22 3 15 3-6 3 1 2 21 2 28-2 18-3 28 1 25 6 17 7 25 1 14-2-6-3 1-3q5-2 63 3t60 2-7-7 15-3 36-1 3-3q-10-2-28-2t-74-5q-57-7-153-7t-116 2zM1237 627q-7 1-4 2t117 9 128 8 9-2q-7-1-5-2t-27-5 13-1 42 0q1-1 0-4t-25-4q-26-1-133-1t-115 0zM526 633q-23 2-29 1t-22 4-11 8 10 0q7-2 34-3t33-4 18-4 1-3q-11 0-34 1zM850 632q26 0 38 2t28 4 7 3-22 2-27-2-20-4q-7-3-19-4t15-1zM540 645q-10 2-4 4t0 4 5 2 11 3 4 3 22-1 51-2 54-6 19-6-12-1-27 2-49 5-36 4-11 0 9-5 15-5-5-2-20-1-26 2zM1220 646q-1 0 4 1t21 2 41 5 68 6q42 3 54 2t-21-5-47-4-42-4-52-4-26 1zM1455 672q8 2 32 5t23 0-32-5-23 0zM55 678q-54 7-54 10t32 2 0 3-32 18 29 11 55-11 24-8q-3-2-14-3t-8-5q5-3 47-9t51-9-34-4-96 5zM1116 675q-43 3-30 7t26 7 19 6 2 3-8 3 4 6 8 4-5 5q-5 2-16 3t-11 1 0 2q2 1-5 3t-33 5q-27 1-49-4t-23-6 0-5-3-7-19-4-30 0q-17 2-25 0t-14 1-12 2-24 5-64 5-80 5-43 7q-7 2-8 4t-2 3 4 2 24 4 25 0 14-2q8-1 10 0t0 4q-1 2 4 3t97 1 170-4 162-2 115-1 90-11 92-9 32-1q0-2-15-5t-82-9-133-7-72 2-24-1-22-5-4-4 41-1q40 1 45 0t-8-6-45-8-75-1zM451 701q-40 3-43 5t0 3 6 3-2 5q-4 2-6 6t5 3 15 1 43 1 57-6 26-7 5-4-6-3-17-5-26-4-57 2zM1313 707q8 1 10 2t-2 2 3 3 27 6q22 3 8 4t-34-4-22-6 1-3 2-3 7-1zM250 743q-33 1-33 2t67 1 67-1-34-2-67 0z"/>
<path d="M391 627q-54 1-46 3t-1 4-4 4-30 4q-33 4-34 6t-14 4-20 4 67-6 103-8 30 0-1-2 5-3 7-2 0-2 6-3-4-4q-10 0-64 1zM825 628q-17 1-39 0t-37 1-10 3q5 3 30 4t25 2-9 4-2 3 15 1 18-3 24-3 10-2-22-4-10-3 33-1 39 3q12 2 29 3t17 4q2 2 5 4t50 5 57 4 1-4-9-6 16-1-43-8q-60-6-115-7t-73 1zM1242 628q-4 1 25 4t75 4q44 1 69 4t37 4 16-2-54-6-62-4 3-2-6-2-55-1-48 1zM244 629q-30 2-28 3t-11 5q-12 3 6 3t48-5 42-5 15 0q2-1-4-2t-22 0-46 1zM1396 630q23 2 69 4t45-1-2-2q-3 0-69-2t-43 1zM518 636q-23 1-35 3t16 2 34-1 9-3 1-2-25 1zM896 648q2 4 5 5t13 2 14-1q2-3 1-4t-6-4q-6-2-18-1t-9 3zM642 651q-41 5-14 5t47-3 21-6q0-1-7-1t-47 5zM1131 676q-21 2-12 5t-3 3 2 4q14 2 21 5t9 3-1-2q-1-2-9-4t-8-4 49 0 40-2-38-7-50-1zM85 676q-15 2-13 4t-7 1-31 1-2 4q19 0 40-1t24 0 13 2q11-1 33-4t25-5-32-2-50 0zM5 699q-4 1-4 4t0 11q0 6 4 7t26-2 41-7q18-6 12-8t-41-4-38-1zM482 704q-10 2-21 1t-22 0-13 3 2 4 10 1 9 1 12 0 13-2 1 5q-4 4 0 6t20 0 24-3 12-5-4-8-20-5-23 2zM1347 704q-1 2-6 2t-2 2 0 4q-5 1 11 4t35 3 16-3 1-2q4-1 28 2t28 1-4-4-57-7-50-2zM1157 704q-4 2-3 4t-1 3-14 6-13 7-15 5-28 2-25 2-39-4-31-8 1-3 3-4-2-4q-3-2-9-2t-23 2-33 0q-18-2-35 1t-29 5q-11 4-28 5t-29 4-16 3-5-2-13-3-14 0-35 5-30 6 14 3 20-4 13-4 11 6q9 5 7 8t3 3q3 1 79 1t82-1 3-1q-2-2 2-3t13 0 14 2 74-2 155-2 115-1 59-7-3-5q-32-1-64-6t-39-7-6-3q-1-2-3-3t-8 1-39-2-36-3z"/></g>
<path fill="url(#w)" d="M0 498H1512V582H0z"/>
<path fill="#233246" d="M343 443q-2 2-6 6t-5 8-4 6-2 5q0 1 4 1t12-4 8-12-2-9-5-1z"/>
<path fill="#1e2d41" d="M460 451q-2 4-5 5t-8 5q-3 4-5 9t-7 9-5 6 2 2 4-1 9-5 11-14 6-13 2-4-1-2-3 3zM463 466q-2 2 0 6t4 3q3 1 6-1t4-2q0-2-2-4t-4-4-4-1-4 3z"/>
<path fill="#1e2d3c" d="M346 428q-2 3 0 6t7 4 6 3 4 2 4-1 3-6-3-6q-4 1-7-2t-7-3-7 3z"/>
<path fill="#192837" d="M363 395q-1 2-4 9t-2 9 3 3 4 0 4-3 2-10-3-8-4 0zM634 449q-12 4-11 6t8 4q5 2 14 4t13 0q5 0 7-2t1-2q-1-2-5-6t-9-7q-5-1-18 3z"/>
<path fill="#142332" d="M500 422q-2 1-4 4t0 6 4 3 8-3 8-1 3 2 1-1-1-4-7-5-8-2-4 1zM424 411q-3 6-2 8t4 1 6-4 7-6 2-3q-1-1-7-2t-10 6z"/>
<path fill="#19283c" d="M284 441q-4 6-9 8t-4 4 4 2 4 3q1 1 1 4t-3 4-1 3q0 1 1 1t4-4 4-9 7-6 4-7q-1-8-3-9t-3 0-6 6z"/>
<path fill="#142337" d="M455 376q-2 5-4 8t-2 5 1 2 5 0 5-1 1-9-1-9-2-1-3 5z"/>
<path fill="#19283c" d="M449 463q-5 5-6 10t3 0 5-6 3-4 0-4-5 4z"/>
<path fill="#1e283c" d="M340 449q-3 6-3 8t-1 3q-2 2-5 4t-4 2 4 0 7-5 5-4q1 0 1 2t2 2 2-2-2-3-1-5q3-3 1-6t-6 4z"/>
<path fill="#192837" d="M353 429q-3 3-2 5t4 1 4-4 0-4-2 0q-2 0-4 2z"/>
<path fill="#142332" d="M360 409q-2 2-1 4t4 0 2-3-2-3-3 2z"/>
<path fill="#28374b" d="M304 459q-4 4-9 3t-6 2-1 7-3 9-10 9q-6 6-6 8t8 1 12 2 7 2q3 1 13 0t12-3 8 0 10-1q6-2 6-4t-4-6-8-3q-3-1-4-5t-8-1-10 1q-5-1-6 0t-2 4-3 2-1-6 7-13 6-10-2-1-6 3z"/>
<path fill="#23374b" d="M430 427q-2 2-1 6t1 6 4 4 8 1 8 1q2 2 5-1t7-4 6-5 1-4-11 0-17-3q-9-3-11-1zM323 395q-8 9-8 13t2 7 9 6 5 7-7 8q-4 2-6 5t0 5 6-4 10-10 9-11q4-6 3-10t-10-2-12 2q-1-1-1-2t4-3q2-1 4-9t1-10-1-1q-1 0-8 9zM358 384q-5 6-7 10t0 6q0 3 2 2t5-6 6-8q5-3 5-6t-2-3-9 5zM387 400q-4 2-3 5t3 3 8 1 6-2-2-5q-3-4-6-4t-6 2z"/>
<path fill="#233246" d="M300 409q-1 3 0 7t4 3 2-4q1-3 0-5t-3-3-3 2z"/>
<path fill="#283c50" d="M368 418q-7 4-7 5t2 2 3 1 7-5 5-5q0-1-1-1t-9 3z"/>
<path fill="#283c55" d="M314 486q-10 6-14 8t-7 3q-2 2 0 3t4-1 2 0 4 0q2-2 4-2t9-6 9-8 0-4q-1 0-11 7z"/>
<path fill="#283c50" d="M338 411q-6 1-11 4t-4 4 5-1 7-1 5 1 4-1 1-3q0-3-1-4t-6 1z"/>
<path fill="#192337" d="M1196 443q-5 2-14 3t-15 5-5 5 6-2 13-3 14 1 11 3 14 1 13-5 3-4q0-2-11-4t-17-2q-8 0-12 2zM1286 445q0 2 4 4t4 5q2 4 3 5t9 1q6 0 8-1t-10-8-16-7-2 1z"/>
<path fill="#1e2d41" d="M1448 481q-2 1-1 3t8 3 11 6 8 4q2 0 4-1t-3-5-11-8-11-3-5 1zM1289 495q-4 4-3 5t4 1 11 1q6 1 8 1t1-3-5-5-8-3-8 3z"/>
<path fill="#233246" d="M1426 493q-2 4-5 4t-3 2 12 1 13-1q3-1 2-2t-1-3q-2-2-9-3t-9 2z"/>
<path fill="#192837" d="M1219 488q-2 3 2 6t8 3 11-1 3-4-12-5-12 1z"/>
<path fill="#141e2d" d="M1203 446q-2 1 1 4t9 2 2-4-7-3-5 1z"/>
<path fill="#283750" d="M1315 464q-6 3-4 6t7 4 5 1q2 2-2 7t-7 7-2 3 8 4 11 2 11 0 12-3 5-5-5-6-7-9-2-5q-2-1-5 0t-7 1-5-2-3-4-2-3q-2 0-8 2z"/>
<path fill="#233246" d="M1270 453q-7 2-8 4t0 4 9 3 14 5 11 4 5-2-1-3-12-9-18-6z"/>
<path fill="#23324b" d="M1392 443q-7 2-10 1t-1 3 2 5-2 2-4 3-6 1-7 0 0 3 7 0 14 1 11 1 2-4-3-5-3-5 3-2 5 3 5 2 2-6-5-5-10 2z"/><g fill="none" stroke-width="1.1" stroke-linejoin="round"><use href="#k" stroke="#6f8dbd" stroke-opacity=".2" transform="translate(-1-1.5)"/>
<use href="#k" stroke="#0b1320" stroke-opacity=".72"/></g>
<path fill="url(#s)" d="M0 743l76 1 1 1 17 0 1 1 186 0 1-1 81 1 1 1 9 0 1 1 22 0 1 1 6 0 1 1 18 0 1 1 6 0 1 1 12 0 1 1 12 0 1 1 12 0 1 1 12 0 1 1 16 0 1 1 10 0 1 1 90 0 1-1 10 0 1-1 17 0 1-1 15 0 1-1 14 0 1-1 14 0 1-1 15 0 1-1 8 0 1-1 28 0 1-1 33-1 1-1 132 0 1 1 46 0 1-1 13 0 1-1 12 0 1-1 20 1 1-1 20-1 1-1 8 0 1 1 1-1 20 0 1-1 12 0 1-1 37 0 1-1 83 1 1 1 20 0 1 1 67 0 1-1 27-1 1-1 12 0 1-1 18-1 1-1 7 0 6-2 10 0 6-2 8 0 6-2 9 0 1-1 10-1 1-1 10 0 5-2 11 0 5-2 14 0 1-1 6 0 1-1 14 0 1-1 52 0 0 228-1512 0z"/>
<path fill="url(#u)" d="M0 940H1512V1200H0z"/>
<path fill="url(#t)" opacity=".62" d="M0 944H1512V1200H0z"/><g fill="url(#b0s)"><ellipse opacity=".36" cx="348" cy="750" rx="1610" ry="36"/>
<ellipse opacity=".6" cx="134" cy="529" rx="478" ry="86"/>
<ellipse opacity=".91" cx="1375" cy="925" rx="128" ry="58"/>
<ellipse opacity=".58" cx="245" cy="771" rx="67" ry="160"/>
<ellipse opacity=".95" cx="432" cy="656" rx="70" ry="17"/>
<ellipse opacity=".7" cx="1285" cy="712" rx="69" ry="19"/>
<ellipse opacity=".21" cx="921" cy="493" rx="575" ry="62"/>
<ellipse opacity=".61" cx="475" cy="412" rx="78" ry="37"/>
<ellipse opacity=".93" cx="229" cy="917" rx="86" ry="61"/></g>
<g fill="url(#b1s)"><ellipse opacity=".17" cx="1349" cy="733" rx="165" ry="126"/>
<ellipse opacity=".82" cx="373" cy="905" rx="242" ry="73"/>
<ellipse opacity=".17" cx="384" cy="474" rx="178" ry="97"/>
<ellipse opacity=".29" cx="1328" cy="858" rx="157" ry="72"/>
<ellipse opacity=".04" cx="1148" cy="704" rx="92" ry="101"/>
<ellipse opacity=".23" cx="505" cy="709" rx="103" ry="28"/>
<ellipse opacity=".11" cx="304" cy="652" rx="71" ry="9"/>
<ellipse opacity=".25" cx="1384" cy="658" rx="87" ry="8"/></g>
<g fill="url(#b2s)"><ellipse opacity=".65" cx="1496" cy="893" rx="259" ry="160"/>
<ellipse opacity=".44" cx="1404" cy="509" rx="282" ry="60"/>
<ellipse opacity=".15" cx="855" cy="757" rx="296" ry="86"/>
<ellipse opacity=".53" cx="1474" cy="748" rx="139" ry="27"/>
<ellipse opacity=".54" cx="1441" cy="811" rx="131" ry="18"/></g>
<g fill="url(#b3s)"><ellipse opacity=".09" cx="522" cy="702" rx="262" ry="90"/></g>
<g fill="url(#b4s)"><ellipse opacity=".18" cx="364" cy="790" rx="214" ry="117"/>
<ellipse opacity=".13" cx="442" cy="711" rx="44" ry="35"/>
<ellipse opacity=".23" cx="1495" cy="633" rx="299" ry="18"/>
<ellipse opacity=".21" cx="1486" cy="710" rx="290" ry="13"/>
<ellipse opacity=".29" cx="322" cy="644" rx="57" ry="8"/>
<ellipse opacity=".11" cx="1496" cy="675" rx="83" ry="10"/></g>
<g fill="url(#b5s)"><ellipse opacity=".19" cx="384" cy="711" rx="58" ry="22"/>
<ellipse opacity=".43" cx="1340" cy="688" rx="171" ry="36"/>
<ellipse opacity=".78" cx="1483" cy="626" rx="229" ry="17"/>
<ellipse opacity=".48" cx="579" cy="704" rx="264" ry="47"/>
<ellipse opacity=".21" cx="997" cy="683" rx="173" ry="22"/>
<ellipse opacity=".16" cx="1214" cy="872" rx="321" ry="125"/>
<ellipse opacity=".6" cx="426" cy="900" rx="296" ry="86"/>
<ellipse opacity=".52" cx="1472" cy="705" rx="116" ry="8"/>
<ellipse opacity=".19" cx="1066" cy="716" rx="69" ry="31"/>
<ellipse opacity=".32" cx="48" cy="731" rx="48" ry="19"/>
<ellipse opacity=".21" cx="871" cy="785" rx="574" ry="45"/>
<ellipse opacity=".75" cx="307" cy="638" rx="81" ry="18"/></g>
<g fill="url(#b6s)"><ellipse opacity=".44" cx="225" cy="690" rx="60" ry="46"/></g>
<g fill="url(#b7s)"><ellipse opacity=".1" cx="120" cy="695" rx="134" ry="28"/>
<ellipse opacity=".12" cx="782" cy="658" rx="103" ry="40"/>
<ellipse opacity=".15" cx="287" cy="713" rx="37" ry="44"/>
<ellipse opacity=".12" cx="610" cy="705" rx="81" ry="84"/>
<ellipse opacity=".2" cx="450" cy="674" rx="48" ry="26"/></g>
<g fill="url(#b8s)"><ellipse opacity=".9" cx="-193" cy="885" rx="447" ry="148"/>
<ellipse opacity=".85" cx="1388" cy="853" rx="37" ry="23"/>
<ellipse opacity=".95" cx="1161" cy="665" rx="426" ry="13"/></g>
<g fill="url(#b9s)"><ellipse opacity=".12" cx="1443" cy="604" rx="233" ry="68"/>
<ellipse opacity=".18" cx="372" cy="637" rx="233" ry="19"/>
<ellipse opacity=".05" cx="936" cy="639" rx="284" ry="22"/>
<ellipse opacity=".11" cx="401" cy="601" rx="180" ry="37"/></g>
<path fill="url(#t)" opacity=".62" d="M0 743l76 1 1 1 17 0 1 1 186 0 1-1 81 1 1 1 9 0 1 1 22 0 1 1 6 0 1 1 18 0 1 1 6 0 1 1 12 0 1 1 12 0 1 1 12 0 1 1 12 0 1 1 16 0 1 1 10 0 1 1 90 0 1-1 10 0 1-1 17 0 1-1 15 0 1-1 14 0 1-1 14 0 1-1 15 0 1-1 8 0 1-1 28 0 1-1 33-1 1-1 132 0 1 1 46 0 1-1 13 0 1-1 12 0 1-1 20 1 1-1 20-1 1-1 8 0 1 1 1-1 20 0 1-1 12 0 1-1 37 0 1-1 83 1 1 1 20 0 1 1 67 0 1-1 27-1 1-1 12 0 1-1 18-1 1-1 7 0 6-2 10 0 6-2 8 0 6-2 9 0 1-1 10-1 1-1 10 0 5-2 11 0 5-2 14 0 1-1 6 0 1-1 14 0 1-1 52 0 0 228-1512 0z"/>
<path fill="url(#t)" opacity=".5" d="M248 750l130-4 90 7 40 200H268zM1296 748l224-20V950H1300z"/><g fill-opacity=".08" fill="#1e2b3b" color="#172231" transform="scale(.08)"><use href="#f0" x="99" y="6682"/>
<use href="#f0" x="1889" y="6864"/>
<use href="#f0" x="957" y="6897"/>
<use href="#f0" x="1467" y="7035"/>
<use href="#f0" x="2912" y="7121"/>
<use href="#f0" x="9053" y="7300"/>
<use href="#f0" x="2290" y="7135"/>
<use href="#f0" x="9940" y="7286"/>
<use href="#f0" x="2550" y="7181"/>
<use href="#f0" x="7426" y="7250"/>
<use href="#f0" x="1888" y="7189"/>
<use href="#f0" x="2184" y="7211"/>
<use href="#f0" x="15848" y="7272"/></g>
<g fill-opacity=".08" fill="#202d3e" color="#192433" transform="scale(.107)"><use href="#f0" x="1967" y="5214"/>
<use href="#f0" x="4864" y="5372"/>
<use href="#f0" x="6270" y="5391"/>
<use href="#f0" x="618" y="5289"/>
<use href="#f0" x="5422" y="5364"/>
<use href="#f0" x="9973" y="5373"/>
<use href="#f0" x="4753" y="5365"/>
<use href="#f0" x="765" y="5366"/>
<use href="#f0" x="4092" y="5369"/>
<use href="#f0" x="1735" y="5370"/>
<use href="#f0" x="10784" y="5374"/>
<use href="#f0" x="5378" y="5372"/>
<use href="#f0" x="6398" y="5375"/>
<use href="#f0" x="1482" y="5397"/></g>
<g fill-opacity=".08" fill="#223042" color="#192433" transform="scale(.132)"><use href="#f0" x="6428" y="4356"/>
<use href="#f0" x="10496" y="4355"/>
<use href="#f0" x="5800" y="4342"/>
<use href="#f0" x="9684" y="4346"/>
<use href="#f0" x="10831" y="4349"/>
<use href="#f0" x="9040" y="4350"/>
<use href="#f0" x="5855" y="4359"/>
<use href="#f0" x="593" y="4411"/>
<use href="#f0" x="9858" y="4468"/>
<use href="#f0" x="7380" y="4491"/>
<use href="#f0" x="5932" y="4493"/>
<use href="#f0" x="1322" y="4494"/>
<use href="#f0" x="-56" y="4495"/>
<use href="#f0" x="5059" y="4495"/></g>
<g fill-opacity=".08" fill="#263548" color="#182332" transform="scale(.156)"><use href="#f0" x="3745" y="3654"/>
<use href="#f0" x="253" y="3543"/>
<use href="#f0" x="5981" y="3667"/>
<use href="#f0" x="4800" y="3639"/>
<use href="#f0" x="745" y="3624"/>
<use href="#f0" x="8458" y="3643"/>
<use href="#f0" x="5919" y="3640"/>
<use href="#f0" x="756" y="3641"/>
<use href="#f0" x="2961" y="3642"/>
<use href="#f0" x="5321" y="3643"/>
<use href="#f0" x="8508" y="3650"/>
<use href="#f0" x="7213" y="3660"/>
<use href="#f0" x="8786" y="3712"/>
<use href="#f0" x="9253" y="3757"/></g>
<g fill-opacity=".08" fill="#212d3e" color="#172230" transform="scale(.186)"><use href="#f0" x="3234" y="3019"/>
<use href="#f0" x="5225" y="3032"/>
<use href="#f0" x="6060" y="3034"/>
<use href="#f0" x="2853" y="3015"/>
<use href="#f0" x="678" y="3014"/>
<use href="#f0" x="4595" y="3019"/>
<use href="#f0" x="5248" y="3021"/>
<use href="#f0" x="4815" y="3051"/>
<use href="#f0" x="5418" y="3074"/>
<use href="#f0" x="2358" y="3078"/>
<use href="#f0" x="4335" y="3086"/>
<use href="#f0" x="770" y="3114"/>
<use href="#f0" x="224" y="3125"/>
<use href="#f0" x="6150" y="3128"/></g>
<g fill-opacity=".08" fill="#212f40" color="#16212f" transform="scale(.231)"><use href="#f0" x="2076" y="2387"/>
<use href="#f0" x="898" y="2384"/>
<use href="#f0" x="2707" y="2390"/>
<use href="#f0" x="5767" y="2393"/>
<use href="#f0" x="6350" y="2393"/>
<use href="#f0" x="2620" y="2395"/>
<use href="#f0" x="4099" y="2396"/>
<use href="#f0" x="5010" y="2450"/>
<use href="#f0" x="2540" y="2453"/>
<use href="#f0" x="3928" y="2458"/>
<use href="#f0" x="3606" y="2472"/>
<use href="#f0" x="2662" y="2475"/>
<use href="#f0" x="3915" y="2478"/>
<use href="#f0" x="5359" y="2478"/></g>
<g fill-opacity=".08" fill="#243346" color="#15202e" transform="scale(.305)"><use href="#f0" x="2279" y="1765"/>
<use href="#f0" x="4701" y="1769"/>
<use href="#f0" x="3353" y="1769"/>
<use href="#f0" x="56" y="1770"/>
<use href="#f0" x="4761" y="1783"/>
<use href="#f0" x="3948" y="1791"/>
<use href="#f0" x="740" y="1809"/>
<use href="#f0" x="-15" y="1816"/>
<use href="#f0" x="2226" y="1822"/>
<use href="#f0" x="3404" y="1825"/>
<use href="#f0" x="1518" y="1826"/>
<use href="#f0" x="3928" y="1829"/>
<use href="#f0" x="4335" y="1831"/>
<use href="#f0" x="1703" y="1832"/></g>
</g>
<g id="gB" transform="translate(-1512-945)"><ellipse fill="#27374f" cx="1284" cy="698" rx="84" ry="11"/>
<path fill="#0a121d" fill-opacity=".5" d="M1210 703q74 14 150 0-74 22-150 0z"/><g fill="url(#d0s)"><ellipse opacity=".95" cx="1072" cy="814" rx="230" ry="122"/>
<ellipse opacity=".95" cx="1342" cy="917" rx="230" ry="117"/>
<ellipse opacity=".95" cx="1214" cy="753" rx="230" ry="25"/>
<ellipse opacity=".95" cx="1258" cy="770" rx="230" ry="35"/>
<ellipse opacity=".95" cx="1260" cy="690" rx="86" ry="64"/>
<ellipse opacity=".95" cx="1447" cy="939" rx="230" ry="8"/>
<ellipse opacity=".95" cx="1480" cy="909" rx="230" ry="6"/>
<ellipse opacity=".95" cx="1169" cy="892" rx="230" ry="170"/></g>
<g fill="url(#d1s)"><ellipse opacity=".95" cx="1329" cy="799" rx="230" ry="47"/>
<ellipse opacity=".95" cx="1430" cy="835" rx="213" ry="86"/>
<ellipse opacity=".95" cx="1510" cy="817" rx="29" ry="170"/></g>
<g fill="url(#d2s)"><ellipse opacity=".95" cx="1499" cy="938" rx="84" ry="59"/>
<ellipse opacity=".3" cx="1169" cy="816" rx="170" ry="22"/></g>
<g fill="url(#d3s)"><ellipse opacity=".93" cx="1495" cy="832" rx="9" ry="38"/></g>
<g fill="url(#d4s)"><ellipse opacity=".57" cx="1149" cy="787" rx="173" ry="16"/>
<ellipse opacity=".95" cx="1415" cy="839" rx="73" ry="32"/>
<ellipse opacity=".71" cx="1229" cy="802" rx="206" ry="37"/></g>
<g fill="url(#d5s)"><ellipse opacity=".94" cx="1343" cy="872" rx="146" ry="42"/>
<ellipse opacity=".92" cx="1308" cy="668" rx="31" ry="78"/>
<ellipse opacity=".92" cx="1447" cy="914" rx="70" ry="33"/></g>
<g fill="url(#t)" opacity=".3"><path d="M1190 752l200-18 122-14V1200H1170l40-325-24-60 26-30z"/>
<path d="M1232 748l158-14 122-14V1200H1216l34-315-26-50 30-44z"/>
<path d="M1276 744l114-10 122-14V1200H1262l30-305-20-60 26-40z"/></g>
<use href="#F0" fill-opacity=".1" fill="#223144" color="#233143" transform="translate(1306 699)scale(.605)"/>
<use href="#F1" fill-opacity=".1" fill="#121d29" color="#111a26" transform="translate(1270 695)scale(.587)"/>
<use href="#F0" fill-opacity=".1" fill="#111b27" color="#121b27" transform="translate(1244 699)scale(-.293 .293)"/></g>
<g id="gC" transform="translate(-262-945)"><path fill="url(#H)" d="M109 744q13-1 25-4t20-8 15-8q7-5 30-23t38-26 25-11 20-4 14-2 27-1 30 1 22 2 20 1 8 1 7 1 18 4 17 4 4 2 6 3 23 13 26 19 23 19 30 18 22 9q7 1 14 2t7 4-45 3-51-1-14-1-15-1-26-2-23-2-13-1-13-1-15-1-17-1-31-1-26 0-15-1-15 1q-1 0-93 0t-92-3 13-4z"/>
<path fill="url(#t)" opacity=".8" d="M109 744q13-1 25-4t20-8 15-8q7-5 30-23t38-26 25-11 20-4 14-2 27-1 30 1 22 2 20 1 8 1 7 1 18 4 17 4 4 2 6 3 23 13 26 19 23 19 30 18 22 9q7 1 14 2t7 4-45 3-51-1-14-1-15-1-26-2-23-2-13-1-13-1-15-1-17-1-31-1-26 0-15-1-15 1q-1 0-93 0t-92-3 13-4z"/><g fill="url(#c0s)"><ellipse opacity=".95" cx="280" cy="693" rx="147" ry="36"/>
<ellipse opacity=".95" cx="72" cy="894" rx="230" ry="170"/>
<ellipse opacity=".95" cx="48" cy="820" rx="230" ry="144"/>
<ellipse opacity=".86" cx="240" cy="719" rx="151" ry="134"/>
<ellipse opacity=".95" cx="417" cy="756" rx="230" ry="37"/>
<ellipse opacity=".6" cx="809" cy="833" rx="181" ry="120"/>
<ellipse opacity=".95" cx="656" cy="760" rx="230" ry="18"/>
<ellipse opacity=".59" cx="512" cy="884" rx="105" ry="68"/>
<ellipse opacity=".95" cx="386" cy="720" rx="75" ry="20"/>
<ellipse opacity=".59" cx="641" cy="946" rx="72" ry="82"/>
<ellipse opacity=".95" cx="711" cy="792" rx="184" ry="22"/>
<ellipse opacity=".95" cx="163" cy="733" rx="160" ry="33"/>
<ellipse opacity=".55" cx="692" cy="956" rx="164" ry="58"/></g>
<g fill="url(#c1s)"><ellipse opacity=".69" cx="354" cy="654" rx="80" ry="79"/></g>
<g fill="url(#c2s)"><ellipse opacity=".95" cx="250" cy="838" rx="228" ry="45"/>
<ellipse opacity=".66" cx="426" cy="723" rx="230" ry="107"/>
<ellipse opacity=".95" cx="339" cy="707" rx="42" ry="34"/></g>
<g fill="url(#c3s)"><ellipse opacity=".27" cx="337" cy="806" rx="119" ry="23"/>
<ellipse opacity=".24" cx="404" cy="791" rx="97" ry="25"/></g>
<g fill="url(#c4s)"><ellipse opacity=".61" cx="385" cy="802" rx="191" ry="83"/>
<ellipse opacity=".77" cx="221" cy="839" rx="230" ry="86"/>
<ellipse opacity=".43" cx="548" cy="745" rx="97" ry="130"/></g>
<path fill="url(#t)" opacity=".55" d="M190 690l90-20 170 4 110 76 60 12V1200H0V756l100-8z"/>
<path fill="#23262d" d="M277 622l105 12v40l-105-12z"/>
<path stroke="#0e0f14" stroke-width="1.7" d="M277 628.5L382 640M277 633.8L382 645.3M277 639.1L382 650.6M277 644.4L382 655.9M277 649.7L382 661.2M277 655L382 666.5M277 660.3L382 671.8"/>
<path stroke="#3a3d45" stroke-width=".9" d="M277 625.8L382 637.3M277 631.1L382 642.6M277 636.4L382 647.9M277 641.7L382 653.2M277 647L382 658.5M277 652.3L382 663.8M277 657.6L382 669.1"/>
<path fill="#17130f" d="M388 634l33-49 23 36v42l-55 11z"/>
<path stroke="#080809" stroke-width="1.6" d="M389 640L444 628M389 645.3L444 633.3M389 650.6L444 638.6M389 655.9L444 643.9M389 661.2L444 649.2M389 666.5L444 654.5M389 671.8L444 659.8"/>
<path stroke="#2b2119" stroke-width=".8" d="M389 643L444 631M389 648.3L444 636.3M389 653.6L444 641.6M389 658.9L444 646.9M389 664.2L444 652.2M389 669.5L444 657.5"/>
<path stroke="#2d2f36" stroke-width="5" stroke-dasharray="4.3 1" d="M385 634v41M280 623v40"/>
<path fill="#1f1713" d="M401 636l11-2v31l-11 2z"/>
<path fill="#c67a3c" d="M404 640l5-1v7l-5 1z"/>
<path fill="#ffcf8a" d="M416 634h5v5h-5z"/><g fill="url(#G)" stroke="#3b332d" stroke-width="1.5"><path d="M302 632l18 2v16l-18-2zM344 636l18 2v16l-18-2z"/></g>
<path stroke="#4a3626" d="M311 633v16M302 640l18 2M353 637v16M344 644l18 2"/>
<path fill="#16151b" d="M351 654c-1-4 0-6 2-7-1-3 0-3 1-3l1-1v1h1l1-1c1 3 0 4-1 5 1 3 1 5 0 7z"/>
<path fill="#7b93bd" d="M299 649l22 2v3l-22-2zM341 653l22 2v3l-22-2z"/>
<path fill="#26262b" d="M330 550l19 1v13l-19-3z"/>
<path fill="#131318" d="M341 551l8 1v12l-8-1z"/>
<path fill="#5d79a4" d="M329 545q9-3 20-1v7l-9 1-11-1z"/>
<path fill="url(#R)" d="M293 560l28 2 44 5 56 4c-3 6-8 16-14 28l-19 35-32-5-31-3-63-4v-10l12-8 11-31z"/>
<path fill="#1a212c" d="M421 571l25 28 8 13q0 7-10 9l-23-35-6 4z"/>
<path fill="#30425c" d="M421 571l25 28 8 13q0 5-5 7l-28-41-9 12z"/>
<path fill="#3d5371" d="M421 571l-14 28-19 35h2l25-44 6-11z"/>
<path stroke="#8aa4cf" stroke-opacity=".55" stroke-width=".8" d="M293 624v7m5-6v5m13-4v6m5-5v6m14-4v8m9-6v6m19-4v7m15-5v4m46-13v4"/><g fill="url(#Z)"><ellipse cx="337" cy="524" rx="5" ry="24" opacity=".3"/>
<ellipse cx="338" cy="496" rx="8" ry="32" opacity=".2"/>
<ellipse cx="341" cy="466" rx="12" ry="34" opacity=".1"/></g>
<use href="#F0" fill-opacity=".1" fill="#192533" color="#1f2b3b" transform="translate(264 675)"/>
<use href="#F1" fill-opacity=".1" fill="#31455f" color="#29384d" transform="translate(474 711)"/>
<use href="#F1" fill-opacity=".1" fill="#233347" color="#243244" transform="translate(509 723)scale(-.64 .64)"/></g>
<g id="gD" transform="translate(-1512-945)"><g fill-opacity=".23" color="#34445b"><use href="#h0" fill="#0c1624" transform="translate(1352 235)scale(1.361 2.673)"/>
<use href="#b0" fill="#2c3d54" transform="translate(1320 622)scale(.912)"/>
<use href="#b1" fill="#344966" transform="translate(1311 629)scale(.988)"/>
<use href="#b5" fill="#555c72" transform="translate(1575 670)scale(-.868 .868)"/>
<use href="#b4" fill="#5f6a85" transform="translate(1373 665)scale(1.115)"/>
<use href="#b0" fill="#232e3d" transform="translate(1298 575)scale(1.031)"/>
<use href="#b3" fill="#474f65" transform="translate(1361 622)scale(1.033)"/>
<use href="#b5" fill="#757387" transform="translate(1413 642)scale(.754)"/>
<use href="#b0" fill="#1e2d3f" transform="translate(1318 546)scale(.926)"/>
<use href="#b1" fill="#2b3b51" transform="translate(1318 559)scale(.954)"/>
<use href="#b5" fill="#434b5f" transform="translate(1575 598)scale(-.875 .875)"/>
<use href="#b3" fill="#60677f" transform="translate(1386 589)scale(.827)"/>
<use href="#b1" fill="#30445e" transform="translate(1351 528)scale(.767)"/>
<use href="#b3" fill="#465d7d" transform="translate(1405 566)scale(.671)"/>
<use href="#b3" fill="#3a4e6a" transform="translate(1570 562)scale(-.663 .663)"/>
<use href="#b4" fill="#4e607d" transform="translate(1421 564)scale(.651)"/>
<use href="#b0" fill="#2d425b" transform="translate(1369 500)scale(.647)"/>
<use href="#b2" fill="#3a5372" transform="translate(1385 511)scale(.667)"/>
<use href="#b4" fill="#466084" transform="translate(1559 532)scale(-.687 .687)"/>
<use href="#b4" fill="#466184" transform="translate(1425 540)scale(.613)"/>
<use href="#b0" fill="#293d54" transform="translate(1376 477)scale(.611)"/>
<use href="#b1" fill="#324864" transform="translate(1353 463)scale(.754)"/>
<use href="#b4" fill="#3e587a" transform="translate(1544 509)scale(-.546 .546)"/>
<use href="#b3" fill="#415c7e" transform="translate(1406 487)scale(.666)"/>
<use href="#b0" fill="#314763" transform="translate(1385 438)scale(.559)"/>
<use href="#b3" fill="#405c7e" transform="translate(1415 463)scale(.595)"/>
<use href="#b3" fill="#3c5677" transform="translate(1573 461)scale(-.693 .693)"/>
<use href="#b4" fill="#415d7f" transform="translate(1430 467)scale(.561)"/>
<use href="#b0" fill="#2e435d" transform="translate(1380 413)scale(.588)"/>
<use href="#b3" fill="#405c7f" transform="translate(1554 426)scale(-.535 .535)"/>
<use href="#b1" fill="#344b68" transform="translate(1397 413)scale(.508)"/>
<use href="#b5" fill="#37506e" transform="translate(1540 442)scale(-.515 .515)"/>
<use href="#b4" fill="#425e81" transform="translate(1441 444)scale(.456)"/>
<use href="#b0" fill="#334a67" transform="translate(1388 385)scale(.542)"/>
<use href="#b1" fill="#334b67" transform="translate(1569 393)scale(-.452 .452)"/>
<use href="#b2" fill="#3d5778" transform="translate(1410 389)scale(.503)"/>
<use href="#b4" fill="#3d5778" transform="translate(1527 414)scale(-.383 .383)"/>
<use href="#b3" fill="#415c7f" transform="translate(1422 402)scale(.535)"/>
<use href="#b0" fill="#2b4058" transform="translate(1415 360)scale(.397)"/>
<use href="#b2" fill="#3d5778" transform="translate(1551 363)scale(-.406 .406)"/>
<use href="#b3" fill="#3c5676" transform="translate(1449 373)scale(.319)"/>
<use href="#b4" fill="#385271" transform="translate(1530 383)scale(-.412 .412)"/>
<use href="#b4" fill="#405c7f" transform="translate(1447 383)scale(.399)"/>
<use href="#b0" fill="#2c415a" transform="translate(1426 329)scale(.339)"/>
<use href="#b2" fill="#3c5676" transform="translate(1542 333)scale(-.35 .35)"/>
<use href="#b1" fill="#2f455f" transform="translate(1434 339)scale(.303)"/>
<use href="#b5" fill="#3b5677" transform="translate(1524 341)scale(-.358 .358)"/>
<use href="#b2" fill="#38516f" transform="translate(1440 337)scale(.311)"/>
<use href="#b0" fill="#2f455f" transform="translate(1442 309)scale(.25)"/>
<use href="#b1" fill="#304660" transform="translate(1531 305)scale(-.239 .239)"/>
<use href="#b3" fill="#395271" transform="translate(1460 311)scale(.225)"/>
<use href="#b3" fill="#344c6a" transform="translate(1515 317)scale(-.219 .219)"/>
<use href="#b4" fill="#3f5a7d" transform="translate(1461 315)scale(.267)"/>
<use href="#b0" fill="#25384e" transform="translate(1456 276)scale(.175)"/>
<use href="#b2" fill="#344c69" transform="translate(1515 288)scale(-.177 .177)"/>
<use href="#b2" fill="#364f6d" transform="translate(1459 281)scale(.19)"/>
<use href="#b4" fill="#37506f" transform="translate(1504 295)scale(-.156 .156)"/>
<use href="#b3" fill="#385170" transform="translate(1468 285)scale(.165)"/></g>
<g class="g" fill="url(#O)"><ellipse cx="1470" cy="690" rx="150" ry="150" opacity=".26"/>
<ellipse cx="1478" cy="688" rx="62" ry="70" opacity=".4"/></g>
<g fill="url(#S)"><ellipse cx="1406" cy="851" rx="54" ry="15"/>
<ellipse cx="1484" cy="890" rx="44" ry="14" opacity=".7"/></g>
<circle fill="url(#B)" cx="1399" cy="813" r="44.5"/>
<circle fill="url(#t)" opacity=".34" cx="1399" cy="813" r="44.5"/>
<circle fill="url(#W)" cx="1399" cy="813" r="44.5"/>
<circle fill="url(#B)" cx="1399" cy="745" r="32.4"/>
<circle fill="url(#t)" opacity=".34" cx="1399" cy="745" r="32.4"/>
<circle fill="url(#W)" cx="1399" cy="745" r="32.4"/><g fill="none" stroke="#12151b" stroke-width="2.6" stroke-linecap="round"><path d="M1493 851q-4-30-6-50M1502 863q-5-40-7-78"/>
<path stroke-width="1.3" d="M1486 803l-14-6M1486 801l-6-11M1486 802l5-11M1495 811l12-9M1487 822l-9-7M1498 833l8-10"/>
<path stroke="#6f88b6" stroke-width="2.4" d="M1488 815h0m0 10h0m1 9h0m0 11h0m5-32h0m2 12h0m2 10h0m1 9h0m3 11h0"/></g>
<ellipse fill="#1a2234" cx="1471.5" cy="864" rx="27" ry="6.3" transform="rotate(-24 1471.5 864)"/>
<path fill="url(#K)" d="M1444 838q14-1 28-12c2 9 5 18 10 26q-10 9-25 12-6-12-13-26z"/>
<path fill="#7a1b23" d="M1457 864q15-3 25-12l3 8q-10 8-26 11z"/>
<path fill="#8095bd" d="M1444 838c4-6 9-10 14-13q7-2 14 1l-1 2c-6 0-7 4-12 5-5 0-9 4-15 5zM1448 873c2-5 5-7 11-5-3 4-6 5-11 5zM1486 857c2-5 6-6 11-5-2 5-6 7-11 5z"/>
<path fill="#771b23" d="M1461 884l41-21 4 5-1 5-38 19-5-3zM1488 884l7-4 8 14-9 4zM1496 879l7-2 7 12-8 5z"/><g fill="none" stroke="#a49fb0" stroke-width="3.5"><path stroke-dasharray="7 7" d="M1463 885l40-20"/>
<path stroke-dasharray="7 7" stroke-dashoffset="7" d="M1465 889l40-20"/>
<path d="M1490 888l8-4M1500 883l8-3"/></g>
<path fill="url(#C)" d="M1407 881l23 1.5c6 1 5 9-2 9-7-3-14-6-21-10.5z"/>
<path stroke="#12151d" stroke-width="5.8" stroke-linecap="round" d="M1381 875h0m9-1h0m0 3h0m-4 4h0m2 5h0m5 5h0m6-10h0m0 4h0m9-10h0m0 16h0"/>
<path stroke="#7c95c4" stroke-width="1.3" stroke-linecap="round" transform="translate(-.5-1)" d="M1381 875h0m9-1h0m0 3h0m-4 4h0m2 5h0m5 5h0m6-10h0m0 4h0m9-10h0m0 16h0"/><g class="o"><ellipse fill="url(#S)" cx="1321" cy="878" rx="32" ry="10"/>
<circle fill="url(#B)" cx="1316" cy="857" r="24.8"/>
<circle fill="url(#t)" opacity=".34" cx="1316" cy="857" r="24.8"/>
<circle fill="url(#W)" cx="1316" cy="857" r="24.8"/></g>
<g fill="none" stroke="#1b1a21"><path stroke-width="1.7" d="M1467 669c0-17 22-17 22 0"/>
<path stroke-width="1.9" d="M1469 674q-4 0-4 5v28M1488 674q4 0 4 5v28"/></g>
<path fill="url(#L)" d="M1469 678h18q2 10 0 21h-18q-2-11 0-21z"/>
<path fill="#ffe9ae" d="M1478 681q3 6 0 9-3-3 0-9z"/>
<path stroke="#3b2d20" stroke-width="1.2" d="M1465 689h26"/>
<path fill="#211e24" d="M1472 669h13l4 8q-10 3-21 0zM1470 699h16v5h-16z"/>
<path fill="#131318" d="M1465 703h26v7q-13 2-26 0z"/>
<ellipse fill="#dba98f" cx="1478.5" cy="667" rx="5.4" ry="2.8"/>
<path fill="#33303a" d="M1465 654l5-2c0-3-2-4-1-6 3-3 7 0 9-2 1-4 7-4 7 0l2 .5-2 1c0 9-11 13-15 7l-5 3z"/>
<path fill="#c4481d" d="M1478 646c1-4 6-4 6-1 0 5-1 8-6 7z"/>
<ellipse fill="#cf9f77" cx="1477" cy="654" rx="4.5" ry="1.7"/>
<path stroke="#0c0c10" stroke-linecap="round" d="M1482 643.5h0"/></g>
<g id="gE"><g transform="scale(-.5 .5)" fill="none" stroke="url(#I)"><g fill="url(#J)" stroke="none"><circle r="330"/>
<ellipse rx="90" ry="720"/>
<ellipse rx="720" ry="80"/></g>
<use href="#i" stroke-width="16" stroke-dasharray="0 7 400" stroke-opacity=".17"/>
<use href="#i" stroke-width="17.2" stroke-dasharray="0 13.3 2 4.8 2 4.8 2 4.8 2 4.8 2 4.8 2 4.8 2 4.8 2 4.8 2 4.8 2 4.8 2 4.8 2 4.8 2 4.8 2 4.8" stroke-opacity=".3"/>
<use href="#i" stroke-width="12.4" stroke-dasharray="0 8 2 4.8 2 4.8 2 4.8 2 4.8 2 4.8 2 4.8 2 4.8 2 4.8 2 4.8 2 4.8 2 4.8 2 4.8 2 4.8 2 4.8" stroke-opacity=".3"/>
<use href="#i" stroke-width="7.6" stroke-dasharray="0 9.4 2.2 4.6 2.2 4.6 2.2 4.6 2.2 4.6 2.2 4.6 2.2 4.6 2.2 4.6 2.2 4.6 2.2 4.6 2.2 4.6 2.2 4.6 2.2 4.6 2.2 4.6 2.2 4.6" stroke-opacity=".2"/>
<use href="#i" stroke-width="1.9" stroke-opacity=".52"/>
<path stroke-width="2.8" stroke-linejoin="round" stroke-opacity=".6" d="M-8 57l32-3 27 1 26 2 28 18 25 13 25 14 26 15 26 20 21 18 16 14 18 25 12 13 9 34 14 16 13 12 14 27 10 44 8 19 6 31m-352-270l27 24 33 10 26 12 24 5 28 8 29 12 30 15 25 6 22 22 20-10 23 18 27 0 32 3m-362 19l21 15 29 20 35 5 33 22 27 9 27 1 29 2 24-7 25 9 26 7 26 2m-288 21l21 15 24 20 22 24 18 9 20 16 20 9 14 24 23 8m-151-5l21 21 23 22 19 9 19 8 18 25 17 19 16 18 21 14 19 26 23 19 20 37m-226-121l20 25 16 25 19 7 23 11 25 27 21 15m-126-1l26 18 30 4m23-721l3 24 10 26 13 19 12 27 10 21 9 35 14 23 18 32 14 28 12 16 11 22 14 35 16 11 18 14 21 22 18 31 22 12 24 5m-139-406l9 23 16 20 14 28 9 35 8 23 4 24 4 31-2 22-5 34-5 27-9 22-7 21-2 24-6 36m74-385l11 38 17 21 18 21 16 30 15 23 7 25 11 25 12 21 17 34 10 16 5 38 9 21m-12-309l21 27 20 19 19 23 22 26 19 22 22 22 14 19 15 31m6-173l14 15 10 26 16 21 9 42 12 13 9 35 0 21-7 33-2 35-1 24"/></g>
</g></defs>
<rect width="100%" height="100%" fill="#0e1020"/>
<g class="u"><g class="n"><svg width="100%" height="100%" viewBox="0 0 1512 945" preserveAspectRatio="none" overflow="visible"><g class="a"><use href="#gA"/></g></svg>
<svg width="100%" height="100%" viewBox="0 0 960 945" preserveAspectRatio="xMaxYMax meet" overflow="visible"><g class="r"><use href="#gB"/></g></svg><g class="i"><svg width="100%" height="100%" viewBox="0 0 960 945" preserveAspectRatio="xMinYMax meet" overflow="visible"><g class="l"><use href="#gC"/></g></svg></g><svg width="100%" height="100%" viewBox="0 0 960 945" preserveAspectRatio="xMaxYMax meet" overflow="visible"><g class="r"><use href="#gD"/></g></svg></g>
<svg class="z" y="100%" overflow="visible"><svg class="w" y="-737" width="100%" height="737" viewBox="0 0 1512 945" preserveAspectRatio="none" overflow="visible"><use href="#gA"/></svg><g class="h" transform="translate(-150-737)scale(.78)"><use href="#gA"/></g>
<svg x="100%" overflow="visible"><g transform="scale(.78)"><use href="#gB"/></g></svg><g class="i"><g transform="scale(.78)"><use href="#gC"/></g></g><svg x="100%" overflow="visible"><g transform="scale(.78)"><use href="#gD"/></g></svg></svg></g>
<g class="n"><svg width="100%" height="100%" viewBox="0 0 960 945" preserveAspectRatio="xMaxYMin meet" overflow="visible"><g class="t"><g class="f"><use href="#gE"/></g></g></svg></g><svg class="z" x="100%" overflow="visible"><g transform="scale(.78)"><g class="f"><use href="#gE"/></g></g></svg>
<g class="s0"><rect x="-120" y="-700" width="400%" height="600%" fill="url(#j0)"/></g>
<g class="s1"><rect x="-120" y="-820" width="400%" height="600%" fill="url(#j1)"/></g>
<g class="s2"><rect x="-120" y="-900" width="400%" height="600%" fill="url(#j2)"/></g>
<rect class="v" width="100%" height="100%" fill="#070d1a" fill-opacity=".4"/><rect class="q" width="100%" height="100%" fill="url(#V)"/>`

// Each depth of snow is a tile that comes back to itself after one fall.
const MOVES = `
.s0{animation:s0 34s steps(680) infinite}
.s1{animation:s1 21s steps(420) infinite}
.s2{animation:s2 13s steps(260) infinite}
@keyframes s0{0%{transform:translate(0,0)}100%{transform:translate(-88px,700px)}}
@keyframes s1{0%{transform:translate(0,0)}100%{transform:translate(-130px,820px)}}
@keyframes s2{0%{transform:translate(0,0)}100%{transform:translate(-190px,900px)}}
.g{animation:g 5s steps(60) infinite}
@keyframes g{0%,100%{opacity:.9}18%{opacity:1}37%{opacity:.82}55%{opacity:.97}70%{opacity:.86}84%{opacity:1}}`

const draw = (isMoving: boolean): string => `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">
<style>${FIT}${isMoving ? MOVES : ''}
</style>
${PICTURE}
</svg>`

/** For a phone, which plays no live scene: here the snow falls. */
export const SNOW = draw(true)
/** For the desktop, under the live scene or in its place. */
export const SNOW_AT_REST = draw(false)
