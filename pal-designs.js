// Art direction by catalog key, independent of catalog order and saved looks.
// Outline, coat boundary, bib, cheek silhouette, accent, forehead detail,
// horizontal cheek lift (%), height of the side feature (hundredths of HY).
const PalDesigns = (() => {
 const designs = Object.create(null);
 function collection(rows){
  for(const line of rows.trim().split('\n')){
   const [id,outline,coat,bib,sides,accent,mark,width,height]=line.trim().split(/\s+/);
   if(designs[id] || !height)throw Error('Invalid Pal design '+id);
   designs[id]={outline,coat,bib:'#'+bib,sides,accent:'#'+accent,mark,width:+width/100,height:+height/100};
  }
 }
 // Original island
 collection(`
s0 pear heart fffaf0 puff fda2aa curl 12 -35
s1 kitten blaze fff2ce fringe bc653c tabby 9 -28
s2 cub bib ffdab1 teddy 89482e honey 11 -27
s3 cub blaze fff5da floppy 984e30 brow 10 -36
s4 chick scallop fff3b5 down ff992f dash 8 -29
s5 bean wave ffd4dc frill e64c80 dew 13 -37
s6 pear petal ffdace berry ed7077 curl 12 -20
s7 bean bib d9ff9a frog 53984b pools 10 -28
s8 cub heart ece6f9 down 667895 brow 12 -31
s9 kitten blaze fff1d0 tuft a34c29 flame 6 -29
s10 cub bib ffe6a5 mane bb5823 lock 6 -26
croaks bean low 99e7b5 frog fbc451 crest 6 -43
facet kitten low ffde96 tuft 963515 jewel 5 -30
`);
 // Winter and spring
 collection(`
z91 kitten scallop ffe2bb piped fff7d7 sugar 7 -30
z92 chick heart fff8e8 wing 56bdd2 frost 8 -25
z93 pear blaze fff4d7 ears bb412c sprig 9 -33
z94 cub glacier e4ffff frost 619fc7 jewel 9 -18
z95 kitten wave dbfff7 plume 9c76f2 comet 7 -27
sp01 pear petal fff6f3 bloom f1709a bud 12 -34
sp02 kitten bib fbf0df lady ff6265 speck 8 -18
sp03 cub scallop fff9ed berry ffbd53 dash 6 -29
sp04 kitten blaze fff5cc tulip dc4348 petal 8 -25
sp05 cub honey fff4b0 wing 603429 brow 10 -22
sp06 pear heart fffadc down 35a967 sprig 9 -26
sp07 bean wave ffe9fa pearl d55caa dew 10 -35
sp08 chick bib fff6da crest 409cec none 8 -36
sp09 cub heart fff5ca berry e3495d dash 8 -31
sp10 kitten petal fff1ca bloom ff86bd bud 6 -24
`);
 // Everyday animals
 collection(`
z01 kitten bib fff0ce tuft 964424 none 10 -24
z02 cub heart ffe5bb fringe 9d3925 dash 11 -31
z03 cub low ffe5d7 berry 49404d bamboo 10 -38
z04 kitten low fff3e1 fringe 525366 none 7 -20
z05 pear scallop dceafb berry 8197bb dew 7 -38
z06 chick bib fff0c5 calf b56b3f brow 7 -24
z07 cub heart ffd399 teddy 814632 curl 11 -30
z08 cub low ffc9b2 ears 693f37 lock 11 -23
z09 pear bib ffe9cb wool f9e7cf brow 7 -37
z10 chick heart fff8ea down 305187 curl 10 -24
z11 kitten low ffd2a5 plume 623426 brow 6 -30
z12 chick petal ffeae3 plume d94862 jewel 8 -20
z13 pear blaze fff0c2 berry 287dba brow 7 -31
z14 bean wave e0f8ff gills 365c90 dash 8 -19
z15 pear scallop ffdacc dew ce5359 pools 10 -27
z16 bean bib eff79a plates 478854 scale 12 -22
z17 bean wave ffd59e points e74730 dew 10 -18
z18 chick wave e4fffc fin 286dab pools 8 -21
z19 cub scallop fff8cf fin ff8f20 speck 10 -26
z20 bean low e7f49c plates 518248 brow 8 -18
z21 chick scallop fbf69d frill 18895a scale 7 -31
z22 cub honey fff7bc fringe 693922 lock 9 -26
z23 pear wave fff8e1 pearl f7a163 curl 13 -32
z24 kitten heart fff1d1 berry 8f482d lock 7 -29
z25 pear blaze ffe3bc puff 8b3b27 tabby 12 -30
z26 cub bib ffe2bd berry 653b21 brow 12 -29
z27 pear heart ffecce ears a75336 leaf 9 -36
z28 chick low ffdebc mane 484049 none 6 -23
z29 cub wave e5e6ff berry 74749c dew 12 -18
z30 pear heart f8c797 wool 684433 leaf 10 -33
z31 cub low fde2af down 693426 brow 10 -29
z32 kitten blaze fdd6d6 points 442e47 lock 9 -25
z33 kitten heart e5f1ff tuft 515d78 flame 10 -26
z34 chick scallop fff6e0 ears e9ac7e dash 7 -24
z35 cub bib e0eaff plates 75829b brow 8 -24
z36 pear petal fff4ee berry f58999 curl 11 -34
z37 chick heart d1ffea plume 106185 jewel 5 -30
z38 bean low f5f3ae plates 3a8848 scale 10 -17
z39 cub bib fff5cc points 358c91 dash 8 -24
z40 pear wave dbffca plates f68a37 scale 10 -28
z41 chick petal ffd9f1 ribbon b081ef comet 7 -29
z42 cub heart fff2dc berry e48d42 jewel 9 -31
z43 pear blaze ffe8bf down 9d462c brow 10 -30
z44 bean wave ffe9ff pearl c779c7 none 7 -34
z45 kitten scallop e5ffb0 frill e4802d flame 9 -19
`);
 // Costumed and legendary animals
 collection(`
z46 kitten blaze fff2cc leaf 368b56 none 7 -30
z47 chick scallop ffffd9 piped 9e5745 speck 9 -20
z48 cub petal ffe2de ears d83d56 speck 9 -29
z49 pear scallop fff8c9 piped fb7997 none 7 -35
z50 chick heart fffbec plume f7b538 none 7 -25
z51 chick wave fff8d2 berry 22a78c dash 7 -25
z52 kitten bib fff9c8 down f95252 none 6 -17
z53 bean scallop ffe4ae points b14d32 jewel 8 -26
z54 bean low fffacf gills c23932 none 9 -24
z55 pear honey fff2b9 plume 2cacbb sugar 7 -24
z56 pear scallop ffe5bc piped b75c37 curl 10 -29
z57 cub wave fffbbe bloom f45081 speck 6 -25
z58 cub bib ffd4a1 berry 743618 none 11 -23
z59 cub petal fff0f6 pearl fa7d99 petal 10 -31
z60 pear heart ffebc7 berry 7bb7db none 10 -30
z61 cub low fff5cd down 45c9d3 none 9 -35
z62 chick scallop fff6d0 pearl fca83a crest 8 -28
z63 pear blaze ffeac3 down e33631 none 9 -28
z64 cub wave ffe7e4 bloom f795b1 petal 9 -28
z65 pear petal fff6ce ears d3543a none 7 -33
z66 cub heart ffe8c9 fringe fa984b dash 9 -30
z67 bean wave d6e6ec bolt fe9337 none 7 -29
z68 bean scallop f2ffc4 berry fb837a scale 9 -18
z69 cub low ffe6a4 fin d23929 jewel 9 -31
z70 cub petal fff8dd bloom e05894 bud 7 -24
z71 pear glacier eeffff berry 439ecd frost 10 -21
z72 chick heart fff4df ribbon fa896d sugar 6 -26
z73 cub honey fff6b8 plume a2532c jewel 10 -22
z74 kitten wave eafff3 pearl ad86d7 speck 6 -19
z75 pear blaze ffdfb1 leaf 75ac43 none 11 -29
z76 chick bib ffdbc8 down f25a70 none 7 -18
z77 kitten low e1d9fa fringe a03352 jewel 6 -24
z78 cub glacier d1eaff frost ee79be dash 8 -29
z79 kitten heart ffffdb bolt 4367aa none 9 -21
z80 kitten low bbe2ff plume fbb53a none 6 -32
z81 bean low b5644b plates ff7d32 brow 8 -20
z82 pear petal f6ffde down 38b477 bud 9 -31
z83 kitten glacier e1fcff tuft 649bdc jewel 9 -16
z84 chick blaze fff0af plume aa3155 crest 5 -19
z85 cub wave 80ede9 berry ffb337 jewel 8 -27
z86 chick wave bbebff dew ffd455 comet 9 -25
z87 kitten honey fff6ab frill f9802c flame 7 -23
z88 pear bib ffe9b4 bolt a75621 none 10 -25
z89 kitten low c7e3df tuft 515679 none 7 -30
z90 bean wave ffd5ee pearl fe84bc none 8 -25
`);
 // Reef, shore and deep sea
 collection(`
yo01 cub low ffe6bb berry 53833b none 11 -30
yo02 bean wave fff4de gills 5b7592 speck 10 -21
yo03 chick heart fff8d8 wing f59e34 curl 10 -21
yo04 pear blaze fff5e2 fin e96526 dew 8 -15
yo05 chick scallop fff3a8 pearl ec833a jewel 7 -22
yo06 cub wave ffc8a4 points ad2d29 dash 9 -17
yo07 bean petal e7ffbe bloom f885a2 none 9 -24
yo08 cub bib ffeac3 tuft 9f6039 none 9 -32
yo09 bean wave c5efff gills 275a9a frost 7 -27
yo10 pear petal ffe4ff berry 8850ae dew 12 -26
yo11 pear wave f9ffff fin 499fce pools 8 -23
yo12 cub low ecb683 berry 418cd1 none 7 -29
yo13 chick heart fff1c0 wing f7bc42 none 8 -32
yo14 bean wave ffe4ba gills b4383b none 11 -18
yo15 pear honey feefcb pearl fd8d53 jewel 12 -22
yo16 cub low d8eaff tuft 324669 none 10 -33
yo17 chick petal ffd6ce pearl fbb342 jewel 8 -29
yo18 pear blaze fff6c8 berry ac4b36 none 7 -32
yo19 bean scallop fbeaa0 plates 337965 scale 11 -22
yo20 pear wave deffff pearl 47c7f2 none 9 -36
yo21 cub low fff4dc fin 4cd7e5 dash 10 -24
yo22 bean glacier dbf7ff plates efb437 none 9 -20
yo23 kitten wave 95f4ef plume 3290cf jewel 9 -29
yo24 cub petal f7dbea pearl ffd2b1 dew 8 -30
`);
 // Woodland
 collection(`
yf01 kitten heart ffe6bb leaf b63961 speck 9 -30
yf02 pear scallop f4e6ad berry 678d36 none 9 -37
yf03 cub low ffced0 puff e79099 brow 11 -26
yf04 kitten blaze fff1dd down 4a3844 none 7 -27
yf05 pear heart ffefc1 ears 98491f none 12 -22
yf06 pear bib fff6d6 berry f5b870 dew 9 -25
yf07 cub scallop ffeec8 piped ef604a none 11 -36
yf08 kitten low ffdfae leaf c14b27 none 8 -28
yf09 cub low ffe0da bloom c33272 none 9 -27
yf10 kitten blaze fff6b9 berry 66ac48 brow 9 -31
yf11 cub wave e7c39a wool 76a034 none 10 -37
yf12 pear scallop f5ffbe clover 58bd68 none 7 -34
yf13 kitten honey fff4bd down f5af39 sugar 9 -25
yf14 chick heart fff6bd bloom f592af none 9 -33
yf15 pear petal fffdf4 pearl 69c7e7 none 12 -34
yf16 pear petal fff2db berry eb86ac sprig 8 -31
yf17 kitten low fff1c4 leaf 396139 none 6 -32
yf18 cub bib f5d9af wool f7d3a5 none 10 -24
yf19 kitten heart ffe0af berry f18e27 tabby 8 -29
yf20 pear heart fff1cd dew f6e551 none 11 -33
yf21 cub low c5de99 ears 9bce42 none 11 -29
yf22 kitten bib ffe0aa leaf f6b533 flame 7 -26
yf23 kitten glacier ffe7fd bloom b283ef comet 8 -31
yf24 pear low 91d2bf frill 9aeee0 speck 9 -27
`);
 // Orbit
 collection(`
ys01 bean wave e8ffbe frog 72963e dew 10 -24
ys02 bean low abf6ff bolt f1904d none 7 -22
ys03 cub heart ffe0b8 berry fdb749 comet 9 -32
ys04 pear petal ffe3eb puff eca7aa none 11 -32
ys05 chick heart fff2d2 down 408eca none 8 -23
ys06 bean wave daffff fin 556cc8 pools 10 -21
ys07 cub low fff8d5 wool 8f8bb3 none 7 -37
ys08 kitten low f5d7dd tuft 4f4e70 none 8 -31
ys09 cub bib fff4b9 berry a45941 none 12 -25
ys10 cub low ffe1aa bolt b7582e none 7 -21
ys11 bean honey ffcde6 berry 963b8e jewel 9 -27
ys12 kitten low efedff plates 528fe6 none 5 -30
ys13 kitten blaze ffe7a6 points fa8126 speck 8 -24
ys14 pear heart fff6cc berry c56836 dew 12 -34
ys15 cub wave bbb9fa dew ed98ef comet 10 -19
ys16 kitten blaze fff2bd fringe 934b32 brow 8 -27
ys17 bean scallop c3f8de frog 289284 none 9 -26
ys18 cub wave c3e4ff bolt 5680bb none 8 -23
ys19 pear petal 9fb8f6 ears fdd05e jewel 10 -29
ys20 pear low d7bee4 plume f7b52e none 9 -27
ys21 kitten low c2eaff bolt e84139 none 8 -29
ys22 chick glacier f0f6fd pearl f182b2 comet 8 -23
ys23 kitten wave a597f2 pearl ffc456 speck 8 -24
ys24 bean bib b9fff9 gills 3586ad none 6 -18
`);
 // Bakery
 collection(`
yb01 cub low ffe8c5 berry 8e4126 speck 11 -23
yb02 kitten blaze fff2c2 down b9602c dash 9 -30
yb03 kitten low fff6cf piped fe97ad sugar 9 -25
yb04 cub honey f3c076 ears 7f442a none 11 -34
yb05 cub scallop fff4d3 bloom ff8ba2 none 7 -32
yb06 chick heart fff0c7 wing d74261 none 9 -23
yb07 pear bib fdd59b puff a35637 brow 10 -25
yb08 cub low fff1bd down ff8eaf speck 10 -32
yb09 bean scallop fffadf pearl 97cee8 none 12 -19
yb10 bean honey fff0b8 berry a44b2e dash 9 -20
yb11 kitten petal ffd4bd berry b73337 none 8 -24
yb12 kitten low fff0cc fringe 6a4437 none 8 -26
yb13 cub heart ffdfaa teddy 78361e sugar 10 -26
yb14 cub honey ffe5ac plates b4612a none 9 -19
yb15 pear wave ffe2ca berry e6a575 speck 12 -29
yb16 pear petal fff7c5 berry ed6395 dew 9 -26
yb17 kitten bib fffece piped 83422e sugar 9 -30
yb18 kitten heart fff4e3 berry f781ac speck 8 -27
yb19 kitten low fbe5c9 berry 8f4932 none 11 -34
yb20 chick low ffe4d6 piped f46b89 none 7 -29
yb21 kitten scallop c88049 frill fa4862 sprig 8 -25
yb22 chick petal fde0ec pearl e985b6 none 7 -22
yb23 chick honey fff4b7 plume c4532b flame 7 -26
yb24 kitten bib b7b3ef fringe efb24e comet 9 -24
`);
 // Prehistoric
 collection(`
yd01 chick wave c7e7ff berry 3b80b4 pools 8 -24
yd02 kitten blaze ffe4b7 plume f68b36 dash 6 -24
yd03 bean bib f7f8b2 plates c17f33 speck 9 -23
yd04 pear scallop d7ffc5 fin f6963c brow 9 -21
yd05 kitten low f8ffc6 plume 3a9359 scale 8 -17
yd06 cub glacier f5d4ea ears f1a24d none 8 -25
yd07 cub low fffad6 piped f9f4d2 none 8 -19
yd08 pear wave cdf7ff plates f58062 pools 10 -26
yd09 chick honey ecffce berry 22995d scale 7 -23
yd10 kitten bib ffd19d plume b63d56 none 7 -31
yd11 bean low b67a62 gills 553647 none 11 -23
yd12 cub heart f4ffd6 leaf 65aa40 none 7 -24
yd13 bean low fff3cf berry 706558 brow 9 -18
yd14 kitten wave dcffdf ribbon f87882 dew 9 -26
yd15 pear scallop fff1c0 dew 73c4fb none 12 -27
yd16 cub low fdd49d berry a2562c dash 10 -25
yd17 bean low c9c0a9 points fff5dc none 8 -16
yd18 cub low e39163 bolt ff7629 flame 11 -21
yd19 kitten blaze ffe6af wing fe9635 speck 8 -21
yd20 pear bib ffd3a5 down 884729 brow 9 -32
yd21 kitten low ffdfa3 points b85a20 scale 10 -20
yd22 cub bib fff1a4 leaf 24653b none 9 -27
yd23 bean low ca6471 points ff7745 jewel 9 -17
yd24 pear wave fff2d8 ribbon f7a4ae none 8 -25
`);
 return designs;
})();
