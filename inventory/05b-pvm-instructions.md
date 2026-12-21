# PVM instruction table (Appendix A.5) — one row per instruction

Source: graypaper/text/pvm.tex (v0.8.0). 139 instructions; opcodes unique; every instruction has exactly one gas-table row and vice versa (checked by script).
`T` = basic-block terminator (pvm.tex:110-136). Gas row = pvm.tex line of the gas-cost table row; "cost" column shows the macro/literal used.
Argument category = the subsubsection whose decoding where-clause (r_A, r_B, r_D, l_X, l_Y, ν_X, ν_Y) applies.

| opcode | mnemonic | T | argument category (decoder) | def line | gas row | cost (c̆ / macro) | note |
|---|---|---|---|---|---|---|---|
| 0 | `trap` | T | A.5.1 no arguments (pvm.tex:283) | pvm.tex:291 | pvm.tex:1389 | `\finish{2}` | ε = ☇ only; cost row uses \finish macro |
| 1 | `fallthrough` | T | A.5.1 no arguments (pvm.tex:283) | pvm.tex:293 | pvm.tex:1390 | `\finish{2}` | defined via sjump (references sjump helper) |
| 2 | `unlikely` |  | A.5.1 no arguments (pvm.tex:283) | pvm.tex:295 | pvm.tex:1391 | `40&1&0&0&0&0&0` | EMPTY mutation cell (no-op by default rule); not in T; referenced by 𝔟 in gas model |
| 10 | `ecalli` |  | A.5.2 one immediate (pvm.tex:299) | pvm.tex:313 | pvm.tex:1397 | `100&4&1&0&0&0&0` | ε = ħ × ν_X; mutation of ε only; srcregs/dstregs = ∅ by prose (pvm.tex:996) |
| 20 | `load_imm_64` |  | A.5.3 one reg + one extended-width imm (pvm.tex:317) | pvm.tex:330 | pvm.tex:1379 | `1&2&0&0&0&0&0` |  |
| 30 | `store_imm_u8` |  | A.5.4 two immediates (pvm.tex:334) | pvm.tex:350 | pvm.tex:1336 | `\storeimm` |  |
| 31 | `store_imm_u16` |  | A.5.4 two immediates (pvm.tex:334) | pvm.tex:351 | pvm.tex:1337 | `\storeimm` |  |
| 32 | `store_imm_u32` |  | A.5.4 two immediates (pvm.tex:334) | pvm.tex:352 | pvm.tex:1338 | `\storeimm` |  |
| 33 | `store_imm_u64` |  | A.5.4 two immediates (pvm.tex:334) | pvm.tex:353 | pvm.tex:1339 | `\storeimm` |  |
| 40 | `jump` | T | A.5.5 one offset (pvm.tex:357) | pvm.tex:371 | pvm.tex:1392 | `\finish{15}` | helper sjump |
| 50 | `jump_ind` | T | A.5.6 one reg + one imm (pvm.tex:375) | pvm.tex:392 | pvm.tex:1394 | `22&1&0&0&0&0&0` | helper djump; operand mod 2^32 |
| 51 | `load_imm` |  | A.5.6 one reg + one imm (pvm.tex:375) | pvm.tex:393 | pvm.tex:1378 | `1&1&0&0&0&0&0` |  |
| 52 | `load_u8` |  | A.5.6 one reg + one imm (pvm.tex:375) | pvm.tex:394 | pvm.tex:1318 | `\directload` |  |
| 53 | `load_i8` |  | A.5.6 one reg + one imm (pvm.tex:375) | pvm.tex:395 | pvm.tex:1319 | `\directload` | uses 𝒳_1 (sext) whereas 125 uses 𝒵_8^{-1}(𝒵_1(…)) — same value, inconsistent form |
| 54 | `load_u16` |  | A.5.6 one reg + one imm (pvm.tex:375) | pvm.tex:396 | pvm.tex:1320 | `\directload` |  |
| 55 | `load_i16` |  | A.5.6 one reg + one imm (pvm.tex:375) | pvm.tex:397 | pvm.tex:1321 | `\directload` | sext form (cf. 127) |
| 56 | `load_u32` |  | A.5.6 one reg + one imm (pvm.tex:375) | pvm.tex:398 | pvm.tex:1322 | `\directload` |  |
| 57 | `load_i32` |  | A.5.6 one reg + one imm (pvm.tex:375) | pvm.tex:399 | pvm.tex:1323 | `\directload` | sext form (cf. 129) |
| 58 | `load_u64` |  | A.5.6 one reg + one imm (pvm.tex:375) | pvm.tex:400 | pvm.tex:1324 | `\directload` |  |
| 59 | `store_u8` |  | A.5.6 one reg + one imm (pvm.tex:375) | pvm.tex:401 | pvm.tex:1341 | `\directstore` |  |
| 60 | `store_u16` |  | A.5.6 one reg + one imm (pvm.tex:375) | pvm.tex:402 | pvm.tex:1342 | `\directstore` |  |
| 61 | `store_u32` |  | A.5.6 one reg + one imm (pvm.tex:375) | pvm.tex:403 | pvm.tex:1343 | `\directstore` |  |
| 62 | `store_u64` |  | A.5.6 one reg + one imm (pvm.tex:375) | pvm.tex:404 | pvm.tex:1344 | `\directstore` |  |
| 70 | `store_imm_ind_u8` |  | A.5.7 one reg + two imms (pvm.tex:408) | pvm.tex:427 | pvm.tex:1326 | `\indirectstoreimm` |  |
| 71 | `store_imm_ind_u16` |  | A.5.7 one reg + two imms (pvm.tex:408) | pvm.tex:428 | pvm.tex:1327 | `\indirectstoreimm` |  |
| 72 | `store_imm_ind_u32` |  | A.5.7 one reg + two imms (pvm.tex:408) | pvm.tex:429 | pvm.tex:1328 | `\indirectstoreimm` |  |
| 73 | `store_imm_ind_u64` |  | A.5.7 one reg + two imms (pvm.tex:408) | pvm.tex:430 | pvm.tex:1329 | `\indirectstoreimm` |  |
| 80 | `load_imm_jump` | T | A.5.8 one reg + one imm + one offset (pvm.tex:434) | pvm.tex:453 | pvm.tex:1393 | `\finish{15}` | two mutations: sjump + register write |
| 81 | `branch_eq_imm` | T | A.5.8 one reg + one imm + one offset (pvm.tex:434) | pvm.tex:454 | pvm.tex:1353 | `\branchimm` |  |
| 82 | `branch_ne_imm` | T | A.5.8 one reg + one imm + one offset (pvm.tex:434) | pvm.tex:455 | pvm.tex:1354 | `\branchimm` |  |
| 83 | `branch_lt_u_imm` | T | A.5.8 one reg + one imm + one offset (pvm.tex:434) | pvm.tex:456 | pvm.tex:1355 | `\branchimm` |  |
| 84 | `branch_le_u_imm` | T | A.5.8 one reg + one imm + one offset (pvm.tex:434) | pvm.tex:457 | pvm.tex:1356 | `\branchimm` |  |
| 85 | `branch_ge_u_imm` | T | A.5.8 one reg + one imm + one offset (pvm.tex:434) | pvm.tex:458 | pvm.tex:1357 | `\branchimm` |  |
| 86 | `branch_gt_u_imm` | T | A.5.8 one reg + one imm + one offset (pvm.tex:434) | pvm.tex:459 | pvm.tex:1358 | `\branchimm` |  |
| 87 | `branch_lt_s_imm` | T | A.5.8 one reg + one imm + one offset (pvm.tex:434) | pvm.tex:460 | pvm.tex:1359 | `\branchimm` |  |
| 88 | `branch_le_s_imm` | T | A.5.8 one reg + one imm + one offset (pvm.tex:434) | pvm.tex:461 | pvm.tex:1360 | `\branchimm` |  |
| 89 | `branch_ge_s_imm` | T | A.5.8 one reg + one imm + one offset (pvm.tex:434) | pvm.tex:462 | pvm.tex:1361 | `\branchimm` |  |
| 90 | `branch_gt_s_imm` | T | A.5.8 one reg + one imm + one offset (pvm.tex:434) | pvm.tex:463 | pvm.tex:1362 | `\branchimm` |  |
| 100 | `move_reg` |  | A.5.9 two regs (pvm.tex:467) | pvm.tex:485 | pvm.tex:1232 | `0&1&0&0&0&0&0` | special-cased in gas model (𝔛^mov); not added to ROB |
| 101 | `count_set_bits_64` |  | A.5.9 two regs (pvm.tex:467) | pvm.tex:486 | pvm.tex:1259 | `\trivialtwooponecycle` | Σ over bits |
| 102 | `count_set_bits_32` |  | A.5.9 two regs (pvm.tex:467) | pvm.tex:487 | pvm.tex:1260 | `\trivialtwooponecycle` | Σ over bits |
| 103 | `leading_zero_bits_64` |  | A.5.9 two regs (pvm.tex:467) | pvm.tex:488 | pvm.tex:1261 | `\trivialtwooponecycle` | max(n) where Σ… prose-ish "where" with sum bound i<n |
| 104 | `leading_zero_bits_32` |  | A.5.9 two regs (pvm.tex:467) | pvm.tex:489 | pvm.tex:1262 | `\trivialtwooponecycle` | as 103; uses reversed bits |
| 105 | `trailing_zero_bits_64` |  | A.5.9 two regs (pvm.tex:467) | pvm.tex:490 | pvm.tex:1267 | `\trivialtwooptwocycles` | max(n) where Σ… |
| 106 | `trailing_zero_bits_32` |  | A.5.9 two regs (pvm.tex:467) | pvm.tex:491 | pvm.tex:1268 | `\trivialtwooptwocycles` | max(n) where Σ… |
| 107 | `sign_extend_8` |  | A.5.9 two regs (pvm.tex:467) | pvm.tex:492 | pvm.tex:1263 | `\trivialtwooponecycle` | uses \unsigned{\signedn{1}…} (equiv. to \sext{1}) |
| 108 | `sign_extend_16` |  | A.5.9 two regs (pvm.tex:467) | pvm.tex:493 | pvm.tex:1264 | `\trivialtwooponecycle` | as 107 |
| 109 | `zero_extend_16` |  | A.5.9 two regs (pvm.tex:467) | pvm.tex:494 | pvm.tex:1265 | `\trivialtwooponecycle` |  |
| 110 | `reverse_bytes` |  | A.5.9 two regs (pvm.tex:467) | pvm.tex:495 | pvm.tex:1251 | `\simplealutwoop` | ∀i quantified over octets of E_8 (implicit definition) |
| 120 | `store_ind_u8` |  | A.5.10 two regs + one imm (pvm.tex:500) | pvm.tex:520 | pvm.tex:1331 | `\indirectstore` |  |
| 121 | `store_ind_u16` |  | A.5.10 two regs + one imm (pvm.tex:500) | pvm.tex:521 | pvm.tex:1332 | `\indirectstore` |  |
| 122 | `store_ind_u32` |  | A.5.10 two regs + one imm (pvm.tex:500) | pvm.tex:522 | pvm.tex:1333 | `\indirectstore` |  |
| 123 | `store_ind_u64` |  | A.5.10 two regs + one imm (pvm.tex:500) | pvm.tex:523 | pvm.tex:1334 | `\indirectstore` |  |
| 124 | `load_ind_u8` |  | A.5.10 two regs + one imm (pvm.tex:500) | pvm.tex:524 | pvm.tex:1310 | `\indirectload` |  |
| 125 | `load_ind_i8` |  | A.5.10 two regs + one imm (pvm.tex:500) | pvm.tex:525 | pvm.tex:1311 | `\indirectload` | 𝒵⁻¹∘𝒵_1 form (cf. 53) |
| 126 | `load_ind_u16` |  | A.5.10 two regs + one imm (pvm.tex:500) | pvm.tex:526 | pvm.tex:1312 | `\indirectload` |  |
| 127 | `load_ind_i16` |  | A.5.10 two regs + one imm (pvm.tex:500) | pvm.tex:527 | pvm.tex:1313 | `\indirectload` | 𝒵⁻¹∘𝒵_2 form |
| 128 | `load_ind_u32` |  | A.5.10 two regs + one imm (pvm.tex:500) | pvm.tex:528 | pvm.tex:1314 | `\indirectload` |  |
| 129 | `load_ind_i32` |  | A.5.10 two regs + one imm (pvm.tex:500) | pvm.tex:529 | pvm.tex:1315 | `\indirectload` | 𝒵⁻¹∘𝒵_4 form |
| 130 | `load_ind_u64` |  | A.5.10 two regs + one imm (pvm.tex:500) | pvm.tex:530 | pvm.tex:1316 | `\indirectload` |  |
| 131 | `add_imm_32` |  | A.5.10 two regs + one imm (pvm.tex:500) | pvm.tex:531 | pvm.tex:1253 | `\simplealutwoopthirtytwo` |  |
| 132 | `and_imm` |  | A.5.10 two regs + one imm (pvm.tex:500) | pvm.tex:532 | pvm.tex:1243 | `\simplealutwoop` | ∀i bitwise over ℬ_8 |
| 133 | `xor_imm` |  | A.5.10 two regs + one imm (pvm.tex:500) | pvm.tex:533 | pvm.tex:1244 | `\simplealutwoop` | ∀i bitwise |
| 134 | `or_imm` |  | A.5.10 two regs + one imm (pvm.tex:500) | pvm.tex:534 | pvm.tex:1245 | `\simplealutwoop` | ∀i bitwise |
| 135 | `mul_imm_32` |  | A.5.10 two regs + one imm (pvm.tex:500) | pvm.tex:535 | pvm.tex:1384 | `4&\ifdstandsrcoverlap{2}{3}&1&0&0&1&0` |  |
| 136 | `set_lt_u_imm` |  | A.5.10 two regs + one imm (pvm.tex:500) | pvm.tex:536 | pvm.tex:1295 | `\regcompimm` | boolean assigned to register (implicit ⊤→1) |
| 137 | `set_lt_s_imm` |  | A.5.10 two regs + one imm (pvm.tex:500) | pvm.tex:537 | pvm.tex:1296 | `\regcompimm` | boolean→register |
| 138 | `shlo_l_imm_32` |  | A.5.10 two regs + one imm (pvm.tex:500) | pvm.tex:538 | pvm.tex:1256 | `\simplealutwoopthirtytwo` |  |
| 139 | `shlo_r_imm_32` |  | A.5.10 two regs + one imm (pvm.tex:500) | pvm.tex:539 | pvm.tex:1254 | `\simplealutwoopthirtytwo` |  |
| 140 | `shar_r_imm_32` |  | A.5.10 two regs + one imm (pvm.tex:500) | pvm.tex:540 | pvm.tex:1255 | `\simplealutwoopthirtytwo` |  |
| 141 | `neg_add_imm_32` |  | A.5.10 two regs + one imm (pvm.tex:500) | pvm.tex:541 | pvm.tex:1377 | `3&4&1&0&0&0&0` | φ_B not reduced mod 2^32 (cf. sub_32); intermediate may be negative |
| 142 | `set_gt_u_imm` |  | A.5.10 two regs + one imm (pvm.tex:500) | pvm.tex:542 | pvm.tex:1297 | `\regcompimm` | boolean→register |
| 143 | `set_gt_s_imm` |  | A.5.10 two regs + one imm (pvm.tex:500) | pvm.tex:543 | pvm.tex:1298 | `\regcompimm` | boolean→register |
| 144 | `shlo_l_imm_alt_32` |  | A.5.10 two regs + one imm (pvm.tex:500) | pvm.tex:544 | pvm.tex:1287 | `\shiftsandrotatesaltthirtytwo` |  |
| 145 | `shlo_r_imm_alt_32` |  | A.5.10 two regs + one imm (pvm.tex:500) | pvm.tex:545 | pvm.tex:1288 | `\shiftsandrotatesaltthirtytwo` |  |
| 146 | `shar_r_imm_alt_32` |  | A.5.10 two regs + one imm (pvm.tex:500) | pvm.tex:546 | pvm.tex:1289 | `\shiftsandrotatesaltthirtytwo` |  |
| 147 | `cmov_iz_imm` |  | A.5.10 two regs + one imm (pvm.tex:500) | pvm.tex:547 | pvm.tex:1302 | `\cmovimm` | cases; dst also a src for gas (prose) |
| 148 | `cmov_nz_imm` |  | A.5.10 two regs + one imm (pvm.tex:500) | pvm.tex:551 | pvm.tex:1303 | `\cmovimm` | cases; dst also a src for gas (prose) |
| 149 | `add_imm_64` |  | A.5.10 two regs + one imm (pvm.tex:500) | pvm.tex:555 | pvm.tex:1246 | `\simplealutwoop` |  |
| 150 | `mul_imm_64` |  | A.5.10 two regs + one imm (pvm.tex:500) | pvm.tex:556 | pvm.tex:1383 | `3&\ifdstandsrcoverlap{1}{2}&1&0&0&1&0` |  |
| 151 | `shlo_l_imm_64` |  | A.5.10 two regs + one imm (pvm.tex:500) | pvm.tex:558 | pvm.tex:1249 | `\simplealutwoop` | \sext{8} no-op (source comment pvm.tex:557) |
| 152 | `shlo_r_imm_64` |  | A.5.10 two regs + one imm (pvm.tex:500) | pvm.tex:559 | pvm.tex:1247 | `\simplealutwoop` | \sext{8} no-op |
| 153 | `shar_r_imm_64` |  | A.5.10 two regs + one imm (pvm.tex:500) | pvm.tex:560 | pvm.tex:1248 | `\simplealutwoop` |  |
| 154 | `neg_add_imm_64` |  | A.5.10 two regs + one imm (pvm.tex:500) | pvm.tex:561 | pvm.tex:1376 | `2&3&1&0&0&0&0` |  |
| 155 | `shlo_l_imm_alt_64` |  | A.5.10 two regs + one imm (pvm.tex:500) | pvm.tex:562 | pvm.tex:1282 | `\shiftsandrotatesalt` |  |
| 156 | `shlo_r_imm_alt_64` |  | A.5.10 two regs + one imm (pvm.tex:500) | pvm.tex:563 | pvm.tex:1283 | `\shiftsandrotatesalt` |  |
| 157 | `shar_r_imm_alt_64` |  | A.5.10 two regs + one imm (pvm.tex:500) | pvm.tex:564 | pvm.tex:1284 | `\shiftsandrotatesalt` |  |
| 158 | `rot_r_64_imm` |  | A.5.10 two regs + one imm (pvm.tex:500) | pvm.tex:565 | pvm.tex:1250 | `\simplealutwoop` | ∀i bit equation (implicit def) |
| 159 | `rot_r_64_imm_alt` |  | A.5.10 two regs + one imm (pvm.tex:500) | pvm.tex:566 | pvm.tex:1285 | `\shiftsandrotatesalt` | ∀i bit equation |
| 160 | `rot_r_32_imm` |  | A.5.10 two regs + one imm (pvm.tex:500) | pvm.tex:567 | pvm.tex:1257 | `\simplealutwoopthirtytwo` | "where x" implicit; ℬ_4 applied to 64-bit φ_B (type mismatch, Q-PVM-6) |
| 161 | `rot_r_32_imm_alt` |  | A.5.10 two regs + one imm (pvm.tex:500) | pvm.tex:568 | pvm.tex:1290 | `\shiftsandrotatesaltthirtytwo` | ℬ_4 applied to 64-bit ν_X (Q-PVM-6) |
| 170 | `branch_eq` | T | A.5.11 two regs + one offset (pvm.tex:572) | pvm.tex:592 | pvm.tex:1346 | `\branch` |  |
| 171 | `branch_ne` | T | A.5.11 two regs + one offset (pvm.tex:572) | pvm.tex:593 | pvm.tex:1347 | `\branch` |  |
| 172 | `branch_lt_u` | T | A.5.11 two regs + one offset (pvm.tex:572) | pvm.tex:594 | pvm.tex:1348 | `\branch` |  |
| 173 | `branch_lt_s` | T | A.5.11 two regs + one offset (pvm.tex:572) | pvm.tex:595 | pvm.tex:1349 | `\branch` |  |
| 174 | `branch_ge_u` | T | A.5.11 two regs + one offset (pvm.tex:572) | pvm.tex:596 | pvm.tex:1350 | `\branch` |  |
| 175 | `branch_ge_s` | T | A.5.11 two regs + one offset (pvm.tex:572) | pvm.tex:597 | pvm.tex:1351 | `\branch` |  |
| 180 | `load_imm_jump_ind` | T | A.5.12 two regs + two imms (pvm.tex:601) | pvm.tex:624 | pvm.tex:1395 | `22&1&0&0&0&0&0` | two mutations: djump + register write; djump uses φ_B before write to φ_A (order when r_A=r_B implicit) |
| 190 | `add_32` |  | A.5.13 three regs (pvm.tex:631) | pvm.tex:652 | pvm.tex:1240 | `\simplealuthreeopthirtytwo` |  |
| 191 | `sub_32` |  | A.5.13 three regs (pvm.tex:631) | pvm.tex:653 | pvm.tex:1241 | `\simplealuthreeopthirtytwo` |  |
| 192 | `mul_32` |  | A.5.13 three regs (pvm.tex:631) | pvm.tex:654 | pvm.tex:1382 | `4&\ifdstandsrcoverlap{2}{3}&1&0&0&1&0` |  |
| 193 | `div_u_32` |  | A.5.13 three regs (pvm.tex:631) | pvm.tex:655 | pvm.tex:1364 | `\divrem` | cases (div by zero) |
| 194 | `div_s_32` |  | A.5.13 three regs (pvm.tex:631) | pvm.tex:659 | pvm.tex:1365 | `\divrem` | cases + where a,b; rtz on rational |
| 195 | `rem_u_32` |  | A.5.13 three regs (pvm.tex:631) | pvm.tex:665 | pvm.tex:1366 | `\divrem` | cases |
| 196 | `rem_s_32` |  | A.5.13 three regs (pvm.tex:631) | pvm.tex:669 | pvm.tex:1367 | `\divrem` | cases + where; smod |
| 197 | `shlo_l_32` |  | A.5.13 three regs (pvm.tex:631) | pvm.tex:674 | pvm.tex:1276 | `\shiftsandrotatesthirtytwo` | gas 𝔓_S compares register values (Q-PVM-4) |
| 198 | `shlo_r_32` |  | A.5.13 three regs (pvm.tex:631) | pvm.tex:675 | pvm.tex:1277 | `\shiftsandrotatesthirtytwo` | 𝔓_S |
| 199 | `shar_r_32` |  | A.5.13 three regs (pvm.tex:631) | pvm.tex:676 | pvm.tex:1278 | `\shiftsandrotatesthirtytwo` | 𝔓_S |
| 200 | `add_64` |  | A.5.13 three regs (pvm.tex:631) | pvm.tex:678 | pvm.tex:1237 | `\simplealuthreeop` |  |
| 201 | `sub_64` |  | A.5.13 three regs (pvm.tex:631) | pvm.tex:679 | pvm.tex:1238 | `\simplealuthreeop` |  |
| 202 | `mul_64` |  | A.5.13 three regs (pvm.tex:631) | pvm.tex:680 | pvm.tex:1381 | `3&\ifdstandsrcoverlap{1}{2}&1&0&0&1&0` |  |
| 203 | `div_u_64` |  | A.5.13 three regs (pvm.tex:631) | pvm.tex:681 | pvm.tex:1368 | `\divrem` | cases |
| 204 | `div_s_64` |  | A.5.13 three regs (pvm.tex:631) | pvm.tex:685 | pvm.tex:1369 | `\divrem` | cases; rtz |
| 205 | `rem_u_64` |  | A.5.13 three regs (pvm.tex:631) | pvm.tex:690 | pvm.tex:1370 | `\divrem` | cases |
| 206 | `rem_s_64` |  | A.5.13 three regs (pvm.tex:631) | pvm.tex:694 | pvm.tex:1371 | `\divrem` | cases; smod |
| 207 | `shlo_l_64` |  | A.5.13 three regs (pvm.tex:631) | pvm.tex:698 | pvm.tex:1270 | `\shiftsandrotates` | 𝔓_S |
| 208 | `shlo_r_64` |  | A.5.13 three regs (pvm.tex:631) | pvm.tex:699 | pvm.tex:1271 | `\shiftsandrotates` | 𝔓_S |
| 209 | `shar_r_64` |  | A.5.13 three regs (pvm.tex:631) | pvm.tex:700 | pvm.tex:1272 | `\shiftsandrotates` | 𝔓_S |
| 210 | `and` |  | A.5.13 three regs (pvm.tex:631) | pvm.tex:702 | pvm.tex:1234 | `\simplealuthreeop` | ∀i bitwise |
| 211 | `xor` |  | A.5.13 three regs (pvm.tex:631) | pvm.tex:703 | pvm.tex:1235 | `\simplealuthreeop` | ∀i bitwise |
| 212 | `or` |  | A.5.13 three regs (pvm.tex:631) | pvm.tex:704 | pvm.tex:1236 | `\simplealuthreeop` | ∀i bitwise |
| 213 | `mul_upper_s_s` |  | A.5.13 three regs (pvm.tex:631) | pvm.tex:705 | pvm.tex:1385 | `4&4&1&0&0&1&0` |  |
| 214 | `mul_upper_u_u` |  | A.5.13 three regs (pvm.tex:631) | pvm.tex:706 | pvm.tex:1386 | `4&4&1&0&0&1&0` |  |
| 215 | `mul_upper_s_u` |  | A.5.13 three regs (pvm.tex:631) | pvm.tex:707 | pvm.tex:1387 | `6&4&1&0&0&1&0` | mixed signed×unsigned |
| 216 | `set_lt_u` |  | A.5.13 three regs (pvm.tex:631) | pvm.tex:708 | pvm.tex:1292 | `\regcomp` |  |
| 217 | `set_lt_s` |  | A.5.13 three regs (pvm.tex:631) | pvm.tex:709 | pvm.tex:1293 | `\regcomp` |  |
| 218 | `cmov_iz` |  | A.5.13 three regs (pvm.tex:631) | pvm.tex:710 | pvm.tex:1300 | `\cmov` | cases; dst counted as src (prose) |
| 219 | `cmov_nz` |  | A.5.13 three regs (pvm.tex:631) | pvm.tex:714 | pvm.tex:1301 | `\cmov` | cases; dst counted as src (prose) |
| 220 | `rot_l_64` |  | A.5.13 three regs (pvm.tex:631) | pvm.tex:718 | pvm.tex:1273 | `\shiftsandrotates` | ∀i bit eq. with index on LHS |
| 221 | `rot_l_32` |  | A.5.13 three regs (pvm.tex:631) | pvm.tex:719 | pvm.tex:1279 | `\shiftsandrotatesthirtytwo` | "where x"; ℬ_4 on 64-bit φ_A (Q-PVM-6) |
| 222 | `rot_r_64` |  | A.5.13 three regs (pvm.tex:631) | pvm.tex:720 | pvm.tex:1274 | `\shiftsandrotates` | ∀i bit eq. |
| 223 | `rot_r_32` |  | A.5.13 three regs (pvm.tex:631) | pvm.tex:721 | pvm.tex:1280 | `\shiftsandrotatesthirtytwo` | "where x"; ℬ_4 on 64-bit φ_A (Q-PVM-6) |
| 224 | `and_inv` |  | A.5.13 three regs (pvm.tex:631) | pvm.tex:722 | pvm.tex:1373 | `2&3&1&0&0&0&0` | ∀i bitwise; gas row literal (no macro) |
| 225 | `or_inv` |  | A.5.13 three regs (pvm.tex:631) | pvm.tex:723 | pvm.tex:1374 | `2&3&1&0&0&0&0` | ∀i bitwise; gas row literal |
| 226 | `xnor` |  | A.5.13 three regs (pvm.tex:631) | pvm.tex:724 | pvm.tex:1375 | `2&\ifdstandsrcoverlap{2}{3}&1&0&0&0&0` | ∀i bitwise; gas row literal with 𝔓 |
| 227 | `max` |  | A.5.13 three regs (pvm.tex:631) | pvm.tex:725 | pvm.tex:1305 | `\minmax` | max over tuple, signed |
| 228 | `max_u` |  | A.5.13 three regs (pvm.tex:631) | pvm.tex:726 | pvm.tex:1306 | `\minmax` |  |
| 229 | `min` |  | A.5.13 three regs (pvm.tex:631) | pvm.tex:727 | pvm.tex:1307 | `\minmax` | signed |
| 230 | `min_u` |  | A.5.13 three regs (pvm.tex:631) | pvm.tex:728 | pvm.tex:1308 | `\minmax` |  |

## Checks
- Duplicate opcodes: none. Duplicate mnemonics: none. Opcodes are sparse (gaps 3-9, 11-19, 21-29, 34-39, 41-49, 63-69, 74-79, 91-99, 111-119, 162-169, 176-179, 181-189, 231-255); undefined opcodes are not in U (U is never enumerated explicitly; inferred = the 139 listed opcodes).
- Gas table ↔ instruction table: identical name sets (139).
- T list (pvm.tex:110-136) has 22 names, all present in tables; `unlikely` and `ecalli` are not in T.
- Width/sign: see Q-PVM-6 (ℬ_4 on unreduced 64-bit values in rot_*_32), Q-PVM-12 (neg_add_imm_32), Q-PVM-13 (inconsistent sign-extension forms 53/55/57 vs 125/127/129), Q-PVM-14 (\sext{8} no-ops at 151/152).
- Macro duplicates in gas table: \simplealuthreeop≡\simplealutwoop, \simplealuthreeopthirtytwo≡\simplealutwoopthirtytwo, \regcomp≡\regcompimm, \indirectload≡\directload, all four store macros identical, \branch≡\branchimm. A generator can expand them; \storecost is literal 25 while loads use 𝔪 (=25).
